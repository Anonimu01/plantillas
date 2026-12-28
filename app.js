const seedProducts=[
{id:1,name:"Hamburguesa de la casa",category:"Hamburguesas",price:395,description:"Carne a la parrilla, queso, vegetales frescos y salsa especial.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=85",images:["https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=900&q=85"],tag:"Favorito"},
{id:2,name:"Pizza artesanal",category:"Pizzas",price:550,description:"Masa artesanal, mozzarella y salsa de tomate de la casa.",image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700&q=85",images:["https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1604917877934-07d8d248d396?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85"],tag:"Popular"},
{id:3,name:"Pasta cremosa",category:"Pastas",price:460,description:"Pasta al dente con salsa cremosa y parmesano.",image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700&q=85",images:["https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1555949258-eb67b1ef0ce?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1556761223-4c4282c73f77?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1528712306091-ed0763094c98?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:4,name:"Ensalada fresca",category:"Ensaladas",price:325,description:"Vegetales frescos, aguacate y aderezo de la casa.",image:"https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85",images:["https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:5,name:"Pollo a la parrilla",category:"Platos fuertes",price:495,description:"Pollo jugoso acompañado de guarnición del día.",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700&q=85",images:["https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:6,name:"Tacos especiales",category:"Platos fuertes",price:375,description:"Tres tacos con vegetales, proteína y salsa fresca.",image:"https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=700&q=85",images:["https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:7,name:"Limonada natural",category:"Bebidas",price:140,description:"Limón recién exprimido, hielo y un toque de menta.",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85",images:["https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1513558161293-c9a7d1e5e36f?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:8,name:"Cheesecake",category:"Postres",price:220,description:"Postre cremoso con base crujiente y fruta.",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700&q=85",images:["https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1567171466295-4afa63d45416?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1551879400-111a9087cd86?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:9,name:"Alitas BBQ",category:"Entradas",price:390,description:"Alitas doradas bañadas en salsa BBQ.",image:"https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=700&q=85",images:["https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=900&q=85"],tag:"Nuevo"},
{id:10,name:"Papas fritas",category:"Entradas",price:180,description:"Papas crujientes con salsa de la casa.",image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700&q=85",images:["https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:11,name:"Sándwich de pollo",category:"Sándwiches",price:310,description:"Pan tostado, pollo sazonado y vegetales frescos.",image:"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=85",images:["https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1550507992-eb63ffee0847?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1539252554453-80ab65ce3586?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85"],tag:"Nuevo"},
{id:12,name:"Nachos cargados",category:"Entradas",price:340,description:"Nachos con queso, vegetales y salsa especial.",image:"https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=700&q=85",images:["https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:13,name:"Arroz especial",category:"Arroces",price:420,description:"Arroz salteado con vegetales y proteína.",image:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&q=85",images:["https://images.unsplash.com/photo-1512621776951-a57141f2e3a0?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85"],tag:"Nuevo"},
{id:14,name:"Batida de fresa",category:"Bebidas",price:190,description:"Batida cremosa de fresa preparada al momento.",image:"https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700&q=85",images:["https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85"],tag:""},
{id:15,name:"Flan casero",category:"Postres",price:160,description:"Flan suave con caramelo.",image:"https://images.unsplash.com/photo-1551024506-0ccd828d307d?w=700&q=85",images:["https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1551879400-111a9087cd86?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=900&q=85"],tag:""}
];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(error){console.warn("No se pudo guardar en este navegador:",error)}};
let products=read("sabor_products",seedProducts),ads=read("sabor_ads",[{title:"¡Un antojo merece premio!",text:"Pregunta por nuestro combo especial de la semana.",button:"Ver promociones"}]),cart=[];
if(!Array.isArray(products)||products.length===0){products=[...seedProducts];write("sabor_products",products)}else{const ids=new Set(products.map(p=>Number(p.id)));const missing=seedProducts.filter(p=>!ids.has(Number(p.id)));if(missing.length){products=[...products,...missing];write("sabor_products",products)}}
// Corrige referencias de imágenes incompletas que ya estuvieran guardadas en el navegador.
const repairProductImageUrl=url=>typeof url==="string"?url
  .replace("photo-1512621776951-a57141f2e3a0","photo-1540420773420-3366772f4999")
  .replace("photo-1513558161293-c9a7d1e5e36f","photo-1544145945-f90425340c7e"):url;
let repairedSavedImages=false;
products=products.map(p=>{
  const image=repairProductImageUrl(p.image);
  const images=Array.isArray(p.images)?p.images.map(repairProductImageUrl):p.images;
  if(image!==p.image||(Array.isArray(p.images)&&images.some((url,i)=>url!==p.images[i])))repairedSavedImages=true;
  return {...p,image,...(Array.isArray(images)?{images}:{})};
});
if(repairedSavedImages)write("sabor_products",products);
// Completa galerías de demostración solo en productos semilla sin galería personalizada.
let seededGalleriesAdded=false;
products=products.map(p=>{
 const seed=seedProducts.find(s=>Number(s.id)===Number(p.id)&&s.image===p.image);
 if(seed&&Array.isArray(seed.images)&&(!Array.isArray(p.images)||p.images.length<=1)){
  seededGalleriesAdded=true;
  return {...p,images:[...seed.images]};
 }
 return p;
});

if(seededGalleriesAdded)write("sabor_products",products);

// Variedades de muestra para todos los productos del menú.
// Cada variedad tiene foto principal propia y dos fotos adicionales.
// Solo se agregan a productos de demostración que aún no tengan variedades.
const sampleVariantSpecs={
 1:[["Clásica",395],["Doble carne",495]],
 2:[["Pizza artesanal clásica",550],["Pizza mixta",650],["Pizza pepperoni",625]],
 3:[["Pasta Alfredo",490],["Pasta boloñesa",520]],
 4:[["Ensalada verde",325],["Ensalada César",390]],
 5:[["Pollo a la parrilla",495],["Pollo con vegetales",545]],
 6:[["Tacos de pollo",375],["Tacos mixtos",450]],
 7:[["Limonada clásica",140],["Limonada con hierbabuena",165]],
 8:[["Cheesecake clásico",220],["Cheesecake de fresa",250]],
 9:[["Alitas BBQ",390],["Alitas picantes",420]],
 10:[["Papas clásicas",180],["Papas con queso",240]],
 11:[["Sándwich clásico",310],["Sándwich doble pollo",390]],
 12:[["Nachos clásicos",340],["Nachos mixtos",420]],
 13:[["Arroz con vegetales",420],["Arroz con pollo",490]],
 14:[["Batida de fresa",190],["Batida de chocolate",210]],
 15:[["Flan casero",160],["Flan con dulce de leche",190]]
};
const extraVariantPhotoIds=[
 "photo-1550547660-d9450f859349","photo-1553979459-d2229ba7433a","photo-1565299624946-b28f40a0ae38",
 "photo-1551183053-bf91a1d81141","photo-1529042410759-befb1204b468","photo-1569718212165-3a8278d5f624",
 "photo-1511690743698-d9d85f2fbf38","photo-1490645935967-10de6ba17061","photo-1544025162-d76694265947",
 "photo-1504674900247-0877df9cc836","photo-1552332386-f8dd00dc2f85","photo-1565299585323-38d6b0865b47",
 "photo-1517701604599-bb29b565090c","photo-1556679343-c7306c1976bc","photo-1499638673689-79a0b5115d87",
 "photo-1578985545062-69928b1d9587","photo-1488477181946-6428a0291777","photo-1563805042-7684c019e1cb",
 "photo-1528605248644-14dd04022da1","photo-1608039829572-78524f79c4c7","photo-1630384060421-cb20d0e0649d",
 "photo-1553909489-cd47e0ef937f","photo-1525351484163-7529414344d8","photo-1512621776951-a57141f2e3a0",
 "photo-1505252585461-04db1eb84625","photo-1513104890138-7c749659a591","photo-1571407970349-bc81e7e96d47"
];
let sampleVariantsAdded=false;
products=products.map(p=>{
 const specs=sampleVariantSpecs[Number(p.id)];
 const seed=seedProducts.find(s=>Number(s.id)===Number(p.id));
 // Migra productos existentes aunque el dueño haya cambiado su foto principal.
 // Conserva intactas las variedades que ya fueron configuradas desde administración.
 if(!seed||!specs|| (Array.isArray(p.variants)&&p.variants.length))return p;
 const pool=[];
 const seen=new Set();
 const addPhoto=url=>{
  if(typeof url!=="string"||!url.startsWith("https://"))return;
  const id=(url.match(/photo-[^?]+/)||[])[0]||url;
  if(seen.has(id))return;
  seen.add(id);pool.push(url);
 };
 [p.image,...(Array.isArray(p.images)?p.images:[])].forEach(addPhoto);
 for(const id of extraVariantPhotoIds){
  if(pool.length>=specs.length*3)break;
  addPhoto("https://images.unsplash.com/"+id+"?auto=format&fit=crop&w=900&q=85");
 }
 const variants=specs.map(([name,price],i)=>{
  const photos=pool.slice(i*3,i*3+3);
  return {name,price,image:photos[0]||p.image,images:photos.slice(1)};
 });
 sampleVariantsAdded=true;
 return {...p,variants};
});
if(sampleVariantsAdded)write("sabor_products",products);


let categoriesSaved=read("sabor_categories",[]);
let activeCategory="Todos",adIndex=0;
const money=n=>"RD$"+Number(n).toLocaleString("es-DO");
const restaurantPhone=()=>{const s=read("sabor_settings",{phone:"18090000000"});return String(s.phone||"18090000000").replace(/\D/g,"")};
function syncContactLinks(){const href="https://wa.me/"+restaurantPhone();["whatsappLink","floatingWhatsapp"].forEach(id=>{const el=document.getElementById(id);if(el)el.href=href})}
function syncRestaurantBrand(){const settings=read("sabor_settings",{name:"Sabor & Brasa"});const name=settings.name||"Sabor & Brasa";document.querySelectorAll("#brandName,#footerBrandName").forEach(el=>el.textContent=name);document.querySelectorAll("#footerCopyrightName").forEach(el=>el.textContent=name);document.querySelectorAll("#brandMark,#footerBrandMark").forEach(el=>{el.hidden=!!settings.logo});document.querySelectorAll("#brandLogo,#footerBrandLogo").forEach(el=>{if(settings.logo){el.src=settings.logo;el.hidden=false}else{el.removeAttribute("src");el.hidden=true}});document.title=name+" | Restaurante"}
const categories=()=>["Todos",...new Set([...categoriesSaved,...products.map(p=>p.category)].filter(Boolean))];
function renderCategories(){const el=document.getElementById("categoryTabs");if(!el)return;el.innerHTML=categories().map(c=>{const count=c==="Todos"?products.length:products.filter(p=>p.category===c).length;return '<button class="'+(activeCategory===c?"active":"")+'" data-category="'+escapeHtml(c)+'"><span>'+escapeHtml(c)+'</span><small class="category-count">'+count+'</small></button>'}).join("");el.querySelectorAll("button").forEach(b=>b.onclick=()=>{activeCategory=b.dataset.category;renderCategories();renderProducts()})}
const galleryPhotos={
  "Bebidas":[
    "photo-1544145945-f90425340c7e","photo-1517701604599-bb29b565090c","photo-1515003197210-e0cd7184f8b5","photo-1544145945-f90425340c7e","photo-1556679343-c7306c1976bc","photo-1499638673689-79a0b5115d87"
  ],
  "Ensaladas":[
    "photo-1540420773420-3366772f4999","photo-1540420773420-3366772f4999","photo-1511690743698-d9d85f2fbf38","photo-1547592180-85f173990554","photo-1518977676601-b53f82aba655","photo-1490645935967-10de6ba17061"
  ],
  "Pizzas":[
    "photo-1574071318508-1cdbab80d002","photo-1513104890138-7c749659a591","photo-1571407970349-bc81e7e96d47","photo-1579751626657-72bc17010498","photo-1604917877934-07d8d248d396","photo-1593560708920-61dd98c46a4e"
  ],
  "Postres":[
    "photo-1533134242443-d4fd215305ad","photo-1578985545062-69928b1d9587","photo-1567171466295-4afa63d45416","photo-1488477181946-6428a0291777","photo-1551879400-111a9087cd86","photo-1571115177098-24ec42ed204d"
  ],
  "Hamburguesas":[
    "photo-1568901346375-23c9450c58cd","photo-1550547660-d9450f859349","photo-1553979459-d2229ba7433a","photo-1561758033-d89a9ad46330","photo-1559847844-5315695dadae","photo-1551782450-a2132b4ba21d"
  ],
  "Pastas":[
    "photo-1473093295043-cdd812d0e601","photo-1551183053-bf91a1d81141","photo-1555949258-eb67b1ef0ce","photo-1556761223-4c4282c73f77","photo-1563379091339-03246963d96c","photo-1555939594-58d7cb561ad1"
  ],
  "Platos fuertes":[
    "photo-1532550907401-a500c9a57435","photo-1546069901-ba9599a7e63c","photo-1547592180-85f173990554","photo-1540420773420-3366772f4999","photo-1544025162-d76694265947","photo-1504674900247-0877df9cc836"
  ]
};
function photoUrl(id){return "https://images.unsplash.com/"+id+"?auto=format&fit=crop&w=900&q=85"}
function productImages(p){
 const supplied=[p.image,...(Array.isArray(p.images)?p.images:[])].filter(u=>typeof u==="string"&&u.startsWith("https://"));
 return [...new Set(supplied)];
}
function imageIdentity(url){const m=String(url||"").match(/photo-[^?&/]+/);return m?m[0]:String(url||"").split("?")[0]}
function uniqueImages(urls){const seen=new Set();return urls.filter(u=>{if(typeof u!=="string"||!u.startsWith("https://"))return false;const id=imageIdentity(u);if(seen.has(id))return false;seen.add(id);return true})}
function variantImages(v){return uniqueImages([v?.image,...(Array.isArray(v?.images)?v.images:[])])}
function fallbackImage(category=""){
 const key=Object.keys(galleryPhotos).find(k=>String(category).toLowerCase().includes(k.toLowerCase()))||"Platos fuertes";
 return photoUrl(galleryPhotos[key][1]||galleryPhotos[key][0]);
}
function publicProductRating(productId){let reviews=[];try{reviews=JSON.parse(localStorage.getItem("sabor_reviews")||"[]")}catch{}const valid=reviews.filter(r=>String(r.productId)===String(productId)&&r.status==="publicada"&&Number(r.rating)>=1&&Number(r.rating)<=5);if(!valid.length)return "";const avg=valid.reduce((sum,r)=>sum+Number(r.rating),0)/valid.length;return '<div class="product-rating" aria-label="Calificación '+avg.toFixed(1)+' de 5 estrellas">'+("★".repeat(Math.round(avg)))+("☆".repeat(5-Math.round(avg)))+' <small>'+avg.toFixed(1)+' ('+valid.length+')</small></div>'}
function renderProducts(){
 const grid=document.getElementById("productGrid");if(!grid)return;
 const list=products.filter(p=>productImages(p).length>0&&(activeCategory==="Todos"||p.category===activeCategory));
 if(!list.length){grid.innerHTML='<p class="empty-cart">Todavía no hay productos disponibles en esta categoría.</p>';return}
 grid.innerHTML=list.map(p=>'<article class="product-card"><button class="product-open" type="button" data-detail="'+p.id+'"><div class="product-image"><img loading="lazy" src="'+escapeHtml(productImages(p)[0]||fallbackImage(p.category))+'" alt="'+escapeHtml(p.name)+'"></div><div class="product-info"><h3>'+escapeHtml(p.name)+'</h3>'+publicProductRating(p.id)+'<p>'+escapeHtml(p.description||"Preparado al momento.")+'</p><div class="product-bottom"><span class="price">'+money(p.price)+'</span><span>Ver opciones</span></div></div></button><button class="add-button quick-add" data-add="'+p.id+'">+</button></article>').join("");
 grid.querySelectorAll(".product-image img").forEach(img=>img.onerror=()=>{img.onerror=null;img.closest(".product-card")?.remove();if(!grid.querySelector(".product-card"))grid.innerHTML="<p class=\"empty-cart\">No hay productos con fotografía principal disponible en esta categoría.</p>"});
 grid.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>openProductDetail(Number(b.dataset.add)));
 grid.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>openProductDetail(Number(b.dataset.detail)));
}
function openProductDetail(id){
 const p=products.find(x=>Number(x.id)===id);if(!p)return;
 const modal=document.getElementById("productDetail");if(!modal)return;
 const variants=Array.isArray(p.variants)?p.variants:[];let selected=-1,imgs=productImages(p),activeImage=imgs[0]||"";
 const drawGallery=()=>{
  const gallery=modal.querySelector("#detailGallery");
  if(!imgs.length){gallery.innerHTML='<p class="detail-hint">Este producto todavía no tiene fotografías cargadas.</p>';return}
  activeImage=imgs[0]||"";
  gallery.innerHTML='<img class="detail-main-image" id="detailPhoto" alt="'+escapeHtml(selected>=0?variants[selected].name:p.name)+'" src="'+escapeHtml(activeImage)+'"><div class="detail-thumbs">'+imgs.slice(1).map((u,i)=>'<button type="button" data-photo="'+(i+1)+'" aria-label="Ver foto '+(i+2)+'"><img loading="lazy" src="'+escapeHtml(u)+'" alt="Foto '+(i+2)+'"></button>').join("")+'</div>';
  const mainImg=modal.querySelector("#detailPhoto");
  mainImg.onerror=()=>{mainImg.onerror=null;gallery.innerHTML="<p class=\"detail-hint\">La fotografía principal de esta variedad no está disponible.</p>"};
  modal.querySelectorAll(".detail-thumbs img").forEach((thumb,i)=>{thumb.onerror=()=>{thumb.onerror=null;thumb.closest("button").hidden=true}});
  modal.querySelectorAll("[data-photo]").forEach(b=>b.onclick=()=>{activeImage=imgs[Number(b.dataset.photo)];mainImg.src=activeImage;modal.querySelectorAll("[data-photo]").forEach(x=>x.classList.toggle("active",x===b))});
 };
 modal.innerHTML='<div class="detail-backdrop" data-close></div><section class="detail-panel" role="dialog" aria-modal="true"><button class="detail-close" data-close aria-label="Cerrar">×</button><div id="detailGallery"></div><div class="detail-copy"><span class="eyebrow">'+escapeHtml(p.category||"Producto")+'</span><h2>'+escapeHtml(p.name)+'</h2><p>'+escapeHtml(p.description||"")+'</p><label>Variedad<select id="detailVariant"><option value="">Normal — '+money(p.price)+'</option>'+variants.map((v,i)=>'<option value="'+i+'">'+escapeHtml(v.name)+' — '+money(Number(v.price??p.price))+'</option>').join("")+'</select></label><small id="variantGalleryStatus" class="detail-hint"></small><label>Cantidad<input id="detailQty" type="number" min="1" value="1"></label><b class="price" id="detailPrice">'+money(p.price)+'</b><button class="btn btn-primary full" id="detailAdd">Agregar al carrito</button></div></section>';
 modal.hidden=false;modal.querySelectorAll("[data-close]").forEach(x=>x.onclick=()=>modal.hidden=true);
 drawGallery();modal.querySelector("#variantGalleryStatus").textContent=imgs.length?imgs.length+" fotografía(s) cargada(s)": "Esta variedad todavía no tiene fotografías.";
 modal.querySelector("#detailVariant").onchange=e=>{
  selected=e.target.value===""?-1:Number(e.target.value);const v=selected<0?null:variants[selected];
  imgs=v?variantImages(v):productImages(p);activeImage=imgs[0]||"";drawGallery();
  modal.querySelector("#variantGalleryStatus").textContent=imgs.length?imgs.length+" fotografía(s) cargada(s) para esta variedad.":"Esta variedad todavía no tiene fotografías.";
  modal.querySelector("#detailPrice").textContent=money(Number(v?.price??p.price));
 };
 modal.querySelector("#detailAdd").onclick=()=>{const v=selected<0?null:variants[selected],qty=Math.max(1,Math.floor(Number(modal.querySelector("#detailQty").value)||1));addToCart(id,qty,v,activeImage||imgs[0]||v?.image||p.image);modal.hidden=true;drawer(true)};
}

function adMarkup(){const a=ads[adIndex%Math.max(ads.length,1)]||{title:"Promociones especiales",text:"Descubre nuestras novedades.",button:"Ver menú"};return '<div class="ad-carousel"><div><span class="eyebrow" style="color:#ffd18a">PROMOCIÓN ESPECIAL</span><h3>'+escapeHtml(a.title)+'</h3><p>'+escapeHtml(a.text)+'</p></div><a class="btn" href="#contacto">'+escapeHtml(a.button||"Conocer más")+' →</a><div class="ad-dots">'+ads.map((_,i)=>'<i class="'+(i===adIndex?"active":"")+'"></i>').join("")+'</div></div>'}
function escapeHtml(s=""){return String(s).replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "\'":"&#39;"}[c]))}
function addToCart(id,qty=1,variant=null,image=null){const p=products.find(x=>x.id===id);if(!p)return;const name=variant?.name||"Normal",price=Number(variant?.price??p.price),selectedImage=image||variant?.image||productImages(p)[0]||"",key=id+"::"+name+"::"+imageIdentity(selectedImage);const line=cart.find(x=>x.key===key);if(line)line.qty+=qty;else cart.push({...p,key,variant:name,price,image:selectedImage,qty});renderCart()}
function changeCartQty(key,delta){const x=cart.find(y=>y.key===key);if(!x)return;x.qty+=delta;if(x.qty<=0)cart=cart.filter(y=>y.key!==key);renderCart()}
function renderCart(){const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.price*x.qty,0),countEl=document.getElementById("cartCount"),totalEl=document.getElementById("cartTotal"),items=document.getElementById("cartItems");if(countEl)countEl.textContent=count;if(totalEl)totalEl.textContent=money(total);if(!items)return;items.innerHTML=cart.length?cart.map(x=>'<div class="cart-line"><img class="cart-thumb" src="'+escapeHtml(x.image||fallbackImage(x.category))+'" alt="'+escapeHtml(x.name)+'"><div class="cart-line-info"><b>'+escapeHtml(x.name)+'</b><small>'+escapeHtml(x.variant)+' · '+money(x.price)+'</small><div class="qty-control"><button data-minus="'+escapeHtml(x.key)+'">−</button><b>'+x.qty+'</b><button data-plus="'+escapeHtml(x.key)+'">+</button><button class="remove-line" data-remove="'+escapeHtml(x.key)+'">Quitar</button></div></div><strong>'+money(x.qty*x.price)+'</strong></div>').join(""):'<p class="empty-cart">Tu carrito está vacío. ¡Agrega algo delicioso!</p>';items.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeCartQty(b.dataset.minus,-1));items.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeCartQty(b.dataset.plus,1));items.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.key!==b.dataset.remove);renderCart()})}


