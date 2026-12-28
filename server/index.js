require("dotenv").config();
const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const { getDatabaseSsl } = require("./db-ssl");
const { z } = require("zod");
const restaurantTemplateProducts = require("../database/restaurant-template-products.json");

const app = express();
const port = Number(process.env.PORT || 8080);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: getDatabaseSsl(process.env.DATABASE_URL),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map(value => value.trim())
  .filter(value => value && !/^https?:\/\/(TU-DOMINIO|example\.com)\/?$/i.test(value));

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));

// Accept same-origin requests, explicitly configured production origins, and
// HTTPS GitHub Codespaces preview domains. Other origins receive no CORS grant.
const corsOptionsDelegate = (req, callback) => {
  const origin = req.get("Origin");
  if (!origin) return callback(null, { origin: false });

  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return callback(null, { origin: false });
  }

  const requestHost = String(req.get("host") || "").toLowerCase();
  const isSameOrigin =
    parsedOrigin.host.toLowerCase() === requestHost &&
    (parsedOrigin.protocol === "https:" || parsedOrigin.protocol === "http:");
  const isConfiguredOrigin = allowedOrigins.includes(origin);
  const isCodespacesPreview =
    parsedOrigin.protocol === "https:" &&
    parsedOrigin.hostname.toLowerCase().endsWith(".app.github.dev");
  const isLocalDevelopment =
    process.env.NODE_ENV !== "production" &&
    ["localhost", "127.0.0.1"].includes(parsedOrigin.hostname);

  callback(null, {
    origin: isSameOrigin || isConfiguredOrigin || isCodespacesPreview || isLocalDevelopment,
    credentials: true
  });
};
app.use(cors(corsOptionsDelegate));
app.use(express.json({ limit: "1mb", verify: (req, _res, buffer) => { req.rawBody = Buffer.from(buffer); } }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const idSchema = z.coerce.number().int().positive();
const emailSchema = z.string().email().max(254);
const orderStatus = z.enum(["pendiente","confirmado","preparando","en_camino","entregado","cancelado"]);
function signToken(admin) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET debe tener al menos 32 caracteres");
  return jwt.sign({ sub: String(admin.id), role: admin.role, email: admin.email, businessId: admin.business_id || null }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "8h" });
}
function auth(req,res,next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : req.cookies?.sabor_session;
  if (!token) return res.status(401).json({ message: "Inicia sesión para continuar." });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!["admin","superadmin","employee"].includes(decoded.role)) return res.status(403).json({ message: "Permiso insuficiente." });
    if (decoded.role !== "superadmin" && !decoded.businessId) return res.status(403).json({message:"La cuenta no está asociada a un negocio."});
    req.admin = decoded; next();
  } catch { return res.status(401).json({ message: "Sesión inválida o vencida." }); }
}

function requirePermission(permission) {
 return (req,res,next)=>{
  if(req.admin?.role==="superadmin"||req.admin?.role==="admin")return next();
  if(req.admin?.role!=="employee"||req.admin.permissions?.[permission]!==true)return res.status(403).json({message:"Tu cuenta no tiene permiso para esta área."});
  next();
 };
}
function requireAdmin(req,res,next){if(req.admin?.role!=="admin"&&req.admin?.role!=="superadmin")return res.status(403).json({message:"Solo el administrador puede gestionar empleados."});next();}
app.use("/api/admin/products",requirePermission("products"));
app.use("/api/admin/categories",requirePermission("products"));
app.use("/api/admin/orders",requirePermission("orders"));
app.use("/api/admin/reviews",requirePermission("orders"));
app.use("/api/admin/cash",requirePermission("cash"));
app.use("/api/admin/sales",requirePermission("pos"));
app.use("/api/admin/invoices",requirePermission("pos"));
app.use("/api/admin/dashboard",requirePermission("reports"));
app.use("/api/admin/settings",requireAdmin);
app.use("/api/admin/employees",requireAdmin);

const adminLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { message: "Demasiados intentos. Intenta más tarde." } });
const cleanImage = z.string().url().max(2048).refine(v => v.startsWith("https://"), "Las imágenes deben usar HTTPS");
const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(1).max(80),
  description: z.string().max(3000).optional().default(""),
  price: z.coerce.number().finite().nonnegative(),
  image: cleanImage,
  images: z.array(cleanImage).max(30).optional().default([]),
  variants: z.array(z.object({ name:z.string().trim().min(1).max(100), price:z.coerce.number().nonnegative(), image:cleanImage.optional(), images:z.array(cleanImage).max(30).optional().default([]) })).max(100).optional().default([]),
  tag: z.string().max(80).optional().default("")
});
const categorySchema = z.object({ name:z.string().trim().min(1).max(80), sortOrder:z.coerce.number().int().default(0) });
const orderSchema = z.object({
  customer:z.object({ name:z.string().trim().min(3).max(160), email:emailSchema, phone:z.string().trim().min(7).max(30) }),
  delivery:z.object({ address:z.string().trim().min(5).max(300), city:z.string().trim().min(2).max(120), district:z.string().trim().min(2).max(120), reference:z.string().max(500).optional().default(""), latitude:z.coerce.number().min(-90).max(90), longitude:z.coerce.number().min(-180).max(180) }),
  businessSlug:z.string().trim().min(1).max(80).optional().default("principal"),
  items:z.array(z.object({ productId:idSchema, variantName:z.string().max(100).optional().default("Normal"), quantity:z.coerce.number().int().min(1).max(50), imageUrl:cleanImage })).min(1).max(50),
  currency:z.literal("DOP")
});

