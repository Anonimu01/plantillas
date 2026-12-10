(() => {
  const $ = (s) => document.querySelector(s);
  const section = $("#deliveryCheckout");
  const form = $("#deliveryForm");
  if (!section || !form) return;
  let map, marker, selectedPoint = null;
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
  let gpsWatchId = null;
  const initMap = () => {
    if (map || !window.L) return;
    map=L.map("deliveryMap",{zoomControl:true,preferCanvas:true}).setView([18.5,-69.98],13);
    const streets=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19,attribution:"© OpenStreetMap contributors"
    });
    const detailed=L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",{
      maxZoom:20,attribution:"© OpenStreetMap © CARTO"
    });
    const satellite=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{
      maxZoom:19,attribution:"Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics"
    });
    detailed.addTo(map);
    L.control.layers({"Mapa detallado":detailed,"Calles":streets,"Satélite":satellite},null,{collapsed:false,position:"topright"}).addTo(map);
    L.control.scale({metric:true,imperial:false}).addTo(map);
    map.on("click",e=>setPoint(e.latlng.lat,e.latlng.lng,18,"Punto elegido manualmente. Comprueba que el marcador esté exactamente en la entrada."));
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
    if(!navigator.geolocation){status("Este navegador no permite detectar la ubicación.");return;}
    status("Solicitando permiso de ubicación al dispositivo…");
    navigator.geolocation.getCurrentPosition(pos=>{
      setPoint(pos.coords.latitude,pos.coords.longitude,19,"Ubicación detectada. Precisión estimada: ±"+Math.round(pos.coords.accuracy)+" m. Puedes cambiar a satélite y ajustar el marcador.");
      geocodeReverse(pos.coords.latitude,pos.coords.longitude);
    },err=>status(err.code===1?"No diste permiso. Escribe la dirección y selecciona el punto manualmente.":"No se pudo obtener la ubicación. Selecciona el punto manualmente."),{enableHighAccuracy:true,timeout:20000,maximumAge:0});
  });
  $("#liveLocation")?.addEventListener("click",()=>{
    if(!navigator.geolocation){status("Este navegador no permite detectar la ubicación.");return;}
    if(gpsWatchId!==null){
      navigator.geolocation.clearWatch(gpsWatchId);gpsWatchId=null;
      $("#liveLocation").textContent="◎ Seguir mi ubicación en vivo";
      status("Seguimiento GPS detenido. El marcador queda donde lo dejaste.");return;
    }
    status("Activando seguimiento GPS en tiempo real. Mantén el permiso de ubicación habilitado.");
    gpsWatchId=navigator.geolocation.watchPosition(pos=>{
      setPoint(pos.coords.latitude,pos.coords.longitude,Math.max(map?.getZoom()||17,18),"Ubicación actualizada en vivo · precisión estimada ±"+Math.round(pos.coords.accuracy)+" m.");
    },err=>{
      status(err.code===1?"Permiso GPS denegado. Puedes elegir el punto manualmente.":"Se perdió la señal GPS. Puedes seguir usando el mapa manualmente.");
      if(gpsWatchId!==null){navigator.geolocation.clearWatch(gpsWatchId);gpsWatchId=null;}
      $("#liveLocation").textContent="◎ Seguir mi ubicación en vivo";
    },{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
    $("#liveLocation").textContent="Detener seguimiento GPS";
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
    return {customer:{name:data.name,email:data.email,phone:data.phone},delivery:{address:data.address,city:data.city,district:data.district,reference:data.reference,latitude:selectedPoint.lat,longitude:selectedPoint.lon},items:cartItems.map(x=>({productId:x.id,name:x.name,variant:x.variant||"Normal",quantity:x.qty,unitPrice:Number(x.price),imageUrl:(typeof x.image==="string"&&/^https?:\/\//i.test(x.image))?x.image:null})),currency:"DOP",total,lines};
  }
  /* Pago en efectivo: después de validar la dirección, prepara el pedido en WhatsApp. */
  $("#whatsappCheckout")?.addEventListener("click",async()=>{
    const order=await getOrder(); if(!order)return;
    const d=order.delivery,c=order.customer;
    const message="PEDIDO CON PAGO EN EFECTIVO AL RECIBIR\nCliente: "+c.name+"\nCorreo: "+c.email+"\nTeléfono: "+c.phone+"\nDirección: "+d.address+", "+d.district+", "+d.city+"\nReferencia: "+(d.reference||"N/A")+"\nMapa: https://www.google.com/maps?q="+d.latitude+","+d.longitude+"\n\n"+order.lines+"\nTOTAL: RD$"+order.total.toLocaleString("es-DO");
    window.open("https://wa.me/"+String((JSON.parse(localStorage.getItem("sabor_settings")||"{}").phone)||"18090000000").replace(/\D/g,"")+"?text="+encodeURIComponent(message),"_blank","noopener");
  });
  /* Pago con tarjeta: después de validar la dirección, solicita el checkout seguro de Dodo Payments. */
  $("#dodoCheckout")?.addEventListener("click",async()=>{
    const order=await getOrder(); if(!order)return;
    try{
      const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer:order.customer,delivery:order.delivery,items:order.items,currency:order.currency,total:order.total})});
      const result=await response.json();
      if(!response.ok||!result.checkoutUrl) throw new Error(result.message||"La pasarela aún no está configurada en el servidor.");
      window.location.assign(result.checkoutUrl);
    }catch(error){alert(error.message+" El botón está preparado, pero se necesita configurar el backend y las credenciales de Dodo Payments antes de cobrar.");}
  });
})();