function drawer(open){const drawerEl=document.getElementById("cartDrawer"),backdrop=document.getElementById("drawerBackdrop"),button=document.getElementById("openCart");if(drawerEl){drawerEl.classList.toggle("open",open);drawerEl.setAttribute("aria-hidden",String(!open))}if(backdrop)backdrop.classList.toggle("open",open);if(button)button.setAttribute("aria-expanded",String(open));document.body.classList.toggle("cart-open",open)}
document.addEventListener("click",event=>{const target=event.target;if(!target||!target.closest)return;if(target.closest("#openCart")){event.preventDefault();drawer(true);return}if(target.closest("#closeCart")||target.id==="drawerBackdrop"){event.preventDefault();drawer(false)}});
// El botón solo desplaza al formulario; checkout.js valida la dirección antes de continuar.
function applyTheme(theme){const dark=theme==="dark";document.documentElement.dataset.theme=dark?"dark":"light";document.documentElement.style.colorScheme=dark?"dark":"light";document.body.classList.toggle("dark",dark);document.body.dataset.theme=dark?"dark":"light";const toggle=document.getElementById("themeToggle");if(toggle){toggle.textContent=dark?"☀":"☾";toggle.setAttribute("aria-label",dark?"Cambiar a modo claro":"Cambiar a modo oscuro");toggle.setAttribute("aria-pressed",String(dark));toggle.title=dark?"Cambiar a modo claro":"Cambiar a modo oscuro"}}
applyTheme(read("sabor_theme","light"));
const themeToggle=document.getElementById("themeToggle");if(themeToggle){themeToggle.addEventListener("click",event=>{event.preventDefault();const next=document.documentElement.dataset.theme==="dark"?"light":"dark";applyTheme(next);write("sabor_theme",next)});}