async function seedRestaurantCatalog(client, businessId) {
  const existing = await client.query("SELECT 1 FROM products WHERE business_id=$1 LIMIT 1", [businessId]);
  if (existing.rowCount) return 0;
  let inserted = 0;
  for (const item of restaurantTemplateProducts) {
    const category = await client.query(
      "INSERT INTO categories(business_id,name) VALUES($1,$2) ON CONFLICT (business_id,name) DO UPDATE SET active=true RETURNING id",
      [businessId, item.category]
    );
    const product = await client.query(
      "INSERT INTO products(business_id,category_id,name,description,price,main_image) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
      [businessId, category.rows[0].id, item.name, item.description || "", item.price, item.image]
    );
    const imageUrls = [...new Set([item.image, ...(item.images || [])].filter(Boolean))];
    for (const [position, imageUrl] of imageUrls.entries()) {
      await client.query(
        "INSERT INTO product_images(product_id,image_url,position,is_primary) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
        [product.rows[0].id, imageUrl, position, position === 0]
      );
    }
    for (const variant of item.variants || []) {
      const createdVariant = await client.query(
        "INSERT INTO product_variants(product_id,name,price) VALUES($1,$2,$3) RETURNING id",
        [product.rows[0].id, variant.name, variant.price]
      );
      const variantImages = [...new Set([variant.image, ...(variant.images || [])].filter(Boolean))];
      for (const [position, imageUrl] of variantImages.entries()) {
        await client.query(
          "INSERT INTO product_images(product_id,variant_id,image_url,position,is_primary) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
          [product.rows[0].id, createdVariant.rows[0].id, imageUrl, position, position === 0]
        );
      }
    }
    inserted++;
  }
  return inserted;
}
const randomCode = () => "SB-" + require("node:crypto").randomBytes(6).toString("hex").toUpperCase();
const sha256 = value => require("node:crypto").createHash("sha256").update(value).digest("hex");

app.get("/api/health", asyncRoute(async (_req,res) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ status:"error", database:"not_configured", message:"Falta DATABASE_URL en el entorno del servidor." });
  }
  await pool.query("SELECT 1");
  res.json({ status:"ok", database:"connected", service:"sabor-brasa-api" });
}));
const publicSettingKeys=["name","phone","logo","heroTitle","heroDescription","heroImage","primaryColor","backgroundColor"];
app.get("/api/settings", asyncRoute(async (req,res) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({message:"PostgreSQL no está conectado: configura DATABASE_URL en el servidor."});
  }
  const {rows}=await pool.query("SELECT key,value FROM restaurant_settings WHERE key = ANY($1::text[])",[publicSettingKeys]);
  res.json({settings:Object.fromEntries(rows.map(item=>[item.key,item.value]))});
}));
app.post("/api/auth/register", adminLimiter, asyncRoute(async (req,res) => {
  const parsed = z.object({
    businessName:z.string().trim().min(2).max(120),
    ownerName:z.string().trim().min(2).max(120),
    email:emailSchema,
    password:z.string().min(10).max(200)
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({message:"Completa los datos. La contraseña debe tener al menos 10 caracteres."});
  if (!process.env.DATABASE_URL) return res.status(503).json({message:"El servidor no tiene configurada la conexión a PostgreSQL (DATABASE_URL)."});
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({message:"El servidor debe configurar JWT_SECRET con al menos 32 caracteres antes de registrar negocios."});
  const {businessName,ownerName,email,password}=parsed.data;
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const exists=await client.query("SELECT 1 FROM admin_users WHERE lower(email)=lower($1)",[email]);
    if(exists.rowCount){await client.query("ROLLBACK");return res.status(409).json({message:"Ese correo ya está registrado. Inicia sesión o utiliza otro correo."});}
    const baseSlug=businessName.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,55)||"negocio";
    let slug=baseSlug, suffix=1;
    while((await client.query("SELECT 1 FROM businesses WHERE slug=$1",[slug])).rowCount) slug=baseSlug+"-"+(++suffix);
    const business=await client.query("INSERT INTO businesses(name,slug,owner_name,owner_email) VALUES($1,$2,$3,$4) RETURNING id,name,slug",[businessName,slug,ownerName,email]);
    const hash=await bcrypt.hash(password,12);
    const user=await client.query("INSERT INTO admin_users(email,password_hash,role,business_id) VALUES($1,$2,'admin',$3) RETURNING id,email,role,business_id",[email,hash,business.rows[0].id]);
    await seedRestaurantCatalog(client,business.rows[0].id);
    // Create the JWT before committing so a bad server secret cannot leave a registered account behind a 500 response.
    const token=signToken(user.rows[0]);
    await client.query("COMMIT");
    res.status(201).json({token,business:business.rows[0],user:{id:user.rows[0].id,email:user.rows[0].email,role:user.rows[0].role}});
  } catch(error) {
    await client.query("ROLLBACK").catch(()=>{});
    if (error.code==="42P01" || error.code==="42703") return res.status(503).json({message:"PostgreSQL todavía no tiene preparadas las tablas de negocios. Ejecuta npm run db:migrate y vuelve a iniciar el servidor."});
    if (error.code==="ECONNREFUSED" || error.code==="ENOTFOUND" || String(error.code||"").startsWith("08")) return res.status(503).json({message:"No se pudo conectar con PostgreSQL. Revisa DATABASE_URL y el estado de la base de datos."});
    if(error.code==="23505") return res.status(409).json({message:"El correo o el identificador del negocio ya existe."});
    throw error;
  } finally {client.release();}
}));

app.post("/api/employee/login",adminLimiter,asyncRoute(async(req,res)=>{
 const p=z.object({businessSlug:z.string().trim().min(1).max(80),employeeId:idSchema,pin:z.string().min(4).max(100)}).parse(req.body);
 const {rows}=await pool.query("SELECT e.id,e.full_name,e.job_title,e.pin_hash,e.permissions,e.business_id,b.slug FROM employees e JOIN businesses b ON b.id=e.business_id WHERE e.id=$1 AND b.slug=$2 AND e.active=true AND b.active=true",[p.employeeId,p.businessSlug.toLowerCase()]);
 const employee=rows[0];if(!employee||!(await bcrypt.compare(p.pin,employee.pin_hash)))return res.status(401).json({message:"Negocio, empleado o PIN incorrecto."});
 if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)return res.status(503).json({message:"El servidor no tiene configurada una clave JWT segura."});
 const token=jwt.sign({sub:String(employee.id),role:"employee",businessId:employee.business_id,employeeId:employee.id,employeeName:employee.full_name,permissions:employee.permissions||{}},process.env.JWT_SECRET,{expiresIn:"8h"});
 res.json({token,employee:{id:employee.id,name:employee.full_name,jobTitle:employee.job_title,permissions:employee.permissions||{}},business:{slug:employee.slug}});
}));

