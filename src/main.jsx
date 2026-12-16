import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, Check, CircleHelp, Compass, Eye, MapPin, Plus, RotateCcw, Sparkles, Ticket, X } from 'lucide-react';
import * as THREE from 'three';
import './style.css';

const planLevels=[{tier:'LOWER',price:650,first:101,count:50,rx:315,ry:245,innerRx:290,innerRy:220,shape:'stadium',fill:'#79c2d2'},{tier:'MIDDLE',price:520,first:201,count:34,rx:365,ry:295,innerRx:340,innerRy:270,shape:'stadium',fill:'#e6c34f'},{tier:'UPPER',price:390,first:500,count:48,rx:415,ry:315,innerRx:390,innerRy:295,shape:'stadium',fill:'#e77c3c'}];
const ellipsePoint=(rx,ry,angle,exponent=2)=>{const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),power=2/exponent;return{x:500+rx*Math.sign(c)*Math.abs(c)**power,y:325+ry*Math.sign(s)*Math.abs(s)**power}};
const sections=planLevels.flatMap(level=>Array.from({length:level.count},(_,index)=>{const step=360/level.count,start=-90+step*index,angle=start+step/2,normalized=(angle+360)%360,exponent=level.shape==='stadium'?4:2,out=ellipsePoint(level.rx,level.ry,angle,exponent),inside=ellipsePoint(level.innerRx,level.innerRy,angle,exponent),x=(out.x+inside.x)/2,y=(out.y+inside.y)/2,side=normalized>=45&&normalized<135?'SOUTH':normalized>=135&&normalized<225?'WEST':normalized>=225&&normalized<315?'NORTH':'EAST',octant=(Math.round(normalized/45)+8)%8,zone=['EAST','SOUTH-EAST CORNER','SOUTH','SOUTH-WEST CORNER','WEST','NORTH-WEST CORNER','NORTH','NORTH-EAST CORNER'][octant],corner=zone.includes('CORNER')?zone:null;return{id:`${level.tier.toLowerCase()}-${level.first+index}`,n:String(level.first+index),side,zone,corner,tier:level.tier,price:level.price,angle,start,end:start+step,x,y,rx:level.rx,ry:level.ry,innerRx:level.innerRx,innerRy:level.innerRy,shape:level.shape,fill:level.fill}}));
const rows=['A','B','C','D'];
const tierLabel=tier=>tier==='LOWER'?'100 LEVEL':tier==='MIDDLE'?'200 LEVEL':'500 LEVEL';
const DEFAULT_MAP_ZOOM=1;
const bowlRingPath=(rx,ry,exponent=4)=>Array.from({length:97},(_,index)=>{const point=ellipsePoint(rx,ry,index*360/96,exponent);return`${index?'L':'M'} ${point.x} ${point.y}`}).join(' ')+' Z';
const sectionPath=section=>{const exponent=section.shape==='stadium'?4:2,outer=Array.from({length:9},(_,index)=>ellipsePoint(section.rx,section.ry,section.start+(section.end-section.start)*index/8,exponent)),inner=Array.from({length:9},(_,index)=>ellipsePoint(section.innerRx,section.innerRy,section.end-(section.end-section.start)*index/8,exponent));return[...outer,...inner].map((point,index)=>`${index?'L':'M'} ${point.x} ${point.y}`).join(' ')+' Z'};

