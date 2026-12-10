const seedProducts=[
{id:1,name:"Hamburguesa de la casa",category:"Hamburguesas",price:395,description:"Carne a la parrilla, queso, vegetales frescos y salsa especial.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=85",tag:"Favorito"},
{id:2,name:"Pizza artesanal",category:"Pizzas",price:550,description:"Masa artesanal, mozzarella y salsa de tomate de la casa.",image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700&q=85",tag:"Popular"},
{id:3,name:"Pasta cremosa",category:"Pastas",price:460,description:"Pasta al dente con salsa cremosa y parmesano.",image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700&q=85",tag:""},
{id:4,name:"Ensalada fresca",category:"Ensaladas",price:325,description:"Vegetales frescos, aguacate y aderezo de la casa.",image:"https://images.unsplash.com/photo-1512621776951-a57141f2e?auto=format&fit=crop&w=700&q=85",tag:""},
{id:5,name:"Pollo a la parrilla",category:"Platos fuertes",price:495,description:"Pollo jugoso acompañado de guarnición del día.",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700&q=85",tag:""},
{id:6,name:"Tacos especiales",category:"Platos fuertes",price:375,description:"Tres tacos con vegetales, proteína y salsa fresca.",image:"https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=700&q=85",tag:""},
{id:7,name:"Limonada natural",category:"Bebidas",price:140,description:"Limón recién exprimido, hielo y un toque de menta.",image:"https://images.unsplash.com/photo-1513558161293-c9a7d1e5e?auto=format&fit=crop&w=700&q=85",tag:""},
{id:8,name:"Cheesecake",category:"Postres",price:220,description:"Postre cremoso con base crujiente y fruta.",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700&q=85",tag:""}
];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(error){console.warn("No se pudo guardar en este navegador:",error)}};
let products=read("sabor_products",seedProducts),ads=read("sabor_ads",[{title:"¡Un antojo merece premio!",text:"Pregunta por nuestro combo especial de la semana.",button:"Ver promociones"}]),cart=[];
if(!Array.isArray(products)||products.length===0){products=[...seedProducts];write("sabor_products",products)}

const extraCatalog=[
{id:9,name:"Pizza de pepperoni",category:"Pizzas",price:595,description:"Pizza artesanal con pepperoni, mozzarella y salsa de tomate.",image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=85"},
{id:10,name:"Pizza vegetariana",category:"Pizzas",price:575,description:"Pizza con pimientos, champiñones, aceitunas y vegetales frescos.",image:"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700&q=85"},
{id:11,name:"Limonada de fresa",category:"Bebidas",price:165,description:"Limonada natural con fresas y hielo.",image:"https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700&q=85"},
{id:12,name:"Limonada de coco",category:"Bebidas",price:180,description:"Bebida refrescante de limón y coco.",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?w=700&q=85"},
{id:13,name:"Ensalada César",category:"Ensaladas",price:360,description:"Lechuga fresca, parmesano, crutones y aderezo César.",image:"https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&q=85"},
{id:14,name:"Ensalada mediterránea",category:"Ensaladas",price:385,description:"Vegetales frescos, aceitunas, queso y vinagreta.",image:"https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=700&q=85"},
{id:15,name:"Cheesecake de fresa",category:"Postres",price:245,description:"Cheesecake cremoso con cobertura de fresa.",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700&q=85"},
{id:16,name:"Cheesecake de chocolate",category:"Postres",price:255,description:"Cheesecake suave con chocolate.",image:"https://images.unsplash.com/photo-1567171466295-4afa63d45416?w=700&q=85"}
];
if(Array.isArray(products)){const known=new Set(products.map(p=>Number(p.id)));const additions=extraCatalog.filter(p=>!known.has(p.id));if(additions.length){products=[...products,...additions];write("sabor_products",products)}}

let categoriesSaved=read("sabor_categories",[]);
let activeCategory="Todos",adIndex=0;
const money=n=>"RD$"+Number(n).toLocaleString("es-DO");
const restaurantPhone=()=>{const s=read("sabor_settings",{phone:"18090000000"});return String(s.phone||"18090000000").replace(/\D/g,"")};
function syncContactLinks(){const href="https://wa.me/"+restaurantPhone();["whatsappLink","floatingWhatsapp"].forEach(id=>{const el=document.getElementById(id);if(el)el.href=href})}
function syncRestaurantBrand(){const settings=read("sabor_settings",{name:"Sabor & Brasa"});const name=settings.name||"Sabor & Brasa";document.querySelectorAll("#brandName,#footerBrandName").forEach(el=>el.textContent=name);document.querySelectorAll("#footerCopyrightName").forEach(el=>el.textContent=name);document.querySelectorAll("#brandMark,#footerBrandMark").forEach(el=>{el.hidden=!!settings.logo});document.querySelectorAll("#brandLogo,#footerBrandLogo").forEach(el=>{if(settings.logo){el.src=settings.logo;el.hidden=false}else{el.removeAttribute("src");el.hidden=true}});document.title=name+" | Restaurante"}
const categories=()=>["Todos",...new Set([...categoriesSaved,...products.map(p=>p.category)].filter(Boolean))];
function renderCategories(){const el=document.getElementById("categoryTabs");if(!el)return;el.innerHTML=categories().map(c=>'<button class="'+(activeCategory===c?"active":"")+'" data-category="'+escapeHtml(c)+'">'+escapeHtml(c)+'</button>').join("");el.querySelectorAll("button").forEach(b=>b.onclick=()=>{activeCategory=b.dataset.category;renderCategories();renderProducts()})}
const galleryPhotos={
  "Bebidas":[
    "photo-1513558161293-c9a7d1e5e36f","photo-1517701604599-bb29b565090c","photo-1515003197210-e0cd7184f8b5","photo-1544145945-f90425340c7e","photo-1556679343-c7306c1976bc","photo-1499638673689-79a0b5115d87"
  ],
  "Ensaladas":[
    "photo-1512621776951-a57141f2e3a0","photo-1540420773420-3366772f4999","photo-1511690743698-d9d85f2fbf38","photo-1547592180-85f173990554","photo-1518977676601-b53f82aba655","photo-1490645935967-10de6ba17061"
  ],
  "Pizzas":[
    "photo-1574071318508-1cdbab80d002","photo-1513104890138-7c749659a591","photo-1571407970349-bc81e7e96d47","photo-1579751626657-72bc17010498","photo-1604917877934-07d8d248d396","photo-1593560708920-61dd98c46a4e"
  ],
  "Postres":[
    "photo-1533134242443-d4fd215305ad","photo-1578985545062-69928b1d9587","photo-1567171466295-4afa63d45416","photo-1488477181946-6428a0291777","photo-1551879400-111a9087cd86","photo-1571115177098-24ec42ed204d"
  ],
  "Hamburguesas":[
    "photo-1568901346375-23c9450c58cd","photo-1550547660-d9450f859349","photo-1553979459-d2229ba7433a","photo-1568901346375-23c9450c58cd","photo-1553979459-d2229ba7433a","photo-1561758033-d89a9ad46330"
  ],
  "Pastas":[
    "photo-1473093295043-cdd812d0e601","photo-1551183053-bf91a1d81141","photo-1473093295043-cdd812d0e601","photo-1555949258-eb67b1ef0ce","photo-1473093295043-cdd812d0e601","photo-1551183053-bf91a1d81141"
  ],
  "Platos fuertes":[
    "photo-1532550907401-a500c9a57435","photo-1546069901-ba9599a7e63c","photo-1547592180-85f173990554","photo-1512621776951-a57141f2e3a0","photo-1544025162-d76694265947","photo-1504674900247-0877df9cc836"
  ]
};
function photoUrl(id){return "https://images.unsplash.com/"+id+"?auto=format&fit=crop&w=900&q=85"}
function productImages(p){
  const category=String(p.category||"");
  const key=Object.keys(galleryPhotos).find(k=>category.toLowerCase().includes(k.toLowerCase()))||"Platos fuertes";
  const defaults=galleryPhotos[key].filter(id=>!id.includes("placeholder")).map(photoUrl);
  const supplied=[...(Array.isArray(p.images)?p.images:[]),p.image].filter(u=>typeof u==="string"&&/^https?:\\/\\//i.test(u));
  const unique=[...new Set([...supplied,...defaults])];
  return unique.slice(0,6);
}
function fallbackImage(category=""){const key=Object.keys(galleryPhotos).find(k=>String(category).toLowerCase().includes(k.toLowerCase()))||"Platos fuertes";return photoUrl(galleryPhotos[key][0])}
function renderProducts(){const grid=document.getElementById("productGrid");if(!grid)return;const list=products.filter(p=>activeCategory==="Todos"||p.category===activeCategory);if(!list.length){grid.innerHTML='<p class="empty-cart">No hay productos en esta categoría.</p>';return}grid.innerHTML=list.map(p=>'<article class="product-card"><button class="product-open" type="button" data-detail="'+p.id+'"><div class="product-image"><img loading="lazy" src="'+escapeHtml(productImages(p)[0]||fallbackImage(p.category))+'" alt="'+escapeHtml(p.name)+'" onerror="this.onerror=null;this.src=\''+fallbackImage(p.category)+'\'"></div><div class="product-info"><h3>'+escapeHtml(p.name)+'</h3><p>'+escapeHtml(p.description||"Preparado al momento.")+'</p><div class="product-bottom"><span class="price">'+money(p.price)+'</span><span>Ver opciones</span></div></div></button><button class="add-button quick-add" data-add="'+p.id+'">+</button></article>').join("");grid.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(Number(b.dataset.add)));grid.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>openProductDetail(Number(b.dataset.detail)))}
function openProductDetail(id){const p=products.find(x=>Number(x.id)===id);if(!p)return;const modal=document.getElementById("productDetail");if(!modal)return;const imgs=productImages(p),variants=Array.isArray(p.variants)?p.variants:[];let photo=imgs[0]||fallbackImage(p.category);modal.innerHTML='<div class="detail-backdrop" data-close></div><section class="detail-panel" role="dialog" aria-modal="true"><button class="detail-close" data-close aria-label="Cerrar">×</button><div><img class="detail-main-image" id="detailPhoto" src="'+escapeHtml(photo)+'" alt="'+escapeHtml(p.name)+'"><div class="detail-thumbs" aria-label="Galería de imágenes">'+imgs.map((u,i)=>'<button type="button" data-photo="'+i+'" class="'+(i===0?'active':'')+'" aria-label="Ver imagen '+(i+1)+'" aria-pressed="'+(i===0?'true':'false')+'"><img loading="lazy" src="'+escapeHtml(u)+'" alt="'+escapeHtml(p.name)+' - Foto '+(i+1)+'"></button>').join("")+'</div></div><div class="detail-copy"><span class="eyebrow">'+escapeHtml(p.category||"Producto")+'</span><h2>'+escapeHtml(p.name)+'</h2><p>'+escapeHtml(p.description||"")+'</p><label>Variedad<select id="detailVariant"><option value="">Normal</option>'+variants.map((v,i)=>'<option value="'+i+'">'+escapeHtml(v.name)+' — '+money(Number(v.price??p.price))+'</option>').join("")+'</select></label><label>Cantidad<input id="detailQty" type="number" min="1" value="1"></label><b class="price" id="detailPrice">'+money(p.price)+'</b><button class="btn btn-primary full" id="detailAdd">Agregar al carrito</button></div></section>';modal.hidden=false;modal.querySelectorAll("[data-close]").forEach(x=>x.onclick=()=>modal.hidden=true);modal.querySelectorAll("[data-photo]").forEach(x=>x.onclick=()=>{photo=imgs[Number(x.dataset.photo)];modal.querySelector("#detailPhoto").src=photo;modal.querySelectorAll("[data-photo]").forEach((b,i)=>{const active=i===Number(x.dataset.photo);b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))})});modal.querySelector("#detailVariant").onchange=e=>{const v=variants[Number(e.target.value)];modal.querySelector("#detailPrice").textContent=money(Number(v?.price??p.price))};modal.querySelector("#detailAdd").onclick=()=>{const v=variants[Number(modal.querySelector("#detailVariant").value)],qty=Math.max(1,Math.floor(Number(modal.querySelector("#detailQty").value)||1));addToCart(id,qty,v||null,photo);modal.hidden=true;drawer(true)}}

function adMarkup(){const a=ads[adIndex%Math.max(ads.length,1)]||{title:"Promociones especiales",text:"Descubre nuestras novedades.",button:"Ver menú"};return '<div class="ad-carousel"><div><span class="eyebrow" style="color:#ffd18a">PROMOCIÓN ESPECIAL</span><h3>'+escapeHtml(a.title)+'</h3><p>'+escapeHtml(a.text)+'</p></div><a class="btn" href="#contacto">'+escapeHtml(a.button||"Conocer más")+' →</a><div class="ad-dots">'+ads.map((_,i)=>'<i class="'+(i===adIndex?"active":"")+'"></i>').join("")+'</div></div>'}
function escapeHtml(s=""){return String(s).replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "\'":"&#39;"}[c]))}
function addToCart(id,qty=1,variant=null,image=null){const p=products.find(x=>x.id===id);if(!p)return;const name=variant?.name||"Normal",price=Number(variant?.price??p.price),key=id+"::"+name;const line=cart.find(x=>x.key===key);if(line)line.qty+=qty;else cart.push({...p,key,variant:name,price,image:image||productImages(p)[0]||fallbackImage(p.category),qty});renderCart()}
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
// API de lectura para el módulo de checkout (mantiene el carrito privado).
window.getCart = () => cart.map(item => ({...item}));
// Vacía el carrito únicamente cuando el flujo de confirmación lo autoriza.
window.clearCart = () => { cart = []; renderCart(); };
