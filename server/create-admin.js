require("dotenv").config();
const bcrypt=require("bcryptjs");
const {Pool}=require("pg");
(async()=>{
  if(!process.env.DATABASE_URL||!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD) throw new Error("Configura DATABASE_URL, ADMIN_EMAIL y ADMIN_PASSWORD.");
  if(process.env.ADMIN_PASSWORD.length<14) throw new Error("ADMIN_PASSWORD debe tener al menos 14 caracteres.");
  const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==="production"?{rejectUnauthorized:false}:undefined});
  try{
    const hash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);
    await pool.query("INSERT INTO admin_users(email,password_hash,role) VALUES($1,$2,'superadmin') ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash,active=true",[process.env.ADMIN_EMAIL.toLowerCase(),hash]);
    console.log("Administrador creado/actualizado:",process.env.ADMIN_EMAIL);
  }finally{await pool.end()}
})().catch(e=>{console.error(e);process.exit(1)});
