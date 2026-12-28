(()=>{"use strict";
const $=(s,root=document)=>root.querySelector(s);
const content=$("#adminContent"),shell=$("#adminShell"),sidebar=$("#adminSidebar"),backdrop=$("#adminSidebarBackdrop"),toggle=$("#adminMenuToggle");
if(!content||!shell)return;
let token=sessionStorage.getItem("sabor_admin_token")||"";
const state={products:[],categories:[],settings:{}};
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=value=>"RD$"+Number(value||0).toLocaleString("es-DO",{maximumFractionDigits:2});
const api=async(path,options={})=>{
 const headers={"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(options.headers||{})};
 const response=await fetch("/api"+path,{...options,headers});
 if(response.status===204)return null;
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.message||"No se pudo completar la solicitud ("+response.status+").");
 return data;
};
function setSidebar(open){
 shell.classList.toggle("sidebar-expanded",open);sidebar.classList.toggle("expanded",open);
 toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");
 if(backdrop)backdrop.classList.toggle("open",open&&window.matchMedia("(max-width:700px)").matches);
}
toggle.addEventListener("click",()=>setSidebar(!shell.classList.contains("sidebar-expanded")));
if(backdrop)backdrop.addEventListener("click",()=>setSidebar(false));
$("#adminThemeToggle")?.addEventListener("click",()=>{document.body.classList.toggle("dark-admin");localStorage.setItem("sabor_admin_dark",document.body.classList.contains("dark-admin")?"1":"0")});
$("#adminLogout")?.addEventListener("click",()=>{token="";sessionStorage.removeItem("sabor_admin_token");login();});
if(localStorage.getItem("sabor_admin_dark")==="1")document.body.classList.add("dark-admin");
$("#adminNavigation").addEventListener("click",event=>{
 const button=event.target.closest("[data-view]");if(!button)return;
 $("#adminNavigation").querySelectorAll("[data-view]").forEach(item=>item.classList.toggle("active",item===button));
 if(window.matchMedia("(max-width:700px)").matches)setSidebar(false);
 view(button.dataset.view);
});
function pageTitle(title,description,action){
 return '<div class="admin-page-title"><div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+(action||"")+'</div>';
}
function login(){
 shell.classList.add("login-mode");setSidebar(false);
 content.innerHTML='<section class="admin-login-card"><h1>Acceso al panel</h1><p>Inicia sesión o registra tu negocio para crear su propio espacio administrativo y catálogo.</p><div class="admin-actions" style="margin:0 0 18px"><button type="button" class="admin-btn" id="showAdminLogin">Iniciar sesión</button><button type="button" class="admin-btn secondary" id="showBusinessRegister">Registrarme como negocio</button><button type="button" class="admin-btn secondary" id="showEmployeeLogin">Acceso de empleado</button></div><div id="adminAuthForm"></div></section>';
 const host=$("#adminAuthForm");
 const showLogin=()=>{
  host.innerHTML='<form id="adminLoginForm"><div class="admin-field"><label>Correo electrónico</label><input name="email" type="email" required autocomplete="username" placeholder="admin@tutienda.com"></div><div class="admin-field"><label>Contraseña</label><input name="password" type="password" required autocomplete="current-password"></div><button class="admin-btn" style="width:100%">Iniciar sesión</button><p id="adminLoginMessage" role="status" class="admin-status"></p></form>';
  $("#adminLoginForm").onsubmit=async event=>{
   event.preventDefault();const form=event.currentTarget,button=form.querySelector("button");button.disabled=true;
   try{const data=Object.fromEntries(new FormData(form));const result=await api("/admin/login",{method:"POST",body:JSON.stringify(data)});token=result.token;sessionStorage.setItem("sabor_admin_token",token);await dashboard();}
   catch(error){$("#adminLoginMessage").textContent=error.message;}
   finally{button.disabled=false;}
  };
 };
 
 const showEmployeeLogin=()=>{
  host.innerHTML='<form id="employeeLoginForm"><div class="admin-field"><label>Enlace o identificador del negocio</label><input name="businessSlug" required placeholder="nombre-del-negocio"></div><div class="admin-field"><label>Número de empleado</label><input name="employeeId" type="number" min="1" required></div><div class="admin-field"><label>PIN personal</label><input name="pin" type="password" minlength="4" required></div><button class="admin-btn" style="width:100%">Entrar como empleado</button><p id="employeeLoginMessage" role="status" class="admin-status"></p></form>';
  $("#employeeLoginForm").onsubmit=async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector("button"),data=Object.fromEntries(new FormData(form));button.disabled=true;try{const result=await api("/employee/login",{method:"POST",body:JSON.stringify({businessSlug:data.businessSlug,employeeId:Number(data.employeeId),pin:data.pin})});token=result.token;sessionStorage.setItem("sabor_admin_token",token);await dashboard();}catch(error){$("#employeeLoginMessage").textContent=error.message;}finally{button.disabled=false;}};
 };

 const showRegister=()=>{
  host.innerHTML='<form id="adminRegisterForm"><div class="admin-field"><label>Nombre del negocio</label><input name="businessName" required minlength="2" maxlength="120" autocomplete="organization" placeholder="Ej. Mi negocio"></div><div class="admin-field"><label>Nombre del propietario</label><input name="ownerName" required minlength="2" maxlength="120" autocomplete="name" placeholder="Tu nombre completo"></div><div class="admin-field"><label>Correo electrónico</label><input name="email" type="email" required maxlength="254" autocomplete="email" placeholder="tu@correo.com"></div><div class="admin-field"><label>Contraseña (mínimo 10 caracteres)</label><input name="password" type="password" required minlength="10" maxlength="200" autocomplete="new-password"></div><div class="admin-field"><label>Confirmar contraseña</label><input name="confirmPassword" type="password" required minlength="10" maxlength="200" autocomplete="new-password"></div><button class="admin-btn" style="width:100%">Crear mi negocio</button><p id="adminRegisterMessage" role="status" class="admin-status"></p></form>';
  $("#adminRegisterForm").onsubmit=async event=>{
   event.preventDefault();const form=event.currentTarget,button=form.querySelector("button"),message=$("#adminRegisterMessage"),data=Object.fromEntries(new FormData(form));button.disabled=true;
   if(data.password!==data.confirmPassword){message.textContent="Las contraseñas no coinciden.";button.disabled=false;return;}
   try{const result=await api("/auth/register",{method:"POST",body:JSON.stringify({businessName:data.businessName,ownerName:data.ownerName,email:data.email,password:data.password})});token=result.token;sessionStorage.setItem("sabor_admin_token",token);await dashboard();}
   catch(error){message.textContent=error.message;}
   finally{button.disabled=false;}
  };
 };
 $("#showAdminLogin").onclick=showLogin;
 $("#showBusinessRegister").onclick=showRegister;
 $("#showEmployeeLogin").onclick=showEmployeeLogin;
 showLogin();
}
async function dashboard(){
 try{const session=await api("/admin/me");shell.classList.remove("login-mode");let firstView="overview";if(session.user?.role==="employee"){const permissions=session.user.permissions||{};const map={products:"products","new-product":"products",inventory:"products",categories:"products",orders:"orders",reviews:"orders",employees:"employees",cash:"cash",pos:"pos",storefront:"settings",overview:"reports"};let found=false;$("#adminNavigation").querySelectorAll("[data-view]").forEach(b=>{const allowed=permissions[map[b.dataset.view]]===true;b.hidden=!allowed;if(allowed&&!found){firstView=b.dataset.view;found=true;}});if(!found)throw new Error("Tu cuenta no tiene áreas autorizadas. Solicita permisos al administrador.");}await view(firstView);}
 catch{token="";sessionStorage.removeItem("sabor_admin_token");login();}
}
function setViewHeading(viewName){
 $("#adminNavigation").querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===viewName));
}
async function view(name){
 setViewHeading(name);content.innerHTML='<div class="admin-empty">Cargando información…</div>';
 try{
  if(name==="overview")return await renderOverview();
  if(name==="products")return await renderProducts();
  if(name==="new-product")return await renderProductEditor(null);
  if(name==="inventory")return await renderInventory();
  if(name==="categories")return await renderCategories();
  if(name==="orders")return await renderOrders();
  if(name==="reviews")return await renderReviews();
  if(name==="storefront")return await renderStorefront();
  if(name==="employees")return await renderEmployees();
  if(name==="cash")return await renderCash();
  if(name==="pos")return await renderPos();
 }catch(error){content.innerHTML='<div class="admin-card"><p role="alert">'+esc(error.message)+'</p><button class="admin-btn secondary" data-view-retry="'+esc(name)+'">Volver a intentar</button></div>';const b=$("[data-view-retry]");if(b)b.onclick=()=>view(name);}
}
async function loadProducts(){const r=await api("/admin/products");state.products=r.products||[];return state.products;}
async function loadCategories(){const r=await api("/admin/categories");state.categories=r.categories||[];return state.categories;}
async function renderOverview(){
 const [dashboardData,products]=await Promise.all([api("/admin/dashboard"),loadProducts()]);
 const d=dashboardData.dashboard||{};
 content.innerHTML=pageTitle("Resumen","Administra tu catálogo, pedidos y la apariencia de tu tienda.")+
 '<div class="admin-grid-cards"><article class="admin-stat"><span>Productos registrados</span><strong>'+products.length+'</strong><small>Activos: '+products.filter(p=>p.active!==false).length+'</small></article><article class="admin-stat"><span>Pedidos</span><strong>'+esc(d.orders||0)+'</strong><small>Todos los pedidos</small></article><article class="admin-stat"><span>Pedidos pendientes</span><strong>'+esc(d.pending_orders||0)+'</strong><small>Por atender</small></article><article class="admin-stat"><span>Reseñas</span><strong>'+esc(d.reviews||0)+'</strong><small>Promedio '+Number(d.average_rating||0).toFixed(1)+' ★</small></article></div>'+
 '<div class="admin-card"><h2>Accesos rápidos</h2><div class="admin-actions"><button class="admin-btn" data-go="new-product">＋ Agregar producto</button><button class="admin-btn secondary" data-go="inventory">Importar inventario por lote</button><button class="admin-btn secondary" data-go="storefront">Editar portada y colores</button><button class="admin-btn secondary" data-go="orders">Ver pedidos</button></div></div>'+
 '<div class="admin-card"><h2>Últimos productos</h2>'+productRows(products.slice(0,5),false)+'</div>';
 content.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>view(b.dataset.go));
}
function productRows(products,withCategory=true){
 if(!products.length)return '<div class="admin-empty">Todavía no hay productos registrados.</div>';
 return '<div class="admin-product-list">'+products.map(p=>'<article class="admin-product-row"><img src="'+esc(p.image||"")+'" alt="" loading="lazy"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category||"Sin categoría")+' · '+money(p.price)+' · '+(p.variants||[]).length+' variante(s) · '+(p.images||[]).length+' foto(s)'+(p.active===false?' · Inactivo':'')+'</small></div><div class="admin-row-actions"><button data-edit-product="'+esc(p.id)+'">Editar</button>'+(withCategory?'<button data-disable-product="'+esc(p.id)+'">'+(p.active===false?"Desactivado":"Desactivar")+'</button>':"")+'</div></article>').join("")+'</div>';
}
function bindProductActions(){
 content.querySelectorAll("[data-edit-product]").forEach(button=>button.onclick=()=>{const p=state.products.find(x=>String(x.id)===button.dataset.editProduct);if(p)renderProductEditor(p)});
 content.querySelectorAll("[data-disable-product]").forEach(button=>button.onclick=async()=>{
  const p=state.products.find(x=>String(x.id)===button.dataset.disableProduct);if(!p||p.active===false)return;
  if(!confirm('¿Desactivar "'+p.name+'" en la tienda pública?'))return;
  try{await api("/admin/products/"+p.id,{method:"DELETE"});await view("products");}catch(error){alert(error.message);}
 });
}
async function renderProducts(){
 const products=await loadProducts();
 content.innerHTML=pageTitle("Productos","Todos los productos, sus fotografías y variantes.",'<button class="admin-btn" data-new-product>＋ Agregar producto</button>')+
 '<div class="admin-card"><div class="admin-product-list">'+products.sort((a,b)=>String(a.category||"").localeCompare(String(b.category||""))||String(a.name).localeCompare(String(b.name))).map(p=>'<article class="admin-product-row"><img src="'+esc(p.image||"")+'" alt="" loading="lazy"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category||"Sin categoría")+' · '+money(p.price)+' · '+(p.variants||[]).length+' variante(s) · '+(p.images||[]).length+' foto(s)'+(p.active===false?' · Inactivo':'')+'</small></div><div class="admin-row-actions"><button data-edit-product="'+esc(p.id)+'">Editar</button>'+(p.active===false?'':'<button data-disable-product="'+esc(p.id)+'">Desactivar</button>')+'</div></article>').join("")+'</div>'+(products.length?"":'<div class="admin-empty">Aún no has agregado productos. Pulsa “Agregar producto”.</div>')+'</div>';
 $("[data-new-product]")?.addEventListener("click",()=>view("new-product"));bindProductActions();
}
function variantMarkup(variant){
 variant=variant||{};const photos=Array.isArray(variant.images)?variant.images.filter(x=>x&&x!==variant.image):[];
 return '<section class="admin-variant" data-variant-row><div class="admin-variant-head"><strong>Variante del producto</strong><button class="admin-btn danger" type="button" data-remove-variant>Eliminar variante</button></div><div class="admin-variant-grid"><div class="admin-field"><label>Nombre de la variante</label><input data-v-name maxlength="100" required value="'+esc(variant.name||"")+'" placeholder="Ej. Grande, Rojo, Talla M"></div><div class="admin-field"><label>Nuevo precio (RD$)</label><input data-v-price type="number" min="0" step="0.01" required value="'+esc(variant.price??"")+'" placeholder="0.00"></div></div><div class="admin-form-grid"><div class="admin-field"><label>Foto principal de esta variante · URL opcional</label><input data-v-main-url type="text" value="'+esc(variant.image||photos[0]||"")+'" placeholder="https://..."></div><div class="admin-field"><label>Subir foto principal desde galería</label><input data-v-main-file type="file" accept="image/*"></div></div><div class="admin-form-grid"><div class="admin-field"><label>Más fotos de esta variante · una URL por línea</label><textarea data-v-more-urls placeholder="https://...">'+esc(photos.join("\n"))+'</textarea></div><div class="admin-field"><label>Subir más fotos de esta variante</label><input data-v-more-files type="file" accept="image/*" multiple><small class="admin-help">Puedes elegir varias fotografías desde el celular o la computadora.</small></div></div></section>';
}
async function imageFileToDataUrl(file){
 if(!file)return "";
 if(!file.type.startsWith("image/"))throw new Error("Selecciona un archivo de imagen válido.");
 if(file.size>15*1024*1024)throw new Error("Cada imagen debe pesar menos de 15 MB antes de comprimir.");
 const objectUrl=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("No se pudo leer la imagen seleccionada."));img.src=objectUrl;});
  let maxSide=1600,scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
  let canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let blob=null;
  for(const quality of [.84,.76,.68,.6]){blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));if(blob&&blob.size<=850*1024)break;}
  if(!blob)throw new Error("No fue posible comprimir esta imagen.");
  if(blob.size>850*1024){const ratio=Math.min(1,1200/Math.max(canvas.width,canvas.height)),smaller=document.createElement("canvas");smaller.width=Math.max(1,Math.round(canvas.width*ratio));smaller.height=Math.max(1,Math.round(canvas.height*ratio));smaller.getContext("2d").drawImage(canvas,0,0,smaller.width,smaller.height);blob=await new Promise(resolve=>smaller.toBlob(resolve,"image/jpeg",.62));}
  return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error("No se pudo preparar la imagen."));reader.readAsDataURL(blob);});
 }finally{URL.revokeObjectURL(objectUrl);}
}
function isValidImage(value){
 if(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value))return true;
 try{return new URL(value).protocol==="https:";}catch{return false;}
}
async function collectImage(urlInput,fileInput,fallback){
 const file=fileInput?.files?.[0],value=file?await imageFileToDataUrl(file):(urlInput?.value||"").trim()||fallback||"";
 if(value&&!isValidImage(value))throw new Error("La imagen debe ser una URL HTTPS o un archivo de imagen válido.");
 return value;
}
async function renderProductEditor(product){
 const p=product||{};await loadCategories();
 content.innerHTML=pageTitle(product?"Editar producto":"Agregar producto","Completa los datos y agrega las fotos desde tu dispositivo o pegando sus enlaces.")+
 '<form class="admin-card" id="adminProductForm"><input type="hidden" name="id" value="'+esc(p.id||"")+'"><div class="admin-form-grid"><div class="admin-field"><label>Nombre del producto</label><input name="name" required maxlength="160" value="'+esc(p.name||"")+'" placeholder="Ej. Hamburguesa especial"></div><div class="admin-field"><label>Categoría</label><input name="category" required maxlength="80" list="adminCategoryList" value="'+esc(p.category||"")+'" placeholder="Ej. Hamburguesas"><datalist id="adminCategoryList">'+state.categories.map(c=>'<option value="'+esc(c.name)+'"></option>').join("")+'</datalist></div></div><div class="admin-form-grid"><div class="admin-field"><label>Precio principal (RD$)</label><input name="price" type="number" min="0" step="0.01" required value="'+esc(p.price??"")+'" placeholder="0.00"></div><div class="admin-field"><label>Descripción</label><textarea name="description" maxlength="3000" placeholder="Describe el producto">'+esc(p.description||"")+'</textarea></div></div>'+
 '<div class="admin-photo-block"><h3>Foto principal</h3><p class="admin-help">Esta es la imagen que aparecerá primero en la tienda.</p><div class="admin-form-grid"><div class="admin-field"><label>URL de la foto principal (opcional)</label><input id="productMainUrl" type="text" value="'+esc(p.image||"")+'" placeholder="https://..."></div><div class="admin-field"><label>O subir foto principal desde galería</label><input id="productMainFile" type="file" accept="image/*"></div></div></div>'+
 '<div class="admin-photo-block"><h3>Más fotos del producto</h3><p class="admin-help">Son fotografías adicionales del mismo producto; se mostrarán en su galería, no como productos separados.</p><div class="admin-form-grid"><div class="admin-field"><label>Enlaces de más fotos · uno por línea</label><textarea id="productMoreUrls" placeholder="https://...">'+esc((p.images||[]).filter(x=>x!==p.image).join("\n"))+'</textarea></div><div class="admin-field"><label>Subir más fotos desde galería</label><input id="productMoreFiles" type="file" accept="image/*" multiple><small class="admin-help">Puedes seleccionar varias imágenes a la vez.</small></div></div></div>'+
 '<div class="admin-photo-block"><div class="admin-variant-head"><div><h3 style="margin:0">Variantes de este mismo producto</h3><p class="admin-help">Cada variante conserva su nombre, precio y sus propias fotografías.</p></div><button class="admin-btn secondary" id="addVariantButton" type="button">＋ Agregar variante</button></div><div id="adminVariants">'+(p.variants||[]).map(variantMarkup).join("")+'</div></div>'+
 '<div class="admin-actions"><button class="admin-btn" type="submit">'+(product?"Guardar cambios":"Publicar producto")+'</button><button class="admin-btn secondary" type="button" id="cancelProductEditor">Cancelar</button></div><p class="admin-status" id="productSaveStatus" role="status"></p></form>';
 const form=$("#adminProductForm"),variantsHost=$("#adminVariants");
 $("#addVariantButton").onclick=()=>{variantsHost.insertAdjacentHTML("beforeend",variantMarkup({}));variantsHost.lastElementChild.querySelector("[data-v-name]").focus();};
 variantsHost.addEventListener("click",event=>{if(event.target.closest("[data-remove-variant]"))event.target.closest("[data-variant-row]").remove();});
 $("#cancelProductEditor").onclick=()=>view("products");
 form.onsubmit=async event=>{
  event.preventDefault();const submit=form.querySelector('[type="submit"]'),status=$("#productSaveStatus");submit.disabled=true;status.textContent="Preparando fotografías y guardando…";
  try{
   const data=new FormData(form),mainImage=await collectImage($("#productMainUrl"),$("#productMainFile"),p.image);
   if(!mainImage)throw new Error("Agrega la foto principal mediante un enlace HTTPS o súbela desde tu galería.");
   const moreUrls=$("#productMoreUrls").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
   const moreFiles=Array.from($("#productMoreFiles").files||[]),moreUploaded=await Promise.all(moreFiles.map(imageFileToDataUrl));
   const images=[...new Set([...moreUrls,...moreUploaded].filter(x=>x&&x!==mainImage))];
   if(images.some(x=>!isValidImage(x)))throw new Error("Revisa los enlaces de las fotos adicionales: deben usar HTTPS.");
   const variants=[];
   for(const row of variantsHost.querySelectorAll("[data-variant-row]")){
    const name=row.querySelector("[data-v-name]").value.trim(),price=Number(row.querySelector("[data-v-price]").value);
    if(!name||!Number.isFinite(price)||price<0)throw new Error("Cada variante necesita un nombre y un precio válido.");
    const image=await collectImage(row.querySelector("[data-v-main-url]"),row.querySelector("[data-v-main-file]"),"");
    const urls=row.querySelector("[data-v-more-urls]").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const uploads=await Promise.all(Array.from(row.querySelector("[data-v-more-files]").files||[]).map(imageFileToDataUrl));
    const variantImages=[...new Set([...urls,...uploads].filter(x=>x&&x!==image))];
    if([...variantImages,...(image?[image]:[])].some(x=>!isValidImage(x)))throw new Error("Una fotografía de variante no tiene un enlace HTTPS válido.");
    variants.push({name,price,...(image?{image}:{}),images:variantImages});
   }
   const payload={name:String(data.get("name")).trim(),category:String(data.get("category")).trim(),price:Number(data.get("price")),description:String(data.get("description")||""),image:mainImage,images,variants};
   const id=String(data.get("id")||"");
   await api(id?"/admin/products/"+id:"/admin/products",{method:id?"PATCH":"POST",body:JSON.stringify(payload)});
   status.textContent="Producto guardado correctamente.";await view("products");
  }catch(error){status.textContent=error.message;status.style.color="#bd3636";}
  finally{submit.disabled=false;}
 };
}
async function renderInventory(){
 const products=await loadProducts(),grouped={};
 products.forEach(p=>(grouped[p.category||"Sin categoría"]??=[]).push(p));
 const sections=Object.keys(grouped).sort((a,b)=>a.localeCompare(b)).map(category=>'<section><h3 class="admin-category-head">'+esc(category)+' ('+grouped[category].length+')</h3>'+productRows(grouped[category].sort((a,b)=>String(a.name).localeCompare(String(b.name))))+'</section>').join("");
 content.innerHTML=pageTitle("Inventario e importación","Organiza todos tus productos por categoría y carga tu catálogo completo por archivo.")+
 '<section class="admin-card"><h2>Importar inventario completo</h2><p class="admin-help">Sube un archivo CSV o JSON con todos tus productos. Cada producto queda asociado a su categoría y mantiene las galerías y variantes descritas en el archivo.</p><div class="admin-actions"><button class="admin-btn secondary" id="downloadCsvTemplate">Descargar plantilla CSV</button><label class="admin-btn" for="inventoryFile" style="display:inline-flex;align-items:center">Seleccionar archivo CSV o JSON</label><input id="inventoryFile" type="file" accept=".csv,.json,application/json,text/csv" hidden></div><p class="admin-status" id="bulkImportStatus" role="status"></p></section>'+
 '<section class="admin-card"><h2>Inventario por categoría</h2>'+(sections||'<div class="admin-empty">No hay productos en el inventario.</div>')+'</section>';
 bindProductActions();$("#downloadCsvTemplate").onclick=downloadTemplate;
 $("#inventoryFile").onchange=async event=>{
  const file=event.target.files?.[0];if(!file)return;const status=$("#bulkImportStatus");status.textContent="Leyendo archivo…";
  try{
   const raw=await file.text();let entries;
   if(file.name.toLowerCase().endsWith(".json")){const parsed=JSON.parse(raw);entries=Array.isArray(parsed)?parsed:(parsed.products||parsed.inventory||[]);}
   else entries=parseCSV(raw);
   if(!Array.isArray(entries)||!entries.length)throw new Error("El archivo no contiene productos.");
   if(entries.length>250)throw new Error("El límite de importación es de 250 productos por archivo.");
   const normalized=entries.map(normalizeImportProduct);let success=0,failures=[];
   for(let i=0;i<normalized.length;i++){
    status.textContent="Importando "+(i+1)+" de "+normalized.length+"…";
    try{await api("/admin/products",{method:"POST",body:JSON.stringify(normalized[i])});success++;}
    catch(error){failures.push("Fila "+(i+1)+": "+error.message);}
   }
   const finalMessage=success+" producto(s) importado(s)."+(failures.length?" Errores: "+failures.slice(0,5).join(" · "):"");
   await renderInventory();$("#bulkImportStatus").textContent=finalMessage;
   if(failures.length)alert("Se importaron "+success+" productos. "+failures.length+" no se pudieron importar. Revisa el detalle en Inventario.");
  }catch(error){status.textContent=error.message;}
  finally{event.target.value="";}
 };
}
function downloadTemplate(){
 const sample='name,category,price,image,images,description,variants\n"Producto de ejemplo","Bebidas",150,"https://ejemplo.com/foto.jpg","[""https://ejemplo.com/foto-2.jpg""]","Descripción del producto","[{""name"":""Grande"",""price"":200,""images"":[]}]"\n';
 const blob=new Blob([sample],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="plantilla-inventario-sabor-brasa.csv";a.click();URL.revokeObjectURL(url);
}
function parseCSV(text){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(ch==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;continue;}
  if(ch==='"'){quoted=!quoted;continue;}
  if(ch===","&&!quoted){row.push(cell);cell="";continue;}
  if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell="";continue;}
  cell+=ch;
 }
 row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 if(rows.length<2)throw new Error("El CSV debe incluir encabezados y al menos un producto.");
 const headers=rows.shift().map(x=>x.trim().toLowerCase());
 return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]||""])));
}
function parseList(value){
 if(Array.isArray(value))return value;
 const text=String(value||"").trim();if(!text)return [];
 try{const parsed=JSON.parse(text);if(Array.isArray(parsed))return parsed;}catch{}
 return text.split(";").map(x=>x.trim()).filter(Boolean);
}
function normalizeImportProduct(p){
 const get=(...keys)=>{for(const key of keys)if(p[key]!==undefined&&p[key]!==null&&p[key]!=="")return p[key];return ""};
 let variants=get("variants","variantes")||[];
 if(typeof variants==="string"){try{variants=JSON.parse(variants)}catch{variants=variants.split(/\r?\n/).filter(Boolean).map(line=>{const a=line.split("|").map(x=>x.trim());return{name:a[0],price:Number(a[1]),image:a[2]||"",images:a.slice(3)};});}}
 if(!Array.isArray(variants))variants=[];
 return {name:String(get("name","nombre")).trim(),category:String(get("category","categoria","categoría")).trim(),price:Number(get("price","precio")),image:String(get("image","imagen","mainImage","imagenPrincipal","imagen_principal")).trim(),images:parseList(get("images","masFotos","fotos")),description:String(get("description","descripcion","descripción")||""),variants:variants.map(v=>({name:String(v.name||v.nombre||"").trim(),price:Number(v.price??v.precio),...(v.image||v.imagen?{image:v.image||v.imagen}:{}),images:parseList(v.images||v.fotos)}))};
}
async function renderCategories(){
 const categories=await loadCategories();
 content.innerHTML=pageTitle("Categorías","Crea y organiza las categorías que agrupan los productos.")+
 '<section class="admin-card"><h2>Agregar categoría</h2><form id="categoryCreateForm"><div class="admin-field"><label>Nombre de la categoría</label><input name="name" required maxlength="80" placeholder="Ej. Bebidas, Hamburguesas, Postres"></div><button class="admin-btn">Agregar categoría</button></form></section>'+
 '<section class="admin-card"><h2>Categorías existentes</h2>'+(categories.map(c=>'<article class="admin-product-row"><div></div><div><strong>'+esc(c.name)+'</strong><small>Orden: '+esc(c.sort_order||0)+'</small></div><div class="admin-row-actions"><button data-delete-category="'+esc(c.id)+'">Desactivar</button></div></article>').join("")||'<div class="admin-empty">No hay categorías registradas.</div>')+'</section>';
 $("#categoryCreateForm").onsubmit=async event=>{event.preventDefault();const form=event.currentTarget;try{await api("/admin/categories",{method:"POST",body:JSON.stringify({name:new FormData(form).get("name")})});await renderCategories();}catch(error){alert(error.message)}};
 content.querySelectorAll("[data-delete-category]").forEach(b=>b.onclick=async()=>{if(!confirm("¿Desactivar esta categoría?"))return;try{await api("/admin/categories/"+b.dataset.deleteCategory,{method:"DELETE"});await renderCategories();}catch(error){alert(error.message)}});
}
async function renderOrders(){
 const r=await api("/admin/orders"),orders=r.orders||[];
 content.innerHTML=pageTitle("Pedidos","Consulta las órdenes y actualiza su estado.")+
 '<section class="admin-card">'+(orders.map(o=>'<article class="admin-product-row"><div><strong>'+esc(o.id)+'</strong><small>'+esc(o.customer?.name||"Cliente")+' · '+money(o.total)+'</small></div><div><small>'+esc(o.delivery?.address||"")+' · '+esc(o.delivery?.district||"")+'<br>Pago: '+esc(o.payment_status||"pendiente")+'</small></div><div class="admin-row-actions"><select data-order-status="'+esc(o.id)+'"><option value="pendiente">Pendiente</option><option value="confirmado">Confirmado</option><option value="preparando">Preparando</option><option value="en_camino">En camino</option><option value="entregado">Entregado</option><option value="cancelado">Cancelado</option></select><button data-save-order="'+esc(o.id)+'">Guardar</button></div></article>').join("")||'<div class="admin-empty">No hay pedidos registrados.</div>')+'</section>';
 orders.forEach(o=>{const select=content.querySelector('[data-order-status="'+o.id+'"]');if(select)select.value=o.status;});
 content.querySelectorAll("[data-save-order]").forEach(b=>b.onclick=async()=>{const id=b.dataset.saveOrder,status=content.querySelector('[data-order-status="'+id+'"]').value;try{await api("/admin/orders/"+id+"/status",{method:"PATCH",body:JSON.stringify({status})});await renderOrders();}catch(error){alert(error.message)}});
}
async function renderReviews(){
 const r=await api("/admin/reviews"),reviews=r.reviews||[];
 content.innerHTML=pageTitle("Reseñas","Modera las calificaciones y comentarios recibidos.")+
 '<section class="admin-card">'+(reviews.map(x=>'<article class="admin-product-row"><div><strong>'+esc(x.rating)+' ★</strong><small>'+esc(x.customer_name||"Cliente")+'</small></div><div><strong>Producto #'+esc(x.product_id)+'</strong><small>'+esc(x.comment)+' · '+esc(x.status)+'</small></div><div class="admin-row-actions"><button data-review="'+x.id+'" data-status="publicada">Publicar</button><button data-review="'+x.id+'" data-status="rechazada">Rechazar</button><button data-delete-review="'+x.id+'">Eliminar</button></div></article>').join("")||'<div class="admin-empty">No hay reseñas.</div>')+'</section>';
 content.querySelectorAll("[data-review]").forEach(b=>b.onclick=async()=>{try{await api("/admin/reviews/"+b.dataset.review,{method:"PATCH",body:JSON.stringify({status:b.dataset.status})});await renderReviews();}catch(error){alert(error.message)}});
 content.querySelectorAll("[data-delete-review]").forEach(b=>b.onclick=async()=>{if(!confirm("¿Eliminar esta reseña?"))return;try{await api("/admin/reviews/"+b.dataset.deleteReview,{method:"DELETE"});await renderReviews();}catch(error){alert(error.message)}});
}
async function renderStorefront(){
 const result=await api("/admin/settings");state.settings=result.settings||{};const s=state.settings;
 content.innerHTML=pageTitle("Diseño de la tienda","Cambia la identidad visual, el título y la fotografía principal de la página pública.")+
 '<form class="admin-card" id="storefrontForm"><h2>Identidad de la tienda</h2><div class="admin-form-grid"><div class="admin-field"><label>Nombre o título de la página</label><input name="name" required maxlength="100" value="'+esc(s.name||"Sabor & Brasa")+'"></div><div class="admin-field"><label>WhatsApp con código de país</label><input name="phone" value="'+esc(s.phone||"")+'" placeholder="18095551234"></div></div><div class="admin-form-grid"><div class="admin-field"><label>Logo · URL de imagen</label><input name="logo" type="text" value="'+esc(s.logo||"")+'" placeholder="https://..."></div><div class="admin-field"><label>Subir logo desde galería</label><input name="logoFile" type="file" accept="image/*"></div></div><h2 style="margin-top:18px">Portada de la página principal</h2><div class="admin-field"><label>Título principal de portada</label><input name="heroTitle" maxlength="180" value="'+esc(s.heroTitle||"El sabor que te reúne.")+'"></div><div class="admin-field"><label>Texto de portada</label><textarea name="heroDescription" maxlength="600">'+esc(s.heroDescription||"Ingredientes frescos, recetas hechas con cariño y una experiencia que siempre invita a volver.")+'</textarea></div><div class="admin-form-grid"><div class="admin-field"><label>Foto de portada · URL</label><input name="heroImage" type="text" value="'+esc(s.heroImage||"")+'" placeholder="https://..."></div><div class="admin-field"><label>Subir foto de portada desde galería</label><input name="heroImageFile" type="file" accept="image/*"></div></div><h2 style="margin-top:18px">Colores de la página</h2><div class="admin-form-grid"><div class="admin-field"><label>Color principal de botones y detalles</label><div class="admin-color-row"><input type="color" name="primaryColor" value="'+esc(/^#[0-9a-f]{6}$/i.test(s.primaryColor||"")?s.primaryColor:"#e85d35")+'"><span class="admin-help">Color de marca</span></div></div><div class="admin-field"><label>Color de fondo principal</label><div class="admin-color-row"><input type="color" name="backgroundColor" value="'+esc(/^#[0-9a-f]{6}$/i.test(s.backgroundColor||"")?s.backgroundColor:"#fffaf3")+'"><span class="admin-help">Fondo de la tienda</span></div></div></div><div class="admin-actions"><button class="admin-btn">Guardar diseño y publicar cambios</button></div><p class="admin-status" id="storefrontStatus" role="status"></p></form>';
 $("#storefrontForm").onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('[type="submit"]'),status=$("#storefrontStatus");button.disabled=true;status.textContent="Guardando cambios…";
  try{
   const d=new FormData(form),logoFile=form.elements.logoFile.files[0],heroFile=form.elements.heroImageFile.files[0];
   const settings={name:String(d.get("name")).trim(),phone:String(d.get("phone")||"").replace(/\D/g,""),logo:logoFile?await imageFileToDataUrl(logoFile):String(d.get("logo")||"").trim(),heroTitle:String(d.get("heroTitle")||"").trim(),heroDescription:String(d.get("heroDescription")||"").trim(),heroImage:heroFile?await imageFileToDataUrl(heroFile):String(d.get("heroImage")||"").trim(),primaryColor:String(d.get("primaryColor")),backgroundColor:String(d.get("backgroundColor"))};
   if(settings.logo&&!isValidImage(settings.logo))throw new Error("El logo debe ser una imagen HTTPS o un archivo de imagen.");
   if(settings.heroImage&&!isValidImage(settings.heroImage))throw new Error("La foto de portada debe ser una imagen HTTPS o un archivo de imagen.");
   await api("/admin/settings",{method:"PATCH",body:JSON.stringify(settings)});
   status.textContent="Diseño guardado. Los cambios se mostrarán en la tienda pública al actualizarla.";
  }catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
 };
}