function SectionPlanMap({stage,section,tierFilter,onChoose}){
 return <svg className="section-plan-map" viewBox="0 0 1000 520" preserveAspectRatio="none" role="group" aria-label="Top-down soccer seating plan based on the supplied FNB Stadium reference">
  <defs><radialGradient id="mapBowl"><stop stopColor="#101b17"/><stop offset=".75" stopColor="#18251e"/><stop offset="1" stopColor="#080c0a"/></radialGradient><linearGradient id="pitchGrass" x2="1"><stop stopColor="#477c42"/><stop offset=".5" stopColor="#6a9b54"/><stop offset="1" stopColor="#477c42"/></linearGradient></defs>
  <g transform="scale(1 .8)">
  <path d={bowlRingPath(440,325)} fill="url(#mapBowl)" stroke="#b4a17a" strokeOpacity=".55" strokeWidth="5"/>
  {planLevels.map(level=><path key={'ring-'+level.tier} d={bowlRingPath((level.rx+level.innerRx)/2,(level.ry+level.innerRy)/2)} fill="none" stroke={level.fill} strokeOpacity=".12" strokeWidth={level.rx-level.innerRx}/>) }
  {sections.map(s=>{const filtered=tierFilter!=='ALL'&&tierFilter!==s.tier,active=stage==='seat'&&section?.id===s.id;return <g key={s.id} role="button" tabIndex={filtered?-1:0} aria-label={`${tierLabel(s.tier)}, section ${s.n}, ${s.corner?`${s.corner}, `:''}${s.side} stand`} aria-pressed={active} className={'map-section '+(filtered?'map-section-filtered ':'')+(stage==='seat'&&!active?'map-section-dim ':'')+(active?'map-section-active':'')} onClick={()=>!filtered&&onChoose(s)} onKeyDown={e=>{if(!filtered&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onChoose(s)}}}>
    <path d={sectionPath(s)} fill={s.fill} fillOpacity={active ? .97 : .73} stroke={active?'#fff3bf':'#f9f1dc'} strokeOpacity={active ? .95 : .68} strokeWidth={active?3:1.25}/>
    <text x={s.x} y={s.y+4} textAnchor="middle" fill={active?'#101510':'#10201d'} fontSize={s.tier==='MIDDLE'?11:12} fontWeight="800" paintOrder="stroke" stroke={active?'#fff0a0':'#ffffffaa'} strokeWidth=".7">{s.n}</text>
   </g>})}
  <rect x="275" y="185" width="450" height="280" rx="14" fill="url(#pitchGrass)" stroke="#e9ead5" strokeWidth="3"/>
  <path d="M500 186V464M276 325H724" stroke="#e8ecd8" strokeOpacity=".85" strokeWidth="2"/><circle cx="500" cy="325" r="42" fill="none" stroke="#e8ecd8" strokeOpacity=".85" strokeWidth="2"/>
  <rect x="276" y="255" width="55" height="140" fill="none" stroke="#e8ecd8" strokeWidth="2"/><rect x="669" y="255" width="55" height="140" fill="none" stroke="#e8ecd8" strokeWidth="2"/><rect x="276" y="290" width="21" height="70" fill="none" stroke="#e8ecd8" strokeWidth="2"/><rect x="703" y="290" width="21" height="70" fill="none" stroke="#e8ecd8" strokeWidth="2"/>
  <text x="500" y="321" textAnchor="middle" fill="#f1f1df" fillOpacity=".86" fontSize="18" fontWeight="700" letterSpacing="5">FNB STADIUM</text><text x="500" y="350" textAnchor="middle" fill="#f1f1df" fillOpacity=".72" fontSize="12" letterSpacing="3">SOCCER PITCH</text>
  </g>
 </svg>
}