app.post("/api/admin/login", adminLimiter, asyncRoute(async (req,res) => {
  const parsed = z.object({ email:emailSchema, password:z.string().min(1).max(200) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message:"Credenciales inválidas." });
  const { rows } = await pool.query("SELECT id,email,password_hash,role,active,business_id FROM admin_users WHERE lower(email)=lower($1)", [parsed.data.email]);
  const user=rows[0];
  if (!user || !user.active || !(await bcrypt.compare(parsed.data.password,user.password_hash))) return res.status(401).json({ message:"Correo o contraseña incorrectos." });
  res.json({ token:signToken(user), user:{ id:user.id,email:user.email,role:user.role } });
}));
app.get("/api/admin/me", auth, asyncRoute(async(req,res)=>{
  const client=await pool.connect();
  let seeded=0;
  try {
    await client.query("BEGIN");
    seeded=await seedRestaurantCatalog(client,req.admin.businessId);
    await client.query("COMMIT");
  } catch(error) {
    await client.query("ROLLBACK").catch(()=>{});
    throw error;
  } finally {
    client.release();
  }
  const {rows}=await pool.query("SELECT id,name,slug FROM businesses WHERE id=$1 AND active=true",[req.admin.businessId]);
  let employee=null;
  if(req.admin.role==="employee"){
    const e=await pool.query("SELECT id,full_name,job_title,permissions FROM employees WHERE id=$1 AND business_id=$2 AND active=true",[req.admin.employeeId,req.admin.businessId]);
    employee=e.rows[0]||null;
    if(!employee)return res.status(403).json({message:"El acceso de este empleado fue desactivado."});
  }
  res.json({user:{id:req.admin.sub,email:req.admin.email,role:req.admin.role,permissions:employee?.permissions||{}},employee,business:rows[0]||null,...(seeded?{catalogSeeded:seeded}:{})});
}));

// Public catalog: only active products with a valid main image are returned.
app.get("/api/products", asyncRoute(async (req,res) => {
  const { rows }=await pool.query(`SELECT p.id,p.name,p.description,p.price,p.main_image AS image,p.category_id,c.name AS category,p.active,
    COALESCE((SELECT json_agg(json_build_object('id',v.id,'name',v.name,'price',v.price,'images',
      COALESCE((SELECT json_agg(i.image_url ORDER BY i.position) FROM product_images i WHERE i.variant_id=v.id), '[]'::json))) FROM product_variants v WHERE v.product_id=p.id AND v.active),'[]'::json) AS variants,
    COALESCE((SELECT json_agg(i.image_url ORDER BY i.position) FROM product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL),'[]'::json) AS images
    FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.active=true AND p.business_id=(SELECT id FROM businesses WHERE slug=COALESCE(NULLIF($1,''),'principal') AND active=true) AND p.main_image LIKE 'https://%' ORDER BY p.id DESC`,[String(req.query.business||"").toLowerCase()]);
  res.json({ products:rows });
}));
app.get("/api/categories", asyncRoute(async (req,res) => {
  const { rows }=await pool.query("SELECT id,name,sort_order AS \"sortOrder\" FROM categories WHERE active=true AND business_id=(SELECT id FROM businesses WHERE slug=COALESCE(NULLIF($1,''),'principal') AND active=true) ORDER BY sort_order,name",[String(req.query.business||"").toLowerCase()]);
  res.json({ categories:rows });
}));
app.get("/api/products/:id/reviews", asyncRoute(async (req,res) => {
  const id=idSchema.parse(req.params.id);
  const { rows }=await pool.query("SELECT rating,comment,created_at AS \"createdAt\" FROM reviews WHERE product_id=$1 AND status='publicada' ORDER BY created_at DESC LIMIT 100",[id]);
  const avg=rows.length?rows.reduce((s,r)=>s+Number(r.rating),0)/rows.length:0;
  res.json({ reviews:rows,average:Number(avg.toFixed(2)),count:rows.length });
}));