async function renderEmployees(){
 const r=await api("/admin/employees"),items=r.employees||[];
 content.innerHTML=pageTitle("Empleados y permisos","Crea accesos individuales, asigna puestos y controla las áreas autorizadas.")+
 '<section class="admin-card"><h2>Registrar empleado</h2><form id="employeeForm"><div class="admin-form-grid"><div class="admin-field"><label>Nombre completo</label><input name="fullName" required></div><div class="admin-field"><label>Puesto o cargo</label><input name="jobTitle" required placeholder="Cajero, gerente, cocina…"></div><div class="admin-field"><label>Correo</label><input name="email" type="email"></div><div class="admin-field"><label>Teléfono</label><input name="phone"></div><div class="admin-field"><label>PIN de acceso (mínimo 4 caracteres)</label><input name="pin" required minlength="4" type="password"></div></div><p class="admin-label">Permisos por área</p><div class="admin-form-grid">'+["products","orders","cash","pos","employees","reports"].map((x)=>'<label><input type="checkbox" name="perm_'+x+'" '+(x==="pos"?"checked":"")+'> '+({products:"Productos e inventario",orders:"Pedidos",cash:"Caja y cuadre",pos:"Ventas y facturas",employees:"Empleados",reports:"Reportes"}[x])+'</label>').join("")+'</div><button class="admin-btn">Guardar empleado</button><p class="admin-status" id="employeeStatus"></p></form></section>'+
 '<section class="admin-card"><h2>Personal registrado</h2>'+(items.map(e=>'<article class="admin-product-row"><div><strong>'+esc(e.fullName)+'</strong><small>'+esc(e.jobTitle)+' · '+esc(e.email||"Sin correo")+' · '+(e.active?"Activo":"Inactivo")+'</small></div><div><small>Permisos: '+esc(Object.keys(e.permissions||{}).filter(k=>e.permissions[k]).join(", ")||"Ninguno")+'</small></div><div class="admin-row-actions"><button data-employee-toggle="'+e.id+'" data-active="'+(!e.active)+'">'+(e.active?"Desactivar":"Activar")+'</button></div></article>').join("")||'<div class="admin-empty">Todavía no hay empleados.</div>')+'</section>';
 $("#employeeForm").onsubmit=async ev=>{ev.preventDefault();const f=ev.currentTarget,d=new FormData(f),permissions={};["products","orders","cash","pos","employees","reports"].forEach(k=>permissions[k]=f.elements["perm_"+k].checked);try{await api("/admin/employees",{method:"POST",body:JSON.stringify({fullName:d.get("fullName"),jobTitle:d.get("jobTitle"),email:d.get("email"),phone:d.get("phone"),pin:d.get("pin"),permissions})});await renderEmployees();}catch(e){$("#employeeStatus").textContent=e.message;}};
 content.querySelectorAll("[data-employee-toggle]").forEach(b=>b.onclick=async()=>{try{await api("/admin/employees/"+b.dataset.employeeToggle,{method:"PATCH",body:JSON.stringify({active:b.dataset.active==="true"})});await renderEmployees();}catch(e){alert(e.message)}});
}
async function renderCash(){
 const [r,h]=await Promise.all([api("/admin/cash/current"),api("/admin/cash/history")]),s=r.session;
 content.innerHTML=pageTitle("Caja y cuadre","Apertura, entradas y salidas, efectivo esperado, cierre y diferencias.")+
 (s?'<section class="admin-card"><h2>Caja abierta</h2><p>Fondo inicial: '+money(s.opening_amount)+' · Abierta: '+new Date(s.opened_at).toLocaleString("es-DO")+'</p><form id="cashMoveForm" class="admin-form-grid"><div class="admin-field"><label>Movimiento</label><select name="type"><option value="in">Entrada</option><option value="out">Salida</option></select></div><div class="admin-field"><label>Monto</label><input name="amount" type="number" min="0.01" step="0.01" required></div><div class="admin-field"><label>Motivo</label><input name="reason" required></div><button class="admin-btn">Registrar movimiento</button></form><hr><form id="cashCloseForm"><div class="admin-field"><label>Efectivo contado al cierre</label><input name="countedAmount" type="number" min="0" step="0.01" required></div><div class="admin-field"><label>Notas del cierre</label><textarea name="notes"></textarea></div><button class="admin-btn danger">Cerrar caja y calcular diferencia</button></form></section><section class="admin-card"><h2>Movimientos recientes</h2>'+(r.movements||[]).map(m=>'<p>'+esc(m.type==="in"?"Entrada":"Salida")+' · '+money(m.amount)+' · '+esc(m.reason)+'</p>').join("")+'</section>':
 '<section class="admin-card"><h2>Abrir caja</h2><form id="cashOpenForm"><div class="admin-field"><label>Fondo inicial</label><input name="openingAmount" type="number" min="0" step="0.01" required></div><div class="admin-field"><label>Notas</label><textarea name="notes"></textarea></div><button class="admin-btn">Abrir caja</button></form></section>')+
 '<section class="admin-card"><h2>Historial de aperturas y cierres</h2>'+(h.sessions||[]).map(x=>'<p>'+esc(new Date(x.opened_at).toLocaleString("es-DO"))+' · '+esc(x.status)+' · Inicial '+money(x.opening_amount)+' · Esperado '+money(x.expected_amount)+' · Contado '+money(x.closing_amount)+' · Diferencia '+money(x.difference)+'</p>').join("")+'</section>';
 if($("#cashOpenForm"))$("#cashOpenForm").onsubmit=async ev=>{ev.preventDefault();try{await api("/admin/cash/open",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(ev.currentTarget)))});await renderCash();}catch(e){alert(e.message)}};
 if($("#cashMoveForm"))$("#cashMoveForm").onsubmit=async ev=>{ev.preventDefault();try{await api("/admin/cash/movements",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(ev.currentTarget)))});await renderCash();}catch(e){alert(e.message)}};
 if($("#cashCloseForm"))$("#cashCloseForm").onsubmit=async ev=>{ev.preventDefault();if(!confirm("¿Cerrar la caja actual?"))return;try{const x=await api("/admin/cash/close",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(ev.currentTarget)))});alert("Caja cerrada. Diferencia: "+money(x.session.difference));await renderCash();}catch(e){alert(e.message)}};
}
async function renderPos(){
 const products=await loadProducts(),sales=(await api("/admin/sales")).sales||[];
 content.innerHTML=pageTitle("Caja y facturación","Registra ventas presenciales, calcula cambio y genera facturas imprimibles.")+
 '<section class="admin-card"><h2>Nueva venta</h2><form id="posForm"><div id="posLines"></div><button type="button" class="admin-btn secondary" id="posAdd">Agregar producto</button><div class="admin-form-grid"><div class="admin-field"><label>Descuento</label><input name="discount" type="number" min="0" step="0.01" value="0"></div><div class="admin-field"><label>Impuesto</label><input name="tax" type="number" min="0" step="0.01" value="0"></div><div class="admin-field"><label>Método de pago</label><select name="paymentMethod"><option value="cash">Efectivo</option><option value="card">Tarjeta</option><option value="transfer">Transferencia</option><option value="other">Otro</option></select></div><div class="admin-field"><label>Efectivo recibido</label><input name="cashReceived" type="number" min="0" step="0.01" value="0"></div><div class="admin-field"><label>Cliente</label><input name="customerName" value="Consumidor final"></div><div class="admin-field"><label>Cédula/RNC (opcional)</label><input name="customerDocument"></div></div><button class="admin-btn">Cobrar y generar factura</button></form><p class="admin-status" id="posStatus"></p></section>'+
 '<section class="admin-card"><h2>Historial de ventas y facturas</h2>'+(sales.map(x=>'<article class="admin-product-row"><div><strong>'+esc(x.invoice_number||"Venta "+x.id)+'</strong><small>'+esc(new Date(x.created_at).toLocaleString("es-DO"))+' · '+esc(x.payment_method)+'</small></div><div><strong>'+money(x.total)+'</strong></div><div class="admin-row-actions"><button data-print-invoice="'+x.id+'">Ver / imprimir</button></div></article>').join("")||'<div class="admin-empty">No hay ventas registradas.</div>')+'</section>';
 const host=$("#posLines");
 const addLine=()=>{host.insertAdjacentHTML("beforeend",'<div class="admin-form-grid" style="margin-bottom:10px"><div class="admin-field"><label>Producto</label><select data-pos-product>'+products.filter(p=>p.active!==false).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+money(p.price)+'</option>').join("")+'</select></div><div class="admin-field"><label>Cantidad</label><input data-pos-quantity type="number" min="0.001" step="0.001" value="1"></div></div>');};
 addLine();$("#posAdd").onclick=addLine;
 $("#posForm").onsubmit=async ev=>{ev.preventDefault();const f=ev.currentTarget,items=Array.from(host.querySelectorAll("[data-pos-product]")).map(sel=>({productId:Number(sel.value),quantity:Number(sel.parentElement.parentElement.querySelector("[data-pos-quantity]").value)})),d=new FormData(f),payload={items,discount:Number(d.get("discount")),tax:Number(d.get("tax")),paymentMethod:d.get("paymentMethod"),cashReceived:Number(d.get("cashReceived")),customerName:d.get("customerName"),customerDocument:d.get("customerDocument")};try{const x=await api("/admin/sales",{method:"POST",body:JSON.stringify(payload)});await printInvoice(x.invoice.id);await renderPos();}catch(e){$("#posStatus").textContent=e.message;}};
 content.querySelectorAll("[data-print-invoice]").forEach(b=>b.onclick=()=>printInvoice(Number(b.dataset.printInvoice)));
}
async function printInvoice(id){
 const data=await api("/admin/invoices/"+id),i=data.invoice,rows=data.items||[];
 const w=window.open("","_blank","width=800,height=900");if(!w)throw new Error("Permite las ventanas emergentes para imprimir la factura.");
 w.document.write('<!doctype html><html lang="es"><meta charset="utf-8"><title>'+esc(i.invoice_number)+'</title><style>body{font:14px Arial;margin:35px;color:#222}h1{margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:24px}td,th{padding:10px;border-bottom:1px solid #ddd;text-align:left}.total{text-align:right;font-size:20px;font-weight:bold;margin-top:25px}@media print{button{display:none}}</style><h1>Factura '+esc(i.invoice_number)+'</h1><p>'+esc(i.customer_name||"Consumidor final")+' · '+esc(new Date(i.created_at).toLocaleString("es-DO"))+'</p><table><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Total</th></tr>'+rows.map(x=>'<tr><td>'+esc(x.product_name)+'</td><td>'+esc(x.quantity)+'</td><td>'+money(x.unit_price)+'</td><td>'+money(x.line_total)+'</td></tr>').join("")+'</table><p>Subtotal: '+money(i.subtotal)+'<br>Descuento: '+money(i.discount)+'<br>Impuestos: '+money(i.tax)+'</p><div class="total">TOTAL: '+money(i.total)+'</div><p>Pago: '+esc(i.payment_method)+' · Recibido: '+money(i.cash_received)+' · Cambio: '+money(i.change_due)+'</p><button onclick="window.print()">Imprimir factura</button></html>');w.document.close();w.focus();w.print();
}

content.addEventListener("click",event=>{
 const retry=event.target.closest("[data-view-retry]");if(retry)view(retry.dataset.viewRetry);
});
if(token)dashboard();else login();
})();