const menuToggle=document.getElementById("menuToggle");if(menuToggle)menuToggle.onclick=()=>{const nav=document.getElementById("mainNav")||document.querySelector(".main-nav");const open=nav?.classList.toggle("show")||false;menuToggle.setAttribute("aria-expanded",String(open));menuToggle.textContent=open?"✕":"☰"};
document.querySelectorAll(".main-nav a").forEach(link=>link.addEventListener("click",()=>{document.querySelector(".main-nav")?.classList.remove("show");if(menuToggle){menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰"}}));
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
window.addEventListener("storage",event=>{if(["sabor_products","sabor_categories","sabor_ads","sabor_settings"].includes(event.key)){products=read("sabor_products",seedProducts);categoriesSaved=read("sabor_categories",[]);ads=read("sabor_ads",ads);renderCategories();renderProducts();syncContactLinks();syncRestaurantBrand()}});
const reservationForm=document.getElementById("reservationForm");if(reservationForm)reservationForm.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const msg="Hola, deseo solicitar una reserva. Nombre: "+d.name+". Teléfono: "+d.phone+". Fecha: "+d.date+". Hora: "+d.time+". Personas: "+d.people+".";window.open("https://wa.me/"+restaurantPhone()+"?text="+encodeURIComponent(msg),"_blank")};
renderCategories();renderProducts();renderCart();syncContactLinks();syncRestaurantBrand();

/* Si el backend está disponible, el catálogo central reemplaza los datos locales de muestra. */
(async()=>{
 try{
  const businessSlug=new URLSearchParams(location.search).get("business")||"principal";
  const tenantQuery="?business="+encodeURIComponent(businessSlug);
  const [productResponse,categoryResponse]=await Promise.all([fetch("/api/products"+tenantQuery),fetch("/api/categories"+tenantQuery)]);
  if(!productResponse.ok||!categoryResponse.ok)return;
  const [productData,categoryData]=await Promise.all([productResponse.json(),categoryResponse.json()]);
  products=(productData.products||[]).map(p=>({...p,id:Number(p.id),price:Number(p.price),images:Array.isArray(p.images)?p.images:[],variants:Array.isArray(p.variants)?p.variants.map(v=>({...v,price:Number(v.price),image:Array.isArray(v.images)?v.images[0]:"",images:Array.isArray(v.images)?v.images.slice(1):[]})):[]}));
  categoriesSaved=(categoryData.categories||[]).map(c=>c.name);
  renderCategories();renderProducts();
 }catch(error){console.info("Catálogo local temporal: API no disponible.",error)}
})();

// API de lectura para el módulo de checkout (mantiene el carrito privado).
window.getCart = () => cart.map(item => ({...item}));
// Vacía el carrito únicamente cuando el flujo de confirmación lo autoriza.
window.clearCart = () => { cart = []; renderCart(); };