// Admin-only catalog management.
app.get("/api/admin/products", auth, asyncRoute(async (req,res) => {
  const { rows }=await pool.query(`SELECT p.id,p.name,p.description,p.price,p.main_image AS image,p.active,c.name AS category,
    COALESCE((SELECT json_agg(i.image_url ORDER BY i.position) FROM product_images i WHERE i.product_id=p.id AND i.variant_id IS NULL),'[]'::json) AS images,
    COALESCE((SELECT json_agg(json_build_object('id',v.id,'name',v.name,'price',v.price,'image',(
      SELECT i.image_url FROM product_images i WHERE i.variant_id=v.id ORDER BY i.is_primary DESC,i.position LIMIT 1),
      'images',COALESCE((SELECT json_agg(i.image_url ORDER BY i.position) FROM product_images i WHERE i.variant_id=v.id),'[]'::json)))
      FROM product_variants v WHERE v.product_id=p.id AND v.active),'[]'::json) AS variants
    FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.business_id=$1 ORDER BY p.id DESC`,[req.admin.businessId]);
  res.json({ products:rows });
}));
app.post("/api/admin/products", auth, asyncRoute(async (req,res) => {
  const p=productSchema.parse(req.body);
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const cat=await client.query("INSERT INTO categories(business_id,name) VALUES($1,$2) ON CONFLICT (business_id,name) DO UPDATE SET active=true RETURNING id",[req.admin.businessId,p.category]);
    const created=await client.query("INSERT INTO products(business_id,category_id,name,description,price,main_image) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",[req.admin.businessId,cat.rows[0].id,p.name,p.description,p.price,p.image]);
    for(const [i,url] of [...new Set([p.image,...p.images])].entries()) await client.query("INSERT INTO product_images(product_id,image_url,position,is_primary) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",[created.rows[0].id,url,i,i===0]);
    for(const v of p.variants) {
      const vr=await client.query("INSERT INTO product_variants(product_id,name,price) VALUES($1,$2,$3) RETURNING id",[created.rows[0].id,v.name,v.price]);
      for(const [i,url] of [...new Set([v.image,...v.images].filter(Boolean))].entries()) await client.query("INSERT INTO product_images(product_id,variant_id,image_url,position,is_primary) VALUES($1,$2,$3,$4,$5)",[created.rows[0].id,vr.rows[0].id,url,i,i===0]);
    }
    await client.query("COMMIT"); res.status(201).json({ product:created.rows[0] });
  } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
}));
app.patch("/api/admin/products/:id", auth, asyncRoute(async (req,res) => {
  const id=idSchema.parse(req.params.id), p=productSchema.partial().parse(req.body);
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const old=await client.query("SELECT * FROM products WHERE id=$1 AND business_id=$2 FOR UPDATE",[id,req.admin.businessId]);
    if(!old.rowCount){await client.query("ROLLBACK");return res.status(404).json({message:"Producto no encontrado."});}
    const categoryName=p.category;
    let categoryId=old.rows[0].category_id;
    if(categoryName){const c=await client.query("INSERT INTO categories(business_id,name) VALUES($1,$2) ON CONFLICT (business_id,name) DO UPDATE SET active=true RETURNING id",[req.admin.businessId,categoryName]);categoryId=c.rows[0].id;}
    const next={name:p.name??old.rows[0].name,description:p.description??old.rows[0].description,price:p.price??old.rows[0].price,image:p.image??old.rows[0].main_image};
    await client.query("UPDATE products SET category_id=$1,name=$2,description=$3,price=$4,main_image=$5,updated_at=now() WHERE id=$6 AND business_id=$7",[categoryId,next.name,next.description,next.price,next.image,id,req.admin.businessId]);
    if(p.images!==undefined || p.image!==undefined){
      await client.query("DELETE FROM product_images WHERE product_id=$1 AND variant_id IS NULL",[id]);
      for(const [i,url] of [...new Set([next.image,...(p.images||[])])].entries()) await client.query("INSERT INTO product_images(product_id,image_url,position,is_primary) VALUES($1,$2,$3,$4)",[id,url,i,i===0]);
    }
    if(p.variants!==undefined){
      await client.query("DELETE FROM product_variants WHERE product_id=$1",[id]);
      for(const v of p.variants){
        const vr=await client.query("INSERT INTO product_variants(product_id,name,price) VALUES($1,$2,$3) RETURNING id",[id,v.name,v.price]);
        for(const [i,url] of [...new Set([v.image,...v.images].filter(Boolean))].entries()) await client.query("INSERT INTO product_images(product_id,variant_id,image_url,position,is_primary) VALUES($1,$2,$3,$4,$5)",[id,vr.rows[0].id,url,i,i===0]);
      }
    }
    await client.query("COMMIT");res.json({product:{id,...next,category:categoryName}});
  } catch(e){await client.query("ROLLBACK");throw e;} finally{client.release();}
}));
app.delete("/api/admin/products/:id", auth, asyncRoute(async (req,res) => { const id=idSchema.parse(req.params.id); const r=await pool.query("UPDATE products SET active=false,updated_at=now() WHERE id=$1 AND business_id=$2",[id,req.admin.businessId]); if(!r.rowCount)return res.status(404).json({message:"Producto no encontrado."});res.status(204).end(); }));
app.get("/api/admin/categories", auth, asyncRoute(async (req,res)=>{const {rows}=await pool.query("SELECT * FROM categories WHERE business_id=$1 ORDER BY sort_order,name",[req.admin.businessId]);res.json({categories:rows});}));
app.post("/api/admin/categories", auth, asyncRoute(async(req,res)=>{const c=categorySchema.parse(req.body);const {rows}=await pool.query("INSERT INTO categories(business_id,name,sort_order) VALUES($1,$2,$3) RETURNING *",[req.admin.businessId,c.name,c.sortOrder]);res.status(201).json({category:rows[0]});}));
app.patch("/api/admin/categories/:id", auth, asyncRoute(async(req,res)=>{const id=idSchema.parse(req.params.id),c=categorySchema.partial().parse(req.body);const {rows}=await pool.query("UPDATE categories SET name=COALESCE($1,name),sort_order=COALESCE($2,sort_order) WHERE id=$3 AND business_id=$4 RETURNING *",[c.name??null,c.sortOrder??null,id,req.admin.businessId]);if(!rows.length)return res.status(404).json({message:"Categoría no encontrada."});res.json({category:rows[0]});}));
app.delete("/api/admin/categories/:id", auth, asyncRoute(async(req,res)=>{const id=idSchema.parse(req.params.id);const {rows}=await pool.query("UPDATE categories SET active=false WHERE id=$1 AND business_id=$2 AND NOT EXISTS(SELECT 1 FROM products WHERE category_id=$1 AND business_id=$2 AND active=true) RETURNING id",[id,req.admin.businessId]);if(!rows.length)return res.status(409).json({message:"Categoría inexistente o todavía tiene productos activos."});res.status(204).end();}));