function SeatBlockPreview({section,seat,onSeatChange}){
 const chosenRow=rows.indexOf(seat.row),centerX=150+(seat.n-1)*46,pan=550-centerX;
 const chair=(x,y,scale,selected,key)=><g key={key} transform={`translate(${x} ${y}) scale(${scale})`} className={selected?'preview-chair selected':'preview-chair'}>
  <path d="M-15 -27 Q-15 -34 -8 -35 H8 Q15 -34 15 -27 V-3 Q15 1 11 1 H-11 Q-15 1 -15 -3Z" fill={selected?'url(#pickedSeat)':'url(#orangeSeat)'} stroke={selected?'#fff1b2':'#f0ad7080'} strokeWidth="1.5"/>
  <path d="M-18 0 Q-18 -3 -14 -3 H14 Q18 -3 18 1 V9 H-18Z" fill={selected?'#e2b34b':'#8f4528'} stroke={selected?'#fff1b2':'#d6804d'} strokeWidth="1.2"/>
  <path d="M-14 9 V15 M14 9 V15 M-18 1H-22V7H-18 M18 1H22V7H18" fill="none" stroke="#403d37" strokeWidth="2.2" strokeLinecap="round"/>
  <path d="M-10 -30 Q0 -33 10 -30" fill="none" stroke="#ffe0ad88" strokeWidth="1.2"/>
 </g>;
 return <div className="seat-block-preview">
  <svg viewBox="0 0 1100 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Selected seat ${seat.n}, row ${seat.row}, section ${section.n} in FNB Stadium`}>
   <defs>
    <linearGradient id="previewRoof" x2="0" y2="1"><stop stopColor="#d3d0bd"/><stop offset=".25" stopColor="#59605b"/><stop offset="1" stopColor="#18201d"/></linearGradient>
    <linearGradient id="previewStand" x2="0" y2="1"><stop stopColor="#37423c"/><stop offset="1" stopColor="#101714"/></linearGradient>
    <linearGradient id="orangeSeat" x2="0" y2="1"><stop stopColor="#e08a4c"/><stop offset=".55" stopColor="#b85832"/><stop offset="1" stopColor="#71351f"/></linearGradient>
    <linearGradient id="pickedSeat" x2="0" y2="1"><stop stopColor="#fff0a7"/><stop offset=".5" stopColor="#eac05a"/><stop offset="1" stopColor="#bb792b"/></linearGradient>
    <linearGradient id="previewPitch" x2="0" y2="1"><stop stopColor="#6b9455"/><stop offset="1" stopColor="#3c6638"/></linearGradient>
    <radialGradient id="previewGlow"><stop stopColor="#f9cf71" stopOpacity=".22"/><stop offset="1" stopColor="#f9cf71" stopOpacity="0"/></radialGradient>
   </defs>
   <rect width="1100" height="620" fill="#08100f"/><path d="M-70 107 Q550 -90 1170 107 L1100 155 Q550 12 0 155Z" fill="url(#previewRoof)" stroke="#ddd4b3" strokeOpacity=".48" strokeWidth="4"/><path d="M20 116 Q550 -30 1080 116" fill="none" stroke="#f0d89d" strokeOpacity=".25" strokeWidth="2"/>
   <path d="M0 150 Q550 55 1100 150 V365 Q550 310 0 365Z" fill="url(#previewStand)"/><path d="M0 176 Q550 80 1100 176" fill="none" stroke="#c8ad70" strokeWidth="7"/><path d="M0 184 Q550 90 1100 184" fill="none" stroke="#f5dfad" strokeWidth="2" strokeOpacity=".75"/>
   <text x="550" y="147" textAnchor="middle" fill="#e7d7ad" fontSize="12" fontFamily="Arial" letterSpacing="3">FNB STADIUM · {section.side} STAND</text>
   <text x="550" y="190" textAnchor="middle" fill="#bdc7b8" fillOpacity=".74" fontSize="10" fontFamily="Arial" letterSpacing="2">FAR STAND · ILLUSTRATIVE UPPER-TIER SEATS</text>
   <g opacity=".42">{Array.from({length:5},(_,r)=>Array.from({length:21},(_,i)=>chair(55+i*49,212+r*24,.46,false,`upper-${r}-${i}`)))}</g>
   <path d="M0 337 Q550 286 1100 337 V448 Q550 411 0 448Z" fill="#161d18" stroke="#b7985c" strokeOpacity=".72" strokeWidth="4"/><path d="M0 343 Q550 294 1100 343" fill="none" stroke="#e0c77d" strokeOpacity=".85" strokeWidth="2"/>
   <rect y="470" width="1100" height="150" fill="url(#previewPitch)"/><path d="M0 470 Q550 495 1100 470" fill="none" stroke="#e8e6d4" strokeWidth="3"/><path d="M550 490 V620 M500 490 Q550 535 600 490" fill="none" stroke="#f0eedc" strokeOpacity=".75" strokeWidth="2"/>
   <path d="M73 352 L48 555 M1027 352 L1052 555" fill="none" stroke="#d2c9ae" strokeOpacity=".6" strokeWidth="4"/><path d="M88 356 L63 555 M1012 356 L1037 555" fill="none" stroke="#e3d8b8" strokeOpacity=".45" strokeWidth="1.5"/>
   <g transform={`translate(${pan} 0)`}>{rows.map((r,ri)=>Array.from({length:18},(_,i)=>chair(150+i*46,370+ri*29,Math.max(.68,1.12-ri*.045),ri===chosenRow&&i+1===seat.n,`row-${ri}-seat-${i+1}`)))}</g>
   <ellipse cx="550" cy="440" rx="350" ry="220" fill="url(#previewGlow)" pointerEvents="none"/>
   <g transform={`translate(${pan} 0)`}><rect x={150+(seat.n-1)*46-35} y={330+chosenRow*29} width="70" height="108" rx="8" fill="none" stroke="#f3cc68" strokeWidth="2" strokeDasharray="4 5"/><circle cx={150+(seat.n-1)*46} cy={360+chosenRow*29} r="34" fill="none" stroke="#f3cc68" strokeOpacity=".45" strokeWidth="2"/></g>
   <rect x="28" y="22" width="260" height="44" rx="5" fill="#07100fe8" stroke="#f0d07d55"/><text x="48" y="40" fill="#e7cc83" fontSize="10" fontFamily="Arial" letterSpacing="1.8">YOUR SELECTED SEAT</text><text x="48" y="56" fill="#f5f0e2" fontSize="12" fontFamily="Arial" fontWeight="700">SECTION {section.n} · ROW {seat.row} · SEAT {seat.n}</text>
  </svg>
  <div className="preview-annotation"><span><i/>SELECTED CHAIR</span><span>{section.side} STAND · {tierLabel(section.tier)}</span></div>
  <div className="preview-seat-controls"><button onClick={()=>onSeatChange(-1)} aria-label="Select previous seat"><ArrowLeft size={14}/></button><span>SEAT <b>{seat.n}</b></span><button onClick={()=>onSeatChange(1)} aria-label="Select next seat"><ArrowRight size={14}/></button></div>
 </div>;
}

