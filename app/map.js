import {icon} from './icons.js'
import {days,resolvePlace,linesFor,stopsFor} from './trip.js'

const GSI='https://cyberjapandata.gsi.go.jp/xyz/'
const liveURL=(id,ext)=>GSI+id+'/{z}/{x}/{y}.'+ext
const latlng=([lon,lat])=>[lat,lon]
const corners=([w,s,e,n])=>[[w,n],[e,n],[e,s],[w,s]]
const inside=(p,[w,s,e,n])=>p[0]>=w&&p[0]<=e&&p[1]>=s&&p[1]<=n
const color=k=>k==='rail'?'#02776e':k==='bus'?'#b35b35':'#655d86'
const absolute=path=>new URL(path,document.baseURI).href
const data=async(path,type)=>{const r=await fetch(path);if(!r.ok)throw Error(path+' '+r.status);return type==='bytes'?r.arrayBuffer():r.json()}
let terrain
function loadTerrain(){
 if(!terrain)terrain=Promise.all([data('assets/maps/terrain.json'),data('assets/maps/terrain.bin','bytes')]).catch(e=>{terrain=null;throw e})
 return terrain
}
const escape=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export class TripMap {
 constructor(areas,tracks,onSelect,notify){
  this.areas=areas;this.tracks=tracks;this.onSelect=onSelect;this.notify=notify
  this.root=document.getElementById('map-region');this.host=document.getElementById('map-flat')
  this.map=L.map(this.host,{zoomControl:false,attributionControl:false,zoomSnap:.25,maxZoom:19,minZoom:5,preferCanvas:true}).setView([35.75,140.05],10)
  this.base=L.layerGroup().addTo(this.map);this.routes=L.layerGroup().addTo(this.map);this.markers=L.layerGroup().addTo(this.map)
  this.map.on('zoomend moveend',()=>this.updateAtlas())
  this.map.on('zoomend',()=>this.paintPins())
  this.terrainMarkers=[];this.kind='street';this.generation=0;this.day=0;this.hotels={};this.points=[];this.lines=[]
  this.root.dataset.renderer='2d'
  this.resize=new ResizeObserver(()=>{this.map.invalidateSize({pan:false});this.gl?.resize()});this.resize.observe(this.root)
  this.baseLayers()
 }
 baseLayers(){
  this.base.clearLayers();const satellite=this.kind==='satellite';this.atlas=[]
  this.root.dataset.liveTiles='0';this.root.dataset.imagery=satellite?'satellite':'street'
  for(const [key,area] of Object.entries(this.areas)){
   if(satellite&&key!=='region')continue
   const [w,s,e,n]=area.bbox,url=satellite?'assets/maps/satellite.webp':area.file
   const img=L.imageOverlay(url,[[s,w],[n,e]],{interactive:false,zIndex:key==='region'?1:3,alt:''}).addTo(this.base)
   this.atlas.push({key,img,area})
  }
  if(navigator.onLine){
   const tile=L.tileLayer(satellite?liveURL('seamlessphoto','jpg'):liveURL('pale','png'),{maxNativeZoom:18,maxZoom:19,keepBuffer:1,updateWhenIdle:true,zIndex:2,crossOrigin:'anonymous'})
   if(satellite)tile.getTileUrl=c=>L.Util.template(c.z<=8?liveURL('lndst','png'):liveURL('seamlessphoto','jpg'),c)
   tile.on('tileload',()=>{if(this.tile===tile)this.root.dataset.liveTiles=String(Number(this.root.dataset.liveTiles)+1)})
   tile.on('tileerror',()=>{if(this.tile===tile&&!Number(this.root.dataset.liveTiles))this.root.dataset.liveUnavailable='true'})
   this.tile=tile;tile.addTo(this.base)
  }else this.tile=null
  this.updateAtlas()
 }
 updateAtlas(){
  if(!this.atlas)return
  const zoom=this.map.getZoom()
  for(const {key,img} of this.atlas){
   if(key==='region'){img.setZIndex(this.kind==='street'&&zoom<10?4:1);continue}
   img.setOpacity(zoom>=12?1:0);img.setZIndex(zoom>16&&navigator.onLine?1:4)
  }
 }
 setScene(day,active,hotels,focus='day',all=false){
  this.day=day;this.active=active;this.hotels=hotels
  const current=all?days:[days[day]],ids=[...new Set(current.flatMap(d=>stopsFor(d,hotels)))]
  this.points=ids.map(id=>({id,...resolvePlace(id,hotels)})).filter(p=>p.coord)
  this.lines=current.flatMap(d=>linesFor(d,this.tracks,hotels))
  this.routes.clearLayers();this.markers.clearLayers()
  for(const l of this.lines){
   const coords=l.points.map(latlng);L.polyline(coords,{color:'#fffdf4',weight:l.kind==='rail'?7:5,opacity:.84,interactive:false}).addTo(this.routes)
   L.polyline(coords,{color:color(l.kind),weight:l.kind==='rail'?4:3,dashArray:l.kind==='rail'?null:'4 7',interactive:false}).addTo(this.routes)
  }
  const selected=this.points.find(p=>p.id===active)
  if(focus==='place'&&selected)this.map.setView(latlng(selected.coord),this.kind==='satellite'?15:14.5,{animate:false})
  else if(focus==='day'&&this.points.length){
   const pts=this.points.map(p=>latlng(p.coord))
   if(pts.length===1)this.map.setView(pts[0],14,{animate:false})
   else this.map.fitBounds(pts,{paddingTopLeft:[32,64],paddingBottomRight:[82,43],maxZoom:15,animate:false})
  }
  this.paintPins()
  if(this.gl){this.renderGLRoute();if(focus!=='keep')this.copyCameraToGL()}
 }
 grouped(project){
  const clusters=[]
  for(const p of this.points){
   const xy=project(p.coord)
   const overlap=clusters.find(c=>Math.abs(c.xy.x-xy.x)<55&&Math.abs(c.xy.y-xy.y)<35)
   if(overlap)overlap.members.push(p)
   else clusters.push({xy,members:[p]})
  }
  return clusters.map(({members})=>{
   if(members.length===1)return members[0]
   const anchor=members.find(m=>m.id===this.active)||members[0]
   const area=members.some(m=>m.area==='UENO')?'上野周邊':anchor.name
   return {...anchor,name:area+' · '+members.length,ids:members.map(m=>m.id)}
  })
 }
 paintPins(){
  if(!this.points||!this.markers)return
  this.markers.clearLayers()
  for(const p of this.grouped(coord=>this.map.latLngToContainerPoint(latlng(coord)))){
   const pin=L.marker(latlng(p.coord),{icon:L.divIcon({html:this.markup(p),className:'geo-marker',iconSize:[32,34],iconAnchor:[16,32]}),title:p.name,alt:p.name,zIndexOffset:p.id===this.active?1300:0})
   pin.on('click',()=>this.onSelect(p.ids||p.id)).addTo(this.markers)
   pin.getElement().setAttribute('aria-label','地標 '+p.name)
  }
 }
 markup(p){return '<span class="marker-body '+(p.id===this.active?'selected':'')+'">'+icon(p.icon,17)+'</span><span class="marker-label">'+escape(p.name)+'</span>'}
 fit(all=false){this.setScene(this.day,this.active,this.hotels,'day',all)}
 setLayer(kind){this.kind=kind;this.baseLayers();if(this.gl)this.gl.setStyle(this.style())}
 network(){this.baseLayers();if(this.gl)this.gl.setStyle(this.style())}
 zoom(step){if(this.gl)this.gl.easeTo({zoom:this.gl.getZoom()+step,duration:240});else this.map.setZoom(this.map.getZoom()+step)}
 position(){
  if(!navigator.geolocation){this.notify('瀏覽器無法定位。可點選行程地標。');return}
  navigator.geolocation.getCurrentPosition(({coords})=>{
   const pt=[coords.longitude,coords.latitude]
   if(!inside(pt,[137.9,35.18,141.13,37.38])){this.notify('目前定位在本次行程範圍外。抵達後可再定位。');return}
   this.location=pt;this.locMarker?.remove();this.locMarker=L.circleMarker(latlng(pt),{radius:8,color:'white',weight:3,fillColor:'#276ab0',fillOpacity:1}).addTo(this.map)
   this.map.setView(latlng(pt),15);if(this.gl){this.renderGLRoute();this.copyCameraToGL()}this.notify('已標出目前位置。室內請比對樓層圖與指標。')
  },()=>this.notify('無法定位。可在瀏覽器允許位置，或直接選行程地標。'),{enableHighAccuracy:true,timeout:9000,maximumAge:20000})
 }
 style(){
  const src={},layers=[{id:'land',type:'background',paint:{'background-color':'#e5e8da'}}],sat=this.kind==='satellite'
  const put=(id,s,props={})=>{src[id]=s;layers.push({id,type:'raster',source:id,...props,paint:{'raster-fade-duration':0}})}
  const region=this.areas.region;put('overview',{type:'image',url:absolute(sat?'assets/maps/satellite.webp':region.file),coordinates:corners(region.bbox)})
  if(navigator.onLine){
   if(sat)put('orbit',{type:'raster',tiles:[liveURL('lndst','png')],tileSize:256,maxzoom:8},{maxzoom:9})
   put('live',{type:'raster',tiles:[sat?liveURL('seamlessphoto','jpg'):liveURL('pale','png')],tileSize:256,maxzoom:18},sat?{minzoom:9}:{minzoom:9.5})
  }
  if(!sat)for(const [key,a] of Object.entries(this.areas))if(key!=='region')put(key,{type:'image',url:absolute(a.file),coordinates:corners(a.bbox)},{minzoom:11.5,...(navigator.onLine?{maxzoom:16}:{})})
  src.dem={type:'raster-dem',tiles:['tripdem://area/{z}/{x}/{y}'],tileSize:256,minzoom:7,maxzoom:9,bounds:[138.5,35.49,140.62,37.13],encoding:'terrarium'}
  src.journey={type:'geojson',data:this.features()}
  layers.push({id:'route-halo',type:'line',source:'journey',paint:{'line-color':'#fffdf4','line-width':7}},
   {id:'track',type:'line',source:'journey',filter:['==',['get','kind'],'rail'],paint:{'line-color':color('rail'),'line-width':4}},
   {id:'transfer',type:'line',source:'journey',filter:['!=',['get','kind'],'rail'],paint:{'line-color':['match',['get','kind'],'bus',color('bus'),color('walk')],'line-width':3,'line-dasharray':[2,2]}})
  return {version:8,sources:src,layers,terrain:{source:'dem',exaggeration:1.25}}
 }
 features(){return {type:'FeatureCollection',features:this.lines.map(l=>({type:'Feature',properties:{kind:l.kind},geometry:{type:'LineString',coordinates:l.points}}))}}
 renderGLRoute(){
  if(!this.gl)return
  this.gl.getSource('journey')?.setData(this.features())
  this.terrainMarkers.forEach(m=>m.remove());this.terrainMarkers=[]
  for(const p of this.grouped(coord=>this.gl.project(coord))){
   const el=document.createElement('button');el.className='geo-marker gl-marker';el.innerHTML=this.markup(p);el.setAttribute('aria-label','地標 '+p.name);el.onclick=()=>this.onSelect(p.ids||p.id)
   this.terrainMarkers.push(new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(p.coord).addTo(this.gl))
  }
  if(this.location){const el=document.createElement('span');el.className='position-dot';el.title='目前位置';this.terrainMarkers.push(new maplibregl.Marker({element:el}).setLngLat(this.location).addTo(this.gl))}
 }
 copyCameraToGL(){const c=this.map.getCenter();this.gl?.jumpTo({center:[c.lng,c.lat],zoom:this.map.getZoom()-1})}
 async tilt(){
  if(this.gl){this.flat();return}
  if(this.loading)return
  this.loading=true;this.root.dataset.terrain='loading'
  try{
   await loadTerrain()
   if(!window.maplibregl)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=absolute('vendor/maplibre-5.15.0.js');s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('renderer'))};document.head.append(s)})
   if(!TripMap.protocol){maplibregl.addProtocol('tripdem',async({url})=>{const [idx,bytes]=await loadTerrain();const key=url.replace('tripdem://area/','').split('?')[0];const [pos,size]=idx[key]||idx.flat;return {data:bytes.slice(pos,pos+size)}});TripMap.protocol=true}
   const c=this.map.getCenter(),container=document.getElementById('map-relief');container.hidden=false
   const gl=new maplibregl.Map({container,style:this.style(),center:[c.lng,c.lat],zoom:this.map.getZoom()-1,pitch:58,bearing:-14,attributionControl:false,canvasContextAttributes:{antialias:false},maxPitch:70,minZoom:5,maxZoom:18,renderWorldCopies:false})
   this.gl=gl;this.host.style.visibility='hidden';this.root.dataset.renderer='3d'
   gl.on('style.load',()=>this.renderGLRoute());gl.on('moveend',()=>this.renderGLRoute())
   gl.on('load',()=>{this.root.dataset.terrain='ready'})
   gl.getCanvas().addEventListener('webglcontextlost',()=>{this.flat();this.notify('3D 顯示中斷，已回到平面地圖。')},{once:true})
   this.notify('已開啟實際高程地形。雙指旋轉，或用地圖按鈕縮放。')
  }catch{this.flat();this.notify('此瀏覽器目前無法開啟 WebGL 地形，仍可使用 2D 地圖。')}
  finally{this.loading=false;this.root.dispatchEvent(new Event('viewchange'))}
 }
 flat(){if(this.gl){const c=this.gl.getCenter(),z=this.gl.getZoom();this.terrainMarkers.forEach(m=>m.remove());this.terrainMarkers=[];const g=this.gl;this.gl=null;g.remove();this.map.setView([c.lat,c.lng],z+1,{animate:false})}
  document.getElementById('map-relief').hidden=true;this.host.style.visibility='';this.root.dataset.renderer='2d';this.root.dataset.terrain='off';this.root.dispatchEvent(new Event('viewchange'))}
}