// Server recalculates prices and persists a snapshot; client-supplied prices/totals are ignored.
app.post("/api/orders", asyncRoute(async(req,res)=>{
  const input=orderSchema.parse(req.body), client=await pool.connect(), confirmationToken=require("node:crypto").randomBytes(32).toString("hex");
  try {
    await client.query("BEGIN");
    const business=await client.query("SELECT id FROM businesses WHERE slug=$1 AND active=true",[input.businessSlug.toLowerCase()]);
    if(!business.rowCount) throw Object.assign(new Error("La tienda solicitada no existe o está desactivada."),{status:404});
    const businessId=business.rows[0].id;
    const customer=await client.query("INSERT INTO customers(business_id,name,email,phone) VALUES($1,$2,$3,$4) RETURNING id",[businessId,input.customer.name,input.customer.email,input.customer.phone]);
    let total=0; const resolved=[];
    for(const item of input.items) {
      const pr=await client.query("SELECT p.id,p.name,p.price,p.main_image,v.id AS variant_id,v.name AS variant_name,v.price AS variant_price FROM products p LEFT JOIN product_variants v ON v.product_id=p.id AND v.active=true AND v.name=$2 WHERE p.id=$1 AND p.business_id=$3 AND p.active=true",[item.productId,item.variantName,businessId]);
      if(!pr.rowCount) throw Object.assign(new Error("Un producto del carrito ya no está disponible."),{status:409});
      const p=pr.rows[0], price=Number(p.variant_id?p.variant_price:p.price);
      const imageRows=await client.query("SELECT image_url FROM product_images WHERE product_id=$1 AND (variant_id IS NULL OR variant_id=$2) ORDER BY (variant_id=$2) DESC,is_primary DESC,position",[p.id,p.variant_id]);
      const allowedImages=[...new Set([p.main_image,...imageRows.rows.map(row=>row.image_url)].filter(Boolean))];
      const selected=allowedImages.includes(item.imageUrl)?item.imageUrl:allowedImages[0];
      if(!selected || !selected.startsWith("https://")) throw Object.assign(new Error("Un producto no tiene imagen válida."),{status:409});
      total+=price*item.quantity;
      resolved.push({ ...item, product:p, price, image:selected });
    }
    const code=randomCode();
    const ord=await client.query("INSERT INTO orders(business_id,customer_id,status,subtotal,total,currency,delivery_address,public_id,confirmation_token_hash) VALUES($1,$2,'pendiente',$3,$3,'DOP',$4,$5,$6) RETURNING id,public_id,status,total,created_at",[businessId,customer.rows[0].id,total,JSON.stringify(input.delivery),code,sha256(confirmationToken)]);
    const order=ord.rows[0];
    const savedItems=[];
    for(const item of resolved) {
      const saved=await client.query("INSERT INTO order_items(order_id,product_id,variant_id,product_name,variant_name,quantity,unit_price,selected_image_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id",[order.id,item.product.id,item.product.variant_id,item.product.name,item.product.variant_name||item.variantName,item.quantity,item.price,item.image]);
      savedItems.push({id:saved.rows[0].id,productId:item.product.id,name:item.product.name,variant:item.product.variant_name||item.variantName,quantity:item.quantity,unitPrice:item.price,imageUrl:item.image});
    }
    await client.query("COMMIT");
    res.status(201).json({ order:{ id:order.public_id,status:order.status,total:Number(order.total),createdAt:order.created_at,customer:input.customer,delivery:input.delivery,items:savedItems },confirmationToken });
  } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
}));
app.post("/api/orders/:id/customer-confirmation", asyncRoute(async(req,res)=>{
  const token=z.string().min(32).max(200).parse(req.body.confirmationToken);
  const result=await pool.query("UPDATE orders SET status='entregado',customer_confirmed_at=now(),updated_at=now() WHERE public_id=$1 AND confirmation_token_hash=$2 AND status<>'cancelado' RETURNING public_id,status,customer_confirmed_at",[req.params.id,sha256(token)]);
  if(!result.rowCount)return res.status(404).json({message:"Pedido o token inválido."});
  const items=await pool.query("SELECT id AS \"orderItemId\",product_id AS \"productId\",product_name AS name,variant_name AS variant FROM order_items WHERE order_id=(SELECT id FROM orders WHERE public_id=$1)",[req.params.id]);
  res.json({order:{...result.rows[0],items:items.rows}});
}));
app.post("/api/reviews", asyncRoute(async(req,res)=>{
  const data=z.object({orderId:z.string().min(5).max(40),confirmationToken:z.string().min(32).max(200),orderItemId:idSchema,rating:z.coerce.number().int().min(1).max(5),comment:z.string().trim().min(5).max(1000)}).parse(req.body);
  const {rows}=await pool.query(`INSERT INTO reviews(order_id,order_item_id,product_id,customer_id,rating,comment,status)
    SELECT o.id,oi.id,oi.product_id,o.customer_id,$4,$5,'pendiente'
    FROM orders o JOIN order_items oi ON oi.order_id=o.id
    WHERE o.public_id=$1 AND o.confirmation_token_hash=$2 AND o.status='entregado' AND oi.id=$3
    ON CONFLICT(order_item_id) DO NOTHING RETURNING id,rating,comment,status,created_at`,[data.orderId,sha256(data.confirmationToken),data.orderItemId,data.rating,data.comment]);
  if(!rows.length)return res.status(409).json({message:"No se pudo registrar: verifica que el pedido esté entregado y que esa línea no tenga reseña."});
  res.status(201).json({review:rows[0]});
}));
app.get("/api/admin/orders", auth, asyncRoute(async(req,res)=>{
  const status=req.query.status;
  const {rows}=await pool.query(`SELECT o.public_id AS id,o.status,o.total,o.currency,o.payment_status,o.payment_provider,o.payment_id,o.delivery_address AS delivery,o.created_at AS "createdAt",
    json_build_object('name',c.name,'email',c.email,'phone',c.phone) AS customer,
    (SELECT json_agg(json_build_object('id',i.id,'productId',i.product_id,'name',i.product_name,'variant',i.variant_name,'quantity',i.quantity,'unitPrice',i.unit_price,'imageUrl',i.selected_image_url)) FROM order_items i WHERE i.order_id=o.id) AS items
    FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.business_id=$2 AND ($1::text IS NULL OR o.status=$1) ORDER BY o.created_at DESC LIMIT 500`,[status||null,req.admin.businessId]);
  res.json({orders:rows});
}));
app.patch("/api/admin/orders/:id/status", auth, asyncRoute(async(req,res)=>{
  const status=orderStatus.parse(req.body.status);
  const {rows}=await pool.query("UPDATE orders SET status=$1,updated_at=now() WHERE public_id=$2 AND business_id=$3 RETURNING public_id AS id,status",[status,req.params.id,req.admin.businessId]);
  if(!rows.length)return res.status(404).json({message:"Pedido no encontrado."});res.json({order:rows[0]});
}));
app.get("/api/admin/reviews", auth, asyncRoute(async(req,res)=>{
  const {rows}=await pool.query("SELECT r.id,r.order_id,r.order_item_id,r.product_id,r.rating,r.comment,r.status,r.created_at,c.name AS customer_name FROM reviews r JOIN orders o ON o.id=r.order_id JOIN customers c ON c.id=o.customer_id WHERE o.business_id=$1 ORDER BY r.created_at DESC LIMIT 500",[req.admin.businessId]);
  res.json({reviews:rows});
}));
app.patch("/api/admin/reviews/:id", auth, asyncRoute(async(req,res)=>{
  const status=z.enum(["publicada","rechazada","pendiente"]).parse(req.body.status);
  const {rows}=await pool.query("UPDATE reviews SET status=$1 WHERE id=$2 AND order_id IN (SELECT id FROM orders WHERE business_id=$3) RETURNING id,status",[status,idSchema.parse(req.params.id),req.admin.businessId]);
  if(!rows.length)return res.status(404).json({message:"Reseña no encontrada."});res.json({review:rows[0]});
}));
app.delete("/api/admin/reviews/:id", auth, asyncRoute(async(req,res)=>{const r=await pool.query("DELETE FROM reviews WHERE id=$1 AND order_id IN (SELECT id FROM orders WHERE business_id=$2)",[idSchema.parse(req.params.id),req.admin.businessId]);if(!r.rowCount)return res.status(404).json({message:"Reseña no encontrada."});res.status(204).end();}));
app.get("/api/admin/dashboard", auth, asyncRoute(async(req,res)=>{
  const {rows}=await pool.query(`SELECT (SELECT count(*) FROM orders WHERE business_id=$1) AS orders,(SELECT count(*) FROM orders WHERE business_id=$1 AND status NOT IN ('entregado','cancelado')) AS pending_orders,(SELECT count(*) FROM reviews r JOIN orders o ON o.id=r.order_id WHERE o.business_id=$1) AS reviews,(SELECT COALESCE(avg(r.rating),0) FROM reviews r JOIN orders o ON o.id=r.order_id WHERE o.business_id=$1 AND r.status='publicada') AS average_rating`,[req.admin.businessId]);
  res.json({dashboard:rows[0]});
}));
app.get("/api/admin/settings", auth, asyncRoute(async(req,res)=>{const {rows}=await pool.query("SELECT key,value FROM restaurant_settings WHERE business_id=$1",[req.admin.businessId]);res.json({settings:Object.fromEntries(rows.map(x=>[x.key,x.value]))});}));
app.patch("/api/admin/settings", auth, asyncRoute(async(req,res)=>{
  const settings=z.record(z.any()).parse(req.body);
  for(const [key,value] of Object.entries(settings)) await pool.query("INSERT INTO restaurant_settings(business_id,key,value) VALUES($1,$2,$3) ON CONFLICT(business_id,key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()",[req.admin.businessId,key,JSON.stringify(value)]);
  res.json({ok:true});
}));
app.post("/api/checkout", asyncRoute(async(req,res)=>{
  const orderId=z.string().min(5).max(40).parse(req.body.orderId);
  if(!process.env.DODO_API_KEY || !process.env.DODO_PRODUCT_ID || !process.env.DODO_WEBHOOK_SECRET)
    return res.status(503).json({message:"Configura DODO_API_KEY, DODO_PRODUCT_ID y DODO_WEBHOOK_SECRET en el servidor."});
  const {rows}=await pool.query(`SELECT o.id,o.public_id,o.total,o.currency,c.email,c.name FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.public_id=$1 AND o.status='pendiente'`,[orderId]);
  if(!rows.length)return res.status(404).json({message:"Pedido pendiente no encontrado."});
  const order=rows[0], rate=Number(process.env.DODO_DOP_TO_USD);
  if(!Number.isFinite(rate)||rate<=0)return res.status(503).json({message:"Configura DODO_DOP_TO_USD con la tasa RD$ por US$ antes de habilitar cobros."});
  const cents=Math.round(Number(order.total)/rate*100);
  if(cents<100)return res.status(400).json({message:"El total convertido no alcanza el mínimo de cobro configurado."});
  const base=process.env.DODO_ENVIRONMENT==="test_mode"?"https://test.dodopayments.com":"https://live.dodopayments.com";
  const response=await fetch(base+"/checkouts",{method:"POST",headers:{"Authorization":"Bearer "+process.env.DODO_API_KEY,"Content-Type":"application/json","x-api-version":process.env.DODO_API_VERSION||"2025-09-30"},body:JSON.stringify({
    product_cart:[{product_id:process.env.DODO_PRODUCT_ID,quantity:1,amount:cents}],
    customer:{email:order.email,name:order.name},
    return_url:process.env.DODO_RETURN_URL||new URL("/pago-resultado.html",process.env.PUBLIC_BASE_URL||"http://localhost:8080").toString(),
    metadata:{order_id:order.public_id,order_currency:"DOP",order_total:String(order.total),exchange_rate:String(rate)}
  })});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok){console.error("Dodo checkout error",response.status,payload);return res.status(502).json({message:"Dodo no pudo crear la sesión de pago.",providerStatus:response.status});}
  const checkoutUrl=payload.checkout_url||payload.checkoutUrl;
  if(!checkoutUrl)return res.status(502).json({message:"Dodo respondió sin una URL de pago."});
  await pool.query("UPDATE orders SET payment_provider='dodo',payment_status='pending',payment_session_id=$1,updated_at=now() WHERE public_id=$2",[payload.session_id||payload.id||null,order.public_id]);
  res.json({checkoutUrl,orderId:order.public_id});
}));
app.post("/api/webhooks/dodo",asyncRoute(async(req,res)=>{
  const id=req.get("webhook-id"),timestamp=req.get("webhook-timestamp"),signature=req.get("webhook-signature");
  if(!id||!timestamp||!signature||!process.env.DODO_WEBHOOK_SECRET||!req.rawBody)return res.status(400).json({message:"Webhook incompleto."});
  const age=Math.abs(Date.now()/1000-Number(timestamp));if(!Number.isFinite(age)||age>300)return res.status(401).json({message:"Webhook expirado."});
  const signed=id+"."+timestamp+"."+req.rawBody.toString("utf8");
  const encodedSecret=process.env.DODO_WEBHOOK_SECRET.replace(/^whsec_/,"");
  const secretBytes=Buffer.from(encodedSecret,"base64");
  const expected=require("node:crypto").createHmac("sha256",secretBytes).update(signed).digest("base64");
  const valid=signature.split(" ").some(part=>{const value=part.split(",").pop();try{return require("node:crypto").timingSafeEqual(Buffer.from(value),Buffer.from(expected));}catch{return false;}});
  if(!valid)return res.status(401).json({message:"Firma de webhook inválida."});
  const event=req.body||{},type=event.type||event.event_type||"",data=event.data||event;
  const metadata=data.metadata||data.payment?.metadata||{};
  const orderId=metadata.order_id;
  if(type==="payment.succeeded"||type==="payment.succeeded.v2"||type==="payment_success"){
    if(orderId)await pool.query("UPDATE orders SET payment_status='paid',status='confirmado',payment_id=$1,updated_at=now() WHERE public_id=$2 AND payment_status<>'paid'",[data.payment_id||data.id||null,orderId]);
  } else if(type==="payment.failed"||type==="payment.cancelled"||type==="payment_failed"){
    if(orderId)await pool.query("UPDATE orders SET payment_status='failed',updated_at=now() WHERE public_id=$1 AND payment_status<>'paid'",[orderId]);
  }
  res.json({received:true});
}));