function Stadium3D({section,seat,yaw,zoom,onYaw}){
 const host=useRef(null),sceneRef=useRef(null),cameraRef=useRef(null),dragRef=useRef(null);
 const params=useRef({section,seat,yaw,zoom});params.current={section,seat,yaw,zoom};
 React.useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#07131b');scene.fog=new THREE.Fog('#07131b',34,100);
  const camera=new THREE.PerspectiveCamera(52,1,.1,160);camera.position.set(0,24,36);camera.lookAt(0,0,0);
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false})}catch(error){root.dataset.webgl='unsupported';return()=>{delete root.dataset.webgl}}renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xc6e3ef,0x17222a,2.1));
  const key=new THREE.DirectionalLight(0xffe6b3,3.5);key.position.set(-12,24,16);key.castShadow=true;scene.add(key);
  const fill=new THREE.PointLight(0x70bbdf,32,75);fill.position.set(0,19,-8);scene.add(fill);
  const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
  const turf=mat('#4d8052'),blue=mat('#9b4d2f'),blueLight=mat('#d27643'),concrete=mat('#47362b'),gold=mat('#d6b75f');
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(140,140),mat('#10191c'));ground.rotation.x=-Math.PI/2;ground.position.y=-.25;ground.receiveShadow=true;scene.add(ground);
  const field=new THREE.Mesh(new THREE.PlaneGeometry(19,12),turf);field.rotation.x=-Math.PI/2;field.position.y=0;field.receiveShadow=true;scene.add(field);
  for(let i=0;i<10;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(1.9,12),mat(i%2?'#568958':'#4b7d4e'));stripe.rotation.x=-Math.PI/2;stripe.position.set(-8.55+i*1.9,.008,0);scene.add(stripe)}
  const lineMat=new THREE.MeshBasicMaterial({color:'#f4efdc'});
  const line=(x1,z1,x2,z2)=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1,.035,z1),new THREE.Vector3(x2,.035,z2)]);scene.add(new THREE.Line(g,lineMat))};
  const arcLine=(cx,cz,r,start,end)=>{const pts=[];for(let i=0;i<=32;i++){const a=start+(end-start)*i/32;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,.036,cz+Math.sin(a)*r))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineMat))};
  // Full-size football pitch markings: touchlines, halfway line, boxes, spots, arcs and goals.
  line(-9.5,-6,9.5,-6);line(9.5,-6,9.5,6);line(9.5,6,-9.5,6);line(-9.5,6,-9.5,-6);line(0,-6,0,6);
  line(-9.5,-3.55,-6.5,-3.55);line(-6.5,-3.55,-6.5,3.55);line(-6.5,3.55,-9.5,3.55);
  line(9.5,-3.55,6.5,-3.55);line(6.5,-3.55,6.5,3.55);line(6.5,3.55,9.5,3.55);
  line(-9.5,-1.62,-8.5,-1.62);line(-8.5,-1.62,-8.5,1.62);line(-8.5,1.62,-9.5,1.62);
  line(9.5,-1.62,8.5,-1.62);line(8.5,-1.62,8.5,1.62);line(8.5,1.62,9.5,1.62);
  const circle=new THREE.Mesh(new THREE.TorusGeometry(1.75,.025,5,64),lineMat);circle.rotation.x=Math.PI/2;circle.position.y=.04;scene.add(circle);
  const spotMat=new THREE.MeshBasicMaterial({color:'#f4efdc'});for(const x of [-7.5,0,7.5]){const spot=new THREE.Mesh(new THREE.CircleGeometry(x===0?.07:.075,20),spotMat);spot.rotation.x=-Math.PI/2;spot.position.set(x,.045,0);scene.add(spot)}
  arcLine(-7.5,0,1.75,-1.05,1.05);arcLine(7.5,0,1.75,Math.PI-1.05,Math.PI+1.05);
  for(const side of [-1,1]){const gx=side*9.5,depth=side*.75,postMat=new THREE.MeshBasicMaterial({color:'#f4efdc'});const postGeo=new THREE.BoxGeometry(.08,.12,.08),crossGeo=new THREE.BoxGeometry(.08,.08,1.5),netMat=new THREE.LineBasicMaterial({color:'#d8decc',transparent:true,opacity:.65});for(const z of [-.68,.68]){const post=new THREE.Mesh(postGeo,postMat);post.position.set(gx,.06,z);scene.add(post)}const cross=new THREE.Mesh(crossGeo,postMat);cross.position.set(gx,.12,0);scene.add(cross);for(const z of [-.68,0,.68]){const net=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(gx,.02,z),new THREE.Vector3(gx+depth,.02,z),new THREE.Vector3(gx+depth,.9,z)]);scene.add(new THREE.Line(net,netMat))}const rear=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(gx+depth,.02,-.68),new THREE.Vector3(gx+depth,.02,.68)]);scene.add(new THREE.Line(rear,netMat))}
  const seatGeo=new THREE.BoxGeometry(.36,.12,.32),backGeo=new THREE.BoxGeometry(.36,.3,.1);
  const seats=[],backs=[];const sides=[{axis:'x',fixed:-1,z:-1},{axis:'x',fixed:1,z:1},{axis:'z',fixed:-1,z:-1},{axis:'z',fixed:1,z:1}];
  for(let tier=0;tier<3;tier++)for(let row=0;row<15;row++)for(const side of sides){const count=side.axis==='x'?40:24;for(let i=0;i<count;i++){if(i%11===5)continue;const step=.47, pos=side.axis==='x'?[-(count-1)*step/2+i*step,1.05+tier*1.55+row*.18,side.fixed*(8.0+row*.38+tier*2.2)]:[side.fixed*(12.4+row*.38+tier*2.2),1.05+tier*1.55+row*.18,-(count-1)*step/2+i*step];const rot=side.axis==='x'?(side.fixed<0?0:Math.PI):(side.fixed<0?Math.PI/2:-Math.PI/2);seats.push({pos,rot,color:(i+row+tier)%5===0?blueLight:blue})}}
  const corners=[{sx:1,sz:-1},{sx:1,sz:1},{sx:-1,sz:1},{sx:-1,sz:-1}];
  for(let tier=0;tier<3;tier++)for(let row=0;row<15;row++)for(const corner of corners){const y=1.05+tier*1.55+row*.18,depth=row*.38+tier*2.2,xStart=9.2,xEnd=12.4+depth,zStart=8+depth,zEnd=5.4,count=Math.ceil(Math.hypot(xEnd-xStart,zStart-zEnd)/.5);for(let i=0;i<count;i++){const t=(i+.5)/count,x=corner.sx*(xStart+(xEnd-xStart)*t),z=corner.sz*(zStart+(zEnd-zStart)*t);seats.push({pos:[x,y,z],rot:Math.atan2(x,z),color:(i+row+tier)%5===0?blueLight:blue})}}  const pad=new THREE.InstancedMesh(seatGeo,blue,seats.length),back=new THREE.InstancedMesh(backGeo,blue,seats.length);const dummy=new THREE.Object3D();seats.forEach((s,i)=>{dummy.position.set(...s.pos);dummy.rotation.set(0,s.rot,0);dummy.updateMatrix();pad.setMatrixAt(i,dummy.matrix);dummy.position.x-=Math.sin(s.rot)*.16;dummy.position.y+=.17;dummy.position.z-=Math.cos(s.rot)*.16;dummy.updateMatrix();back.setMatrixAt(i,dummy.matrix);pad.setColorAt(i,s.color.color);back.setColorAt(i,s.color.color)});pad.castShadow=true;back.castShadow=true;scene.add(pad,back);
  // Concourse fascia bands and roof canopy frame the court from every stand.
  for(let tier=0;tier<3;tier++){
   const y=1+tier*1.55;for(const z of [-13,13]){const ring=new THREE.Mesh(new THREE.BoxGeometry(35,.45,.55),concrete);ring.position.set(0,y,z);scene.add(ring);const rail=new THREE.Mesh(new THREE.BoxGeometry(36,.08,.08),gold);rail.position.set(0,y+.28,z);scene.add(rail)}
  }
  const roof=new THREE.Mesh(new THREE.TorusGeometry(27,.5,8,96),mat('#26343a'));roof.scale.z=.72;roof.position.set(0,13,0);roof.rotation.x=Math.PI/2;scene.add(roof);
  for(let i=0;i<8;i++){const lamp=new THREE.PointLight(0xffe4a0,18,46);lamp.position.set(-18+i*5.2,11,-18);scene.add(lamp)}
  const from=new THREE.Vector3(0,30,35);const initial=params.current;const tierIndex=initial.section.tier==='UPPER'?2:initial.section.tier==='MIDDLE'?1:0;const rowIndex=rows.indexOf(initial.seat.row);const seatRowY=1.05+tierIndex*1.55+rowIndex*.18;
  // Keep the camera at a seated eye line, inside the chosen block. Seat numbers
  // are local to the six-chair sample row, so keep the camera near its selected chair.
  const eyeHeight=seatRowY+.82;const rowDepth=8+tierIndex*2.2+rowIndex*.38;const inset=.32;const seatOffset=(initial.seat.n-3.5)*.3;
  const cornerSigns=initial.section.corner==='NORTH-EAST CORNER'?[1,-1]:initial.section.corner==='SOUTH-EAST CORNER'?[1,1]:initial.section.corner==='SOUTH-WEST CORNER'?[-1,1]:initial.section.corner==='NORTH-WEST CORNER'?[-1,-1]:null;
  const cornerDepth=rowIndex*.38+tierIndex*2.2,cornerT=(initial.seat.n-.5)/6;const to=cornerSigns?new THREE.Vector3(cornerSigns[0]*(9.2+(12.4+cornerDepth-9.2)*cornerT),eyeHeight,cornerSigns[1]*((8+cornerDepth)+(5.4-(8+cornerDepth))*cornerT)):initial.section.side==='NORTH'?new THREE.Vector3(seatOffset,eyeHeight,-rowDepth+inset):initial.section.side==='SOUTH'?new THREE.Vector3(seatOffset,eyeHeight,rowDepth-inset):initial.section.side==='EAST'?new THREE.Vector3(rowDepth-inset,eyeHeight,-seatOffset):new THREE.Vector3(-rowDepth+inset,eyeHeight,seatOffset);
  const lookDirection=new THREE.Vector3(0,.7,0).sub(to).normalize();const yawAxis=new THREE.Vector3(0,1,0);const seatSway=cornerSigns?new THREE.Vector3(-cornerSigns[1],0,cornerSigns[0]).normalize():initial.section.side==='NORTH'||initial.section.side==='SOUTH'?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1);
  const started=performance.now();let frame;let disposed=false;
  const resize=()=>{const w=root.clientWidth,h=root.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}};resize();const observer=new ResizeObserver(resize);observer.observe(root);
  const animate=now=>{if(disposed)return;const p=params.current,t=Math.min(1,(now-started)/2550),ease=1-Math.pow(1-t,4),pan=THREE.MathUtils.degToRad(p.yaw+Math.sin(now*.00042)*.65),control=new THREE.Vector3(to.x*.35,19,to.z*.45);camera.position.set((1-ease)**2*from.x+2*(1-ease)*ease*control.x+ease**2*to.x,(1-ease)**2*from.y+2*(1-ease)*ease*control.y+ease**2*to.y,(1-ease)**2*from.z+2*(1-ease)*ease*control.z+ease**2*to.z);const breathe=Math.sin(now*.00115)*.018,sway=Math.sin(now*.00058)*.035;camera.position.addScaledVector(seatSway,sway*ease);camera.position.y+=breathe*ease;camera.position.multiplyScalar(p.zoom);const direction=lookDirection.clone().applyAxisAngle(yawAxis,pan);camera.lookAt(camera.position.clone().addScaledVector(direction,48));renderer.render(scene,camera);frame=requestAnimationFrame(animate)};frame=requestAnimationFrame(animate);
  sceneRef.current={scene,renderer,observer,frame};cameraRef.current=camera;
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();renderer.dispose();root.removeChild(renderer.domElement);scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 },[]);
 return <div ref={host} className="three-scene" aria-label={`3D view from section ${section.n}, row ${seat.row}, seat ${seat.n}`} onPointerDown={e=>{dragRef.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(dragRef.current!==null){onYaw(Math.max(-55,Math.min(55,yaw+(e.clientX-dragRef.current)*.22)));dragRef.current=e.clientX}}} onPointerUp={()=>{dragRef.current=null}} onPointerCancel={()=>{dragRef.current=null}}/>;
}

