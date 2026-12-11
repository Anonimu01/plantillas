(() => {
  const $ = (s) => document.querySelector(s);
  const section = $("#deliveryCheckout");
  const form = $("#deliveryForm");
  if (!section || !form) return;
  let map, marker, accuracyCircle, selectedPoint = null, gpsWatchId = null, firstLiveFix = true;
  const status = (message) => { const el=$("#mapStatus"); if(el) el.textContent=message; };
  const setPoint = (lat, lon, zoom=17, label="Punto seleccionado en el mapa.") => {
    selectedPoint = {lat:Number(lat), lon:Number(lon)};
    form.elements.latitude.value = selectedPoint.lat.toFixed(7);
    form.elements.longitude.value = selectedPoint.lon.toFixed(7);
    if (!map) return;
    map.setView([lat,lon],zoom);
    if (marker) marker.setLatLng([lat,lon]);
    else marker = L.marker([lat,lon],{draggable:true}).addTo(map);
    marker.off("dragend").on("dragend", e => {
      const p=e.target.getLatLng(); setPoint(p.lat,p.lng,map.getZoom(),"Marcador ajustado. Confirma la dirección escrita.");
    });
    status(label);
  };
  const initMap = () => {
    if (map) return;
    if (!window.L) { status("No se pudo cargar Leaflet. Comprueba la conexión a Internet y recarga la página."); return; }
    map=L.map("deliveryMap",{zoomControl:true}).setView([18.5,-69.98],11);
    const streetMap=L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",{
      maxZoom:20,
      attribution:"© OpenStreetMap contributors © CARTO"
    });
    const satelliteMap=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{
      maxZoom:19,
      attribution:"Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
    });
    streetMap.addTo(map);
    L.control.layers({"Mapa":streetMap,"Satélite":satelliteMap},null,{collapsed:false,position:"topright"}).addTo(map);
    map.on("baselayerchange",event=>{
      status(event.name==="Satélite"?"Vista satelital activada. Acerca el mapa y selecciona o ajusta el punto de entrega.":"Vista de mapa activada. Acerca el mapa y selecciona o ajusta el punto de entrega.");
    });
    map.on("click",e=>setPoint(e.latlng.lat,e.latlng.lng,17,"Punto elegido manualmente. Escribe y confirma la dirección completa."));
    setTimeout(()=>map.invalidateSize(),150);
  };
  const geocode = async (query) => {
    const url="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=do&q="+encodeURIComponent(query);
    const response=await fetch(url,{headers:{Accept:"application/json"}});
    if(!response.ok) throw new Error("No se pudo buscar la dirección.");
    const results=await response.json();
    if(!results.length) throw new Error("No encontramos esa dirección. Ajusta el mapa manualmente.");
    const hit=results[0]; setPoint(hit.lat,hit.lon,17,"Resultado del mapa: "+hit.display_name+". Verifica que sea el lugar correcto.");
  };
  $("#checkoutButton")?.addEventListener("click",()=>{
    if(!(window.getCart?.()||[]).length){alert("Agrega productos antes de continuar.");return;}
    section.hidden=false; initMap(); setTimeout(()=>map?.invalidateSize(),200);
    section.scrollIntoView({behavior:"smooth",block:"nearest"});
  });
  $("#detectLocation")?.addEventListener("click",()=>{
    const button=$("#detectLocation");
    if(gpsWatchId!==null){
      navigator.geolocation.clearWatch(gpsWatchId); gpsWatchId=null; firstLiveFix=true;
      button.textContent="◎ Activar ubicación en tiempo real";
      status("Seguimiento GPS detenido. Puedes mover el marcador manualmente.");
      return;
    }
    if(!navigator.geolocation){status("Este navegador no permite detectar la ubicación.");return;}
    if(!window.isSecureContext){status("La ubicación GPS requiere abrir la página mediante HTTPS.");return;}
    firstLiveFix=true; button.textContent="Detener ubicación en tiempo real";
    status("Solicitando permiso GPS. Permite el acceso a la ubicación del dispositivo…");
    gpsWatchId=navigator.geolocation.watchPosition(pos=>{
      const {latitude,longitude,accuracy}=pos.coords;
      selectedPoint={lat:Number(latitude),lon:Number(longitude)};
      form.elements.latitude.value=selectedPoint.lat.toFixed(7);
      form.elements.longitude.value=selectedPoint.lon.toFixed(7);
      if(firstLiveFix){setPoint(latitude,longitude,18,"Ubicación GPS en tiempo real activada.");firstLiveFix=false;}
      else{
        if(marker) marker.setLatLng([latitude,longitude]);
        else marker=L.marker([latitude,longitude],{draggable:true}).addTo(map);
        marker.off("dragend").on("dragend",e=>{const p=e.target.getLatLng();selectedPoint={lat:p.lat,lon:p.lng};form.elements.latitude.value=p.lat.toFixed(7);form.elements.longitude.value=p.lng.toFixed(7);status("Punto de entrega ajustado manualmente.");});
      }
      if(map && window.L.circle){
        if(accuracyCircle) accuracyCircle.setLatLng([latitude,longitude]).setRadius(accuracy);
        else accuracyCircle=L.circle([latitude,longitude],{radius:accuracy,color:"#2563eb",fillOpacity:0.08,weight:1}).addTo(map);
      }
      status("GPS activo: ubicación actualizada. Precisión aproximada ±"+Math.round(accuracy)+" m. Puedes acercar, alejar y mover el mapa.");
      if(firstLiveFix===false && !window.__saborReverseDone){window.__saborReverseDone=true;geocodeReverse(latitude,longitude);}
    },err=>{
      navigator.geolocation.clearWatch(gpsWatchId);gpsWatchId=null;button.textContent="◎ Activar ubicación en tiempo real";
      const msg=err.code===1?"No diste permiso de ubicación. Puedes seleccionar el punto manualmente.":err.code===2?"No se pudo determinar la ubicación. Comprueba el GPS del dispositivo.":"Se agotó el tiempo para obtener GPS. Inténtalo de nuevo.";
      status(msg);
    },{enableHighAccuracy:true,timeout:20000,maximumAge:2000});
  });
  async function geocodeReverse(lat,lon){
    try{
      const r=await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat="+lat+"&lon="+lon+"&zoom=18");
      if(!r.ok)return; const d=await r.json(),a=d.address||{};
      const street=[a.road,a.house_number].filter(Boolean).join(" ");
      if(street && !form.elements.address.value) form.elements.address.value=street;
      if(!form.elements.city.value) form.elements.city.value=a.city||a.town||a.village||a.municipality||"";
      if(!form.elements.district.value) form.elements.district.value=a.suburb||a.neighbourhood||a.city_district||"";
      status("Dirección aproximada obtenida del mapa. Comprueba calle, número y sector; la ubicación GPS puede tener margen de error.");
    }catch(_){status("Punto GPS marcado. Completa la dirección manualmente y comprueba el mapa.");}
  }
  $("#searchAddress")?.addEventListener("click",async()=>{
    const address=[form.elements.address.value,form.elements.district.value,form.elements.city.value,"República Dominicana"].filter(Boolean).join(", ");
    if(address.length<12){status("Escribe calle, número, sector y ciudad antes de buscar.");return;}
    try{status("Buscando la dirección…");await geocode(address);}catch(e){status(e.message);}
  });
  async function getOrder(){
    if(!form.reportValidity()) return null;
    if(!selectedPoint) {status("Selecciona el punto de entrega en el mapa.");return null;}
    const data=Object.fromEntries(new FormData(form));
    const cartItems=window.getCart?.()||[];
    const lines=cartItems.map(x=>{const image=typeof x.image==="string"&&/^https?:\/\//i.test(x.image)?x.image:"Imagen no disponible como enlace público";return x.qty+" x "+x.name+" ("+(x.variant||"Normal")+") — RD$"+(Number(x.price)*x.qty).toLocaleString("es-DO")+"\nFoto: "+image;}).join("\n\n");
    const total=cartItems.reduce((sum,x)=>sum+Number(x.price)*x.qty,0);
    return {id:"SB-"+Date.now().toString(36).toUpperCase(),confirmationToken:(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now()),createdAt:new Date().toISOString(),status:"pendiente",customer:{name:data.name,email:data.email,phone:data.phone},delivery:{address:data.address,city:data.city,district:data.district,reference:data.reference,latitude:selectedPoint.lat,longitude:selectedPoint.lon},items:cartItems.map(x=>({productId:x.id,name:x.name,variant:x.variant||"Normal",quantity:x.qty,unitPrice:Number(x.price),imageUrl:(typeof x.image==="string"&&/^https?:\/\//i.test(x.image))?x.image:null})),currency:"DOP",total,lines};
  }
  async function createServerOrder(order){
    const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      customer:order.customer,delivery:order.delivery,currency:"DOP",
      items:order.items.map(item=>({productId:item.productId,variantName:item.variant,quantity:item.quantity,imageUrl:item.imageUrl}))
    })});
    const result=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(result.message||"No se pudo registrar el pedido en el servidor.");
    return result;
  }
  function persistOrder(order){const all=(()=>{try{return JSON.parse(localStorage.getItem("sabor_orders")||"[]")}catch{return []}})();all.unshift(order);localStorage.setItem("sabor_orders",JSON.stringify(all));return order;}
  function confirmationLink(order){const url=new URL("confirmar-pedido.html",window.location.href);url.searchParams.set("pedido",order.id);url.searchParams.set("token",order.confirmationToken);return url.href;}
  /* Pago en efectivo: después de validar la dirección, prepara el pedido en WhatsApp. */
  $("#whatsappCheckout")?.addEventListener("click",async()=>{
    const order=await getOrder(); if(!order)return;
    let saved;
    try { status("Registrando el pedido de forma segura…"); saved=await createServerOrder(order); }
    catch(error) { alert(error.message+" No se envió el pedido. Comprueba que el backend y la base de datos estén conectados."); return; }
    Object.assign(order,saved.order,{confirmationToken:saved.confirmationToken});
    persistOrder(order);
    const d=order.delivery,c=order.customer;
    const message="PEDIDO CON PAGO EN EFECTIVO AL RECIBIR\nPedido: "+order.id+"\nEnlace para confirmar recepción después de recibirlo: "+confirmationLink(order)+"\nCliente: "+c.name+"\nCorreo: "+c.email+"\nTeléfono: "+c.phone+"\nDirección: "+d.address+", "+d.district+", "+d.city+"\nReferencia: "+(d.reference||"N/A")+"\nMapa: https://www.google.com/maps?q="+d.latitude+","+d.longitude+"\n\n"+order.lines+"\nTOTAL: RD$"+order.total.toLocaleString("es-DO");
    const whatsappUrl="https://wa.me/"+String((JSON.parse(localStorage.getItem("sabor_settings")||"{}").phone)||"18090000000").replace(/\D/g,"")+"?text="+encodeURIComponent(message);
    const whatsappWindow=window.open(whatsappUrl,"_blank");
    if(!whatsappWindow){
      alert("No se pudo abrir WhatsApp. Permite las ventanas emergentes e inténtalo de nuevo. Tu carrito sigue intacto.");
      return;
    }
    whatsappWindow.opener=null;
    window.clearCart?.();
    status("Pedido preparado para WhatsApp. El carrito se vació automáticamente.");
  });
  /* Pago con tarjeta: después de validar la dirección, solicita el checkout seguro de Dodo Payments. */
  $("#dodoCheckout")?.addEventListener("click",async()=>{
    const order=await getOrder(); if(!order)return;
    const button=$("#dodoCheckout");button.disabled=true;button.textContent="Preparando pago…";
    try{
      status("Registrando el pedido y preparando el pago seguro…");
      const saved=await createServerOrder(order);
      Object.assign(order,saved.order,{confirmationToken:saved.confirmationToken});
      persistOrder(order);
      const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:order.id})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.checkoutUrl) throw new Error(result.message||"Dodo no pudo crear la sesión de pago.");
      status("Sesión de pago creada. Redirigiendo a Dodo Payments…");
      window.location.assign(result.checkoutUrl);
    }catch(error){alert(error.message+" El pedido no se ha cobrado. Si quedó registrado, seguirá pendiente en el panel.");button.disabled=false;button.textContent="Pago con tarjeta";}
  });
})();