app.patch("/api/admin/products/:id/stock",auth,asyncRoute(async(req,res)=>{
 const id=idSchema.parse(req.params.id),p=z.object({quantity:z.coerce.number().finite().nonnegative(),lowStockThreshold:z.coerce.number().finite().nonnegative().default(5)}).parse(req.body);
 const {rows}=await pool.query("UPDATE products SET stock_quantity=$1,low_stock_threshold=$2,updated_at=now() WHERE id=$3 AND business_id=$4 RETURNING id,stock_quantity,low_stock_threshold",[p.quantity,p.lowStockThreshold,id,req.admin.businessId]);
 if(!rows.length)return res.status(404).json({message:"Producto no encontrado."});res.json({product:rows[0]});
}));
const employeeInput=z.object({fullName:z.string().trim().min(2).max(120),email:z.union([emailSchema,z.literal("")]).optional(),phone:z.string().max(30).optional().default(""),jobTitle:z.string().trim().min(2).max(80),pin:z.string().min(4).max(100),permissions:z.record(z.boolean()).default({})});
app.get("/api/admin/employees",auth,asyncRoute(async(req,res)=>{const {rows}=await pool.query("SELECT id,full_name AS \"fullName\",email,phone,job_title AS \"jobTitle\",permissions,active,created_at AS \"createdAt\" FROM employees WHERE business_id=$1 ORDER BY full_name",[req.admin.businessId]);res.json({employees:rows});}));
app.post("/api/admin/employees",auth,asyncRoute(async(req,res)=>{const p=employeeInput.parse(req.body),hash=await bcrypt.hash(p.pin,12);const {rows}=await pool.query("INSERT INTO employees(business_id,full_name,email,phone,job_title,pin_hash,permissions) VALUES($1,$2,NULLIF($3,''),$4,$5,$6,$7) RETURNING id,full_name AS \"fullName\",email,phone,job_title AS \"jobTitle\",permissions,active",[req.admin.businessId,p.fullName,p.email||"",p.phone,p.jobTitle,hash,JSON.stringify(p.permissions)]);res.status(201).json({employee:rows[0]});}));
app.patch("/api/admin/employees/:id",auth,asyncRoute(async(req,res)=>{const id=idSchema.parse(req.params.id),p=employeeInput.partial().omit({pin:true}).extend({pin:z.string().min(4).max(100).optional(),active:z.boolean().optional()}).parse(req.body);const {rows}=await pool.query("UPDATE employees SET full_name=COALESCE($1,full_name),email=COALESCE($2,email),phone=COALESCE($3,phone),job_title=COALESCE($4,job_title),permissions=COALESCE($5::jsonb,permissions),active=COALESCE($6,active),updated_at=now() WHERE id=$7 AND business_id=$8 RETURNING id,full_name AS \"fullName\",email,phone,job_title AS \"jobTitle\",permissions,active",[p.fullName??null,p.email??null,p.phone??null,p.jobTitle??null,p.permissions?JSON.stringify(p.permissions):null,p.active??null,id,req.admin.businessId]);if(p.pin&&rows.length)await pool.query("UPDATE employees SET pin_hash=$1 WHERE id=$2 AND business_id=$3",[await bcrypt.hash(p.pin,12),id,req.admin.businessId]);if(!rows.length)return res.status(404).json({message:"Empleado no encontrado."});res.json({employee:rows[0]});}));
app.get("/api/admin/cash/current",auth,asyncRoute(async(req,res)=>{const {rows}=await pool.query("SELECT * FROM cash_sessions WHERE business_id=$1 AND status='open' ORDER BY opened_at DESC LIMIT 1",[req.admin.businessId]);if(!rows.length)return res.json({session:null,movements:[],sales:[]});const s=rows[0],m=await pool.query("SELECT id,movement_type AS type,amount,reason,created_at FROM cash_movements WHERE session_id=$1 ORDER BY created_at DESC",[s.id]);res.json({session:s,movements:m.rows});}));
app.post("/api/admin/cash/open",auth,asyncRoute(async(req,res)=>{const p=z.object({openingAmount:z.coerce.number().nonnegative(),notes:z.string().max(500).optional().default("")}).parse(req.body);const {rows}=await pool.query("INSERT INTO cash_sessions(business_id,opened_by,opened_by_employee,opening_amount,notes) VALUES($1,$2,$3,$4,$5) RETURNING *",[req.admin.businessId,req.admin.role==="employee"?null:req.admin.sub,req.admin.role==="employee"?req.admin.employeeId:null,p.openingAmount,p.notes]);res.status(201).json({session:rows[0]});}));
app.post("/api/admin/cash/movements",auth,asyncRoute(async(req,res)=>{const p=z.object({type:z.enum(["in","out"]),amount:z.coerce.number().positive(),reason:z.string().trim().min(2).max(240)}).parse(req.body);const {rows}=await pool.query("INSERT INTO cash_movements(business_id,session_id,movement_type,amount,reason) SELECT $1,id,$2,$3,$4 FROM cash_sessions WHERE business_id=$1 AND status='open' RETURNING *",[req.admin.businessId,p.type,p.amount,p.reason]);if(!rows.length)return res.status(409).json({message:"Abre una caja antes de registrar movimientos."});res.status(201).json({movement:rows[0]});}));
app.post("/api/admin/cash/close",auth,asyncRoute(async(req,res)=>{const p=z.object({countedAmount:z.coerce.number().nonnegative(),notes:z.string().max(500).optional().default("")}).parse(req.body),client=await pool.connect();try{await client.query("BEGIN");const q=await client.query("SELECT * FROM cash_sessions WHERE business_id=$1 AND status='open' FOR UPDATE",[req.admin.businessId]);if(!q.rowCount){await client.query("ROLLBACK");return res.status(409).json({message:"No hay una caja abierta."});}const s=q.rows[0],sales=await client.query("SELECT COALESCE(sum(total),0) AS total FROM sales WHERE session_id=$1 AND payment_method='cash'",[s.id]),moves=await client.query("SELECT COALESCE(sum(CASE WHEN movement_type='in' THEN amount ELSE -amount END),0) AS net FROM cash_movements WHERE session_id=$1",[s.id]),expected=Number(s.opening_amount)+Number(sales.rows[0].total)+Number(moves.rows[0].net),difference=p.countedAmount-expected;const {rows}=await client.query("UPDATE cash_sessions SET status='closed',closing_amount=$1,expected_amount=$2,difference=$3,closed_by=$4,closed_by_employee=$5,closed_at=now(),notes=concat_ws(E'\\n',notes,$6) WHERE id=$7 RETURNING *",[p.countedAmount,expected,difference,req.admin.role==="employee"?null:req.admin.sub,req.admin.role==="employee"?req.admin.employeeId:null,p.notes,s.id]);await client.query("COMMIT");res.json({session:rows[0]});}catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}}));
app.get("/api/admin/cash/history",auth,asyncRoute(async(req,res)=>{const {rows}=await pool.query("SELECT * FROM cash_sessions WHERE business_id=$1 ORDER BY opened_at DESC LIMIT 200",[req.admin.businessId]);res.json({sessions:rows});}));
app.post("/api/admin/sales",auth,asyncRoute(async(req,res)=>{const p=z.object({items:z.array(z.object({productId:idSchema,quantity:z.coerce.number().positive().max(10000)})).min(1).max(100),discount:z.coerce.number().nonnegative().default(0),tax:z.coerce.number().nonnegative().default(0),paymentMethod:z.enum(["cash","card","transfer","other"]),cashReceived:z.coerce.number().nonnegative().default(0),customerName:z.string().max(160).optional(),customerDocument:z.string().max(60).optional()}).parse(req.body),client=await pool.connect();try{await client.query("BEGIN");const cash=await client.query("SELECT id FROM cash_sessions WHERE business_id=$1 AND status='open' FOR UPDATE",[req.admin.businessId]);if(!cash.rowCount){await client.query("ROLLBACK");return res.status(409).json({message:"Debes abrir caja antes de registrar una venta."});}let subtotal=0;const items=[];for(const item of p.items){const q=await client.query("SELECT id,name,price,stock_quantity FROM products WHERE id=$1 AND business_id=$2 AND active=true FOR UPDATE",[item.productId,req.admin.businessId]);if(!q.rowCount)throw Object.assign(new Error("Producto no disponible."),{status:409});const product=q.rows[0];if(Number(product.stock_quantity)<item.quantity)throw Object.assign(new Error("Existencias insuficientes para "+product.name),{status:409});const line=Number(product.price)*item.quantity;subtotal+=line;items.push({product,quantity:item.quantity,line});}const total=Math.max(0,subtotal-p.discount+p.tax);if(p.paymentMethod==="cash"&&p.cashReceived<total)throw Object.assign(new Error("El efectivo recibido no cubre el total."),{status:400});const sale=await client.query("INSERT INTO sales(business_id,session_id,subtotal,total,discount,tax,payment_method,cash_received,change_due) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *",[req.admin.businessId,cash.rows[0].id,subtotal,total,p.discount,p.tax,p.paymentMethod,p.cashReceived,Math.max(0,p.cashReceived-total)]);for(const x of items){await client.query("INSERT INTO sale_items(sale_id,product_id,product_name,quantity,unit_price,line_total) VALUES($1,$2,$3,$4,$5,$6)",[sale.rows[0].id,x.product.id,x.product.name,x.quantity,x.product.price,x.line]);await client.query("UPDATE products SET stock_quantity=stock_quantity-$1 WHERE id=$2 AND business_id=$3",[x.quantity,x.product.id,req.admin.businessId]);}const no="FAC-"+String(sale.rows[0].id).padStart(8,"0"),invoice=await client.query("INSERT INTO invoices(business_id,sale_id,invoice_number,customer_name,customer_document) VALUES($1,$2,$3,$4,$5) RETURNING *",[req.admin.businessId,sale.rows[0].id,no,p.customerName||"Consumidor final",p.customerDocument||""]);await client.query("COMMIT");res.status(201).json({sale:sale.rows[0],invoice:invoice.rows[0]});}catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}}));
app.get("/api/admin/sales",auth,asyncRoute(async(req,res)=>{const {rows}=await pool.query("SELECT s.*,i.id AS invoice_id,i.invoice_number FROM sales s LEFT JOIN invoices i ON i.sale_id=s.id WHERE s.business_id=$1 ORDER BY s.created_at DESC LIMIT 300",[req.admin.businessId]);res.json({sales:rows});}));
app.get("/api/admin/invoices/:id",auth,asyncRoute(async(req,res)=>{const id=idSchema.parse(req.params.id),q=await pool.query("SELECT i.*,s.subtotal,s.total,s.discount,s.tax,s.payment_method,s.cash_received,s.change_due,s.created_at FROM invoices i JOIN sales s ON s.id=i.sale_id WHERE i.id=$1 AND i.business_id=$2",[id,req.admin.businessId]);if(!q.rowCount)return res.status(404).json({message:"Factura no encontrada."});const items=await pool.query("SELECT product_name,quantity,unit_price,line_total FROM sale_items WHERE sale_id=$1 ORDER BY id",[q.rows[0].sale_id]);res.json({invoice:q.rows[0],items:items.rows});}));