function App(){
 const [stage,setStage]=useState('section'),[sectionId,setSectionId]=useState(null),[seat,setSeat]=useState(null);
 const [hoverSeat,setHoverSeat]=useState(null),[yaw,setYaw]=useState(0),[zoom,setZoom]=useState(1),[mapZoom,setMapZoom]=useState(DEFAULT_MAP_ZOOM),[tierFilter,setTierFilter]=useState('ALL'),[help,setHelp]=useState(false);
 const viewDrag=useRef(null);
 const section=sections.find(s=>s.id===sectionId)||sections[0],eventName='SOCCER · MATCHDAY LAYOUT';
 const sectionLabel=section.corner ? `${section.corner} · ${section.side} STAND` : `${section.side} STAND`;
 const step=stage==='section'?1:stage==='seat'?2:stage==='preview'?3:4;
 const startSeatSelection=s=>{setSectionId(s.id);setSeat(null);setHoverSeat(null);setStage('seat');setMapZoom(DEFAULT_MAP_ZOOM)};
 const selectSeat=(s,row,n)=>{setSectionId(s.id);setSeat({row,n});setHoverSeat({sectionId:s.id,row,n});setStage('preview');setYaw(0);setZoom(1)};
 const changePreviewSeat=delta=>{if(!seat)return;const n=seat.n+delta;if(n<1||n>6)return;setSeat({...seat,n});setHoverSeat({sectionId:section.id,row:seat.row,n})};
 const enterSeatView=()=>{setStage('view');setYaw(0);setZoom(1)};
 const reset=()=>{setStage('section');setSectionId(null);setSeat(null);setHoverSeat(null);setYaw(0);setZoom(1);setMapZoom(DEFAULT_MAP_ZOOM);setTierFilter('ALL')};
 return <div className="stadium-app">
  <header className="topbar">
   <button className="logo" onClick={reset}><span className="logo-glyph">F</span><span>FNB STADIUM<small>SEAT VIEW EXPERIENCE</small></span></button>
   <div className="location"><MapPin size={13}/> NASREC, JOHANNESBURG <i/> THE CALABASH</div>
   <div className="top-actions"><div className="event-control" aria-label="Selected event: soccer match"><span className="event-symbol">⚽</span><span><small>SOCCER MATCH</small><b>{eventName}</b></span></div><button className="icon-button" onClick={()=>setHelp(true)} aria-label="How this works"><CircleHelp size={16}/></button></div>
  </header>
  <main>
   <section className="heading-row"><div><div className="eyebrow"><i/>FNB STADIUM · JOHANNESBURG · SOUTH AFRICA</div><h1>{stage==='section'?<>Choose a section<br/><em>from above.</em></>:stage==='seat'?<>Choose your seat<br/><em>in the stand.</em></>:stage==='preview'?<>Your seat,<br/><em>up close.</em></>:<>Now see it<br/><em>from your seat.</em></>}</h1><p>{stage==='section'?'Select a numbered section to highlight it and open its seat picker.':sectionLabel.toLowerCase()+' · '+tierLabel(section.tier).toLowerCase()+' · section '+section.n}</p></div>
    <div className="stepper">{['CHOOSE SECTION','PICK A SEAT','SEAT PREVIEW','YOUR VIEW'].map((item,i)=><React.Fragment key={item}><div className={'step '+(i+1<=step?'active':'')}><b>0{i+1}</b><span>{item}</span></div>{i<3&&<i className={i+1<step?'lit':''}/>}</React.Fragment>)}</div>
   </section>
   <section className={'workspace '+(stage==='view'?'workspace-view':'')}>
    <div className="visual">
    {(stage==='section'||stage==='seat')&&<><div className="visual-heading"><div><small>{stage==='section'?'01 / 04':'02 / 04'}</small><b>{stage==='section'?'TOP-DOWN FNB STADIUM':sectionLabel+' · SECTION '+section.n}</b></div><span><Sparkles size={13}/> {stage==='section'?'SELECT A NUMBERED SECTION':'SECTION HIGHLIGHTED · PICK A SEAT'}</span></div>
      <div className="map-canvas seat-picker-canvas">
       <div className="citylights"/><div className="seat-map-layer" style={{'--map-scale':mapZoom}}><SectionPlanMap stage={stage} section={section} tierFilter={tierFilter} onChoose={startSeatSelection}/></div>
       <div className="map-actions" aria-label="Stadium map zoom controls"><button onClick={()=>setMapZoom(Math.max(1,Number((mapZoom-.15).toFixed(2))))} disabled={mapZoom<=1} aria-label="Zoom out">−</button><span>{Math.round(mapZoom*100)}%</span><button onClick={()=>setMapZoom(Math.min(1.6,Number((mapZoom+.15).toFixed(2))))} disabled={mapZoom>=1.6} aria-label="Zoom in">+</button><button onClick={()=>setMapZoom(DEFAULT_MAP_ZOOM)} disabled={mapZoom===DEFAULT_MAP_ZOOM} aria-label="Reset map zoom"><RotateCcw size={14}/></button></div>
       <div className="north-mark"><Compass size={13}/><span>N</span></div>
       <div className="map-footer"><span className="map-line"/>{stage==='section'?'SECTION LAYOUT FROM YOUR SOCCER MAP · SELECT A SECTION':'SECTION '+section.n+' HIGHLIGHTED · PICK A ROW AND CHAIR'}</div>
      </div>
      <div className="visual-legend">{stage==='section'?<><span><i className="legend-lower"/>100 level</span><span><i className="legend-middle"/>200 level</span><span><i className="legend-upper"/>500 level</span><span>Tap any numbered block to select it</span></>:<><span><i className="legend-active"/>Section {section.n} highlighted</span><span>Select a chair in the panel to continue</span></>}</div>
     </>}
    {stage==='preview'&&<><div className="visual-heading"><div><small>03 / 04</small><b>YOUR SEAT IN THE STAND</b></div><button className="text-button" onClick={()=>setStage('seat')}><ArrowLeft size={14}/> CHANGE SEAT</button></div><SeatBlockPreview section={section} seat={seat} onSeatChange={changePreviewSeat}/></>}
    {stage==='view'&&<><div className="visual-heading"><div><small>04 / 04</small><b>YOUR VIEW FROM THE BOWL</b></div><button className="text-button" onClick={()=>setStage('preview')}><ArrowLeft size={14}/> CHANGE SEAT</button></div>
      <div className="seat-view" onPointerDown={e=>{viewDrag.current={x:e.clientX,yaw};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(viewDrag.current)setYaw(Math.max(-45,Math.min(45,viewDrag.current.yaw+(e.clientX-viewDrag.current.x)*.17)))}} onPointerUp={e=>{viewDrag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}} onPointerCancel={()=>{viewDrag.current=null}}>
       <Stadium3D section={section} seat={seat} yaw={yaw} zoom={zoom} onYaw={setYaw}/><div className="view-chip"><i/>3D SEAT VIEW · {sectionLabel}</div><div className="view-title">{section.n}<span>SECTION</span></div><div className="view-bottom"><b>{tierLabel(section.tier)} <i/> ROW {seat.row} <i/> SEAT {seat.n}</b><span>DRAG TO LOOK AROUND</span></div>
      </div>
      <div className="view-toolbar"><span><Eye size={13}/> LOOK AROUND <small>Drag image or use controls</small></span><button onClick={()=>setYaw(Math.max(-45,yaw-10))} aria-label="Look left"><ArrowLeft size={13}/></button><input type="range" min="-45" max="45" value={yaw} onChange={e=>setYaw(Number(e.target.value))} aria-label="Pan the view"/><button onClick={()=>setYaw(Math.min(45,yaw+10))} aria-label="Look right"><ArrowRight size={13}/></button><i className="toolbar-divider"/><button onClick={()=>setZoom(Math.max(1,zoom-.1))} aria-label="Zoom out">−</button><button onClick={()=>setZoom(Math.min(1.35,zoom+.1))} aria-label="Zoom in"><Plus size={13}/></button><button onClick={()=>{setYaw(0);setZoom(1)}} aria-label="Reset view"><RotateCcw size={13}/></button></div>
     </>}
    </div>
    <aside className="side-panel">
     {stage==='section'&&<div className="panel-content selector-content"><div className="panel-step"><span><i/> STEP 01 · CHOOSE SECTION</span><b>01 / 04</b></div><h2>Choose a section</h2><p className="panel-copy">Tap one of the numbered sections on the stadium. We’ll highlight it and open its seat picker next.</p>
      <div className="tier-filter" role="group" aria-label="Filter seats by level">{[['ALL','All'],['LOWER','100'],['MIDDLE','200'],['UPPER','500']].map(([value,label])=><button key={value} className={tierFilter===value?'active':''} aria-pressed={tierFilter===value} onClick={()=>setTierFilter(value)}>{label}{value!=='ALL'&&<small>LEVEL</small>}</button>)}</div>
      <div className="tier-key"><span><i className="tier-lower-key"/>100 level</span><span><i className="tier-middle-key"/>200 level</span><span><i className="tier-upper-key"/>500 level</span></div>
      <div className="selection-note"><Ticket size={14}/><span>Section rings follow your reference plan.<small>Seat availability is not connected to ticketing.</small></span></div>
     </div>}
     {stage==='seat'&&<div className="panel-content selector-content seat-select-content"><button className="back-link" onClick={()=>setStage('section')}><ArrowLeft size={14}/> CHANGE SECTION</button><div className="panel-step"><span><i/> STEP 02 · PICK A SEAT</span><b>02 / 04</b></div><div className="section-name"><div><small>{section.corner ? section.corner+' · ' : ''}{section.side} STAND · {tierLabel(section.tier)}</small><h2>Section {section.n}</h2></div><b>{section.n}</b></div><p className="panel-copy">This section is highlighted on the stadium. Pick a row, then tap a chair.</p><div className="seat-stage"><span>BACK OF STAND</span><div/><span>PITCH</span></div><div className="seat-grid seat-picker-grid" aria-label={'Choose a seat in section '+section.n}>{rows.map(row=><div className={'seat-row'+(hoverSeat?.row===row?' row-hovered':'')} key={row}><span>ROW {row}</span>{Array.from({length:6},(_,i)=>{const n=i+1;return <button key={n} type="button" aria-label={'Row '+row+', sample seat '+n} onPointerEnter={()=>setHoverSeat({sectionId:section.id,row,n})} onPointerLeave={()=>setHoverSeat(null)} onFocus={()=>setHoverSeat({sectionId:section.id,row,n})} onBlur={()=>setHoverSeat(null)} onClick={()=>selectSeat(section,row,n)}>{n}</button>})}</div>)}</div><div className="seat-key"><span><i/>Sample chair</span><span><i className="key-picked"/>Focused</span></div><div className="selection-note"><Ticket size={14}/><span>Pick a chair to preview its view.<small>Row and chair positions are illustrative; availability is not live.</small></span></div></div>}
     {stage==='preview'&&<div className="panel-content preview-content"><button className="back-link" onClick={()=>setStage('seat')}><ArrowLeft size={14}/> CHANGE SEAT</button><div className="panel-step"><span><i/> STEP 03 · SEAT PREVIEW</span><b>03 / 04</b></div><div className="ticket-emblem">F</div><small className="ticket-label">YOUR SELECTED CHAIR</small><h2>{sectionLabel}</h2><p className="ticket-tier">{tierLabel(section.tier)} · Section {section.n}</p><div className="ticket-coordinates"><div><small>ROW</small><b>{seat.row}</b></div><i/><div><small>SEAT</small><b>{seat.n}</b></div></div><div className="event-summary"><span>⚽</span><div><small>FNB STADIUM · SOCCER</small><b>Soccer matchday</b></div></div><div className="ticket-total"><span>ILLUSTRATIVE PRICE</span><strong>R{section.price}<small> / seat</small></strong></div><button className="choose-another view-from-seat" onClick={enterSeatView}>VIEW FROM THIS SEAT <ArrowRight size={15}/></button><div className="demo-disclaimer"><Check size={14}/>Single chair selected · sample layout</div></div>}
     {stage==='view'&&<div className="panel-content ticket-content"><button className="back-link" onClick={()=>setStage('preview')}><ArrowLeft size={14}/> CHANGE SEAT</button><div className="panel-step"><span><i/> STEP 04 · YOUR VIEW</span><b>04 / 04</b></div><div className="ticket-emblem">F</div><small className="ticket-label">YOUR SOCCER MATCH VIEW</small><h2>{sectionLabel}</h2><p className="ticket-tier">{tierLabel(section.tier)} · Section {section.n}</p><div className="ticket-coordinates"><div><small>ROW</small><b>{seat.row}</b></div><i/><div><small>SEAT</small><b>{seat.n}</b></div></div><div className="event-summary"><span>⚽</span><div><small>FNB STADIUM · FOOTBALL</small><b>Soccer matchday</b></div></div><div className="ticket-total"><span>PREVIEW PRICE</span><strong>R{section.price}<small> / seat</small></strong></div><button className="choose-another" onClick={()=>setStage('seat')}>Choose another seat <ArrowRight size={15}/></button><div className="demo-disclaimer"><Check size={14}/>Mock seat view · no ticket reserved</div></div>}
    </aside>
   </section>
   <footer className="site-footer"><span>FNB STADIUM · NASREC</span><span>INDEPENDENT SEAT VIEW CONCEPT</span><button onClick={reset}><RotateCcw size={12}/> START OVER</button></footer>
  </main>
  {help&&<div className="modal-shade" onClick={()=>setHelp(false)}><section className="modal" onClick={e=>e.stopPropagation()}><button onClick={()=>setHelp(false)} aria-label="Close"><X size={16}/></button><span className="eyebrow">FNB STADIUM · SEAT VIEWER</span><h2>A view from every seat.</h2><p>Start with the top-down FNB bowl, select a single chair, inspect the highlighted seat in its section, then open the animated seated view.</p><p>Stadium artwork, seat positions, availability and pricing are illustrative and are not connected to ticket sales.</p><a href="https://stadiummanagement.co.za/fnb-stadium/" target="_blank" rel="noreferrer">About FNB Stadium <ArrowRight size={14}/></a></section></div>}
 </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