// Entry point: open the administrative panel first; keep the public storefront available separately.
app.get("/", (_req,res) => res.sendFile(path.resolve(__dirname, "..", "admin.html")));
app.get("/catalogo", (_req,res) => res.sendFile(path.resolve(__dirname, "..", "index.html")));
app.get("/tienda/:slug", (req,res) => res.redirect(302,"/catalogo?business="+encodeURIComponent(req.params.slug)));
app.get("/", (_req,res) => res.sendFile(path.resolve(__dirname, "..", "admin.html")));
app.get("/catalogo", (_req,res) => res.sendFile(path.resolve(__dirname, "..", "index.html")));
app.use(express.static(path.resolve(__dirname, ".."), { extensions:["html"] }));
app.use((err,req,res,_next)=>{
  const databaseError = !process.env.DATABASE_URL ||
    ["08000","08001","08003","08006","3D000","42P01","42703"].includes(err.code) ||
    ["ECONNREFUSED","ENOTFOUND","ETIMEDOUT"].includes(err.code) ||
    String(err.code||"").startsWith("08");
  const status = err.status || (err.name==="ZodError" ? 400 : databaseError ? 503 : 500);
  if(status>=500) console.error(err);
  const message = status===500
    ? "Error interno del servidor."
    : databaseError
      ? "PostgreSQL no está disponible o no está preparado. Configura DATABASE_URL y ejecuta npm run db:migrate."
      : err.message;
  res.status(status).json({message, ...(err.name==="ZodError"?{issues:err.issues}: {})});
});
app.listen(port,()=>console.log(`Sabor & Brasa API escuchando en puerto ${port}`));
