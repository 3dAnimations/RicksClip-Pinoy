// Ground-centered taxi. Both views share the roof light, trim, glass and wheelbase.
import { drawLadyShot } from './lady.js';

export function cabExterior(g,{x=270,y=765,w=400,front=false,door=false,dawn=false,haunted=false,spray=false,flip=1,episodeTime}) {
  const ink='#071727', silver='#89a6b7', warm='#ffd29c';
  const live=Number.isFinite(episodeTime), t=live?episodeTime:0;
  const stop=Math.max(0,Math.min(1,(t-103.01)/2.6));
  const speed=door?0:dawn?1-stop:spray?1.6:1;
  // Integrate the deceleration so the wheels roll to a stop at the gas station.
  const spin=(front?1:-1)*(dawn?2.6*(stop-stop*stop/2):t*speed)*3.45;
  const flash=live&&door ? .5+.5*Math.tanh(6*Math.cos((t-48.68)*7.6)) : 1;
  const pass=live ? (.5+.5*Math.sin(t*(spray?7.1:3.9)))*speed : 0;
  g.save();g.translate(x,y);g.scale(flip*w/460,w/460);g.translate(-221,-260);
  g.lineJoin=g.lineCap='round';
  function shape(p,c,s=ink,n=2.5) {
    if(typeof p==='string') p=new Path2D(p);
    if(c){g.fillStyle=c;g.fill(p);}
    if(s){g.lineWidth=n;g.strokeStyle=s;g.stroke(p);}
    return p;
  }
  const fill=(p,c)=>shape(p,c,null);
  function oval(x,y,r,b,col,s) {
    const a=new Path2D();a.ellipse(x,y,r,b,0,0,Math.PI*2);shape(a,col,s||null);
  }
  function ramp(y,z,...cs) {
    const f=g.createLinearGradient(0,y,0,z);
    cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f;
  }
  function glow(x,y,rx,ry,color) {
    g.save();g.translate(x,y);g.scale(1,ry/rx);g.globalCompositeOperation='screen';
    const f=g.createRadialGradient(0,0,0,0,0,rx);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');
    oval(0,0,rx,rx,f);g.restore();
  }
  function text(t,x,y,font,c,max) {
    g.save();g.translate(x,y);g.scale(flip,1);g.textBaseline='middle';g.textAlign='center';
    g.fillStyle=c;g.font='bold '+font+'px sans-serif';g.fillText(t,0,0,max);g.restore();
  }
  const lacquer=ramp(56,230,'#fff7e1','#9aafbd','#e6f2f1','#7392a4','#bdd3db','#426078');
  const glass=ramp(54,135,'#38586d','#162d40','#071624');
  const shadow=g.createRadialGradient(222,248,40,222,248,255);
  shadow.addColorStop(0,'rgba(4,9,20,0.82)');
  shadow.addColorStop(.68,'rgba(4,9,20,0.52)');
  shadow.addColorStop(1,'rgba(4,9,20,0)');
  g.save();g.translate(222,248);g.scale(1,38/255);oval(0,0,255,255,shadow);g.restore();
  glow(250,285,168,78,'#9ac4f335');
  function tire(x,y,r) {
    oval(x,y,r*.79,r,'#060e19',ink);
    oval(x-3,y,r*.59,r*.86,'#1b2731','#3e5261');
    oval(x-3,y,r*.48,r*.68,silver,ink);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+spin;
      oval(x-3+Math.cos(a)*r*.29,y+Math.sin(a)*r*.45,3.7,6.3,ink);
    }
    oval(x-3,y,5,7,'#d1dad9',ink);
  }
  tire(401,214,41);tire(66,204,32);tire(201,213,46);
  if(live){
    // Suspension travels above the axles. Keep the contact patches on the road.
    const bounce=speed*(1.65*Math.sin(8.1*t)+.85*Math.cos(17.7*t))+(door?0:.42*Math.sin(27*t));
    g.translate(221,216+bounce);
    g.rotate(.006*speed*Math.sin(6.9*t));
    g.translate(-221,-216);
  }
  const body=shape('M10 170Q18 139 60 124L110 67Q148 42 204 42Q309 35 341 57L411 126Q438 134 439 154L442 206Q430 225 418 228L238 241Q239 170 201 170Q165 170 162 232L92 226Q94 173 64 170Q39 166 37 217L12 210Z',lacquer);
  shape('M59 129L113 69Q139 50 176 52L228 56L173 138Z',glass);
  shape('M69 124L117 78Q129 70 139 68L112 128Z','#1b364c','#7697a6',1.5);
  shape('M126 128L151 65L215 64L171 133Z',glass,silver,1.4);
  fill('M119 84L105 122L95 122L129 74Z M165 65L138 118L180 69Z','#8cadb943');
  const glassPath=shape('M192 133L234 60Q282 53 334 63L401 131Z',glass);
  g.save();g.clip(glassPath);
  for(const a of [246,343]){
    shape('M'+(a-17)+' 143v-30q0 -12 10 -12h17q8 0 9 15v27Z','#0e1b28','#365165',1.6);
  }
  if (haunted){
    const u=Math.max(0,Math.min(1,(t-71.83)/.83));
    const dark=u*u*(3-2*u);
    if(live){
      g.save();g.globalAlpha*=.86*dark;
      fill(glassPath,'#01091a');g.restore();
    }
    g.save();g.translate(294,429+(live?21*(1-dark):0));
    g.globalAlpha*=live?dark*(.83+.13*Math.sin(t*16))*Math.min(1,Math.max(0,(73.86-t)/.27)):.77;
    drawLadyShot(g,15,{scale:.414,t:live?t-71.65:1});g.restore();
  }
  fill('M286 51L235 139H214L261 53Z M336 50L281 137H263L319 50Z','#ccf3fc1a');
  if(!front)for(let i=0;i<6;i++)shape('M196 '+(72+10*i)+'h214',null,'#81adbb4d',1);
  if(live&&front){
    // Sweep both blades around their mounts inside the windscreen.
    const angle=.22+1.03*Math.sin((spray?7.4:4.9)*t);
    for(const mount of [217,307]){
      g.save();g.translate(mount,132);g.rotate(angle);
      shape('M0 0L-2 -39L3 -48',null,'#091626',3);
      shape('M1 -28L6 -78',null,'#101926',4);
      shape('M2 -28L7 -78',null,'#84a3b2',1);
      g.restore();
    }
  }
  g.restore();
  shape('M164 140L111 136L106 218L155 223 M110 136L58 133L54 159 M193 132Q152 155 158 202 M81 212L152 220',null,'#304a61',1.6);
  for(const a of [94,148])shape('M'+a+' 148l13 .6',null,ink,4);
  shape('M61 118Q76 113 81 126L81 139L56 136Q44 133 45 121Z',lacquer);
  shape('M165 137L197 131L202 142L167 148Z',ink);
  if(front){
    shape('M190 135L401 133Q430 135 438 160L231 175Z',ramp(130,180,'#dce8e6','#8296a3'));
    shape('M283 169L391 165L375 194L295 197Z','#061423');
    for(let i=0;i<4;i++)shape('M299 '+(173+i*5)+'l78 -3',null,'#587380',2);
    shape('M251 215L412 207L391 224L268 232Z',ink);
    if(!live)shape('M208 127L285 82 M303 127L341 97',null,ink,4);
  }else{
    shape('M208 140L419 135L424 181L263 191Z',ramp(142,188,'#f0f6f6','#6a8597'),'#3f5c6e',1.8);
    shape('M289 165L389 163L382 193L294 197Z',ink);
    shape('M248 216L433 206L431 216L249 229Z','#1e3345');
  }
  if(live){
    g.save();g.clip(body);
    // Angled sodium and sky reflections travel across glass and paint together.
    const sweep=dawn?2.6*(stop-stop*stop/2):t*speed;
    const position=door?94+21*Math.sin(t*2):((sweep*.59)%1)*750-100;
    g.translate(position,0);g.transform(1,0,-.5,1,0,0);
    const band=g.createLinearGradient(-78,0,78,0);
    band.addColorStop(0,'#fafff500');band.addColorStop(.52,dawn?'#ffe5b642':'#ffdba234');
    band.addColorStop(.63,'#b9edff33');band.addColorStop(1,'#b9edff00');
    g.fillStyle=band;g.fillRect(-78,0,156,240);
    g.fillStyle='#ecffff25';g.fillRect(7,0,6,240);
    g.restore();
  }
  for(const [a,b] of [[257,front?177:163],[411,front?172:158]]){
    const light=front?'#fcffe0':door?'#ffb744':'#ff392c';
    shape('M'+(a-23)+' '+(b-10)+'l44 -1l-4 17l-33 4Z',light,'#28374a',3);
    if(live&&door){
      g.save();g.globalAlpha*=1-flash;
      fill('M'+(a-22)+' '+(b-9)+'l41 -1l-4 15l-31 4Z','#7d351d');g.restore();
    }
    g.save();g.globalAlpha*=flash;
    shape('M'+(a-14)+' '+b+'l29 -1',null,'#fff6cd',3);
    glow(a,b,(front?85:48)+pass*17,45+pass*10,light+'99');
    glow(a,b+121,33+7*pass,126+29*pass,light+'63');
    if(front) fill('M'+(a-19)+' '+b+'l-88 188h174L'+(a+16)+' '+b+'Z',ramp(b,b+188,'#fff6cf45','#fff6cf00'));
    if(live&&!dawn){
      // Reflected lights break into ripples below the rear bumper.
      for(let j=0;j<10;j++){
        const f=(j*.1+t*(.38+speed*.47))%1;
        const dx=7*Math.sin(j*35+t*9);
        oval(a+dx,255+110*f,3+13*Math.sin(f*Math.PI),1.5-f,light+'38');
      }
    }
    g.restore();
  }
  shape('M301 183L375 181L375 205L301 208Z','#f6ce55',ink);
  text('TX • 071',338,195,14,ink,65);
  shape('M207 47L212 20Q213 16 225 16H279Q286 16 289 23L297 46Z','#ffcf53',ink,3);
  glow(253,30,94+pass*18,52,'#ffb23773');
  text('TAXI',252,33,20,'#151e27',67);
  if(door){
    // Dark open rear cabin cavity exposed behind the swung-out rear-left door
    shape('M112 66L156 64L174 134L159 224L109 218Z','#08111c',ink,2.5);
    shape('M116 133L164 133L155 212L114 210Z','#0f1c2b',null);
    shape('M131 124q0 -10 10 -10h16q8 0 9 12v30h-35Z','#172638','#2e4457',1.5);
    // Swung-out rear-left door hinged at B-pillar (x=112), proportioned with bevel thickness
    g.save();
    if(live){
      const gust=.5+.5*Math.sin((t-48.68)*2.4+.42*Math.cos(4*t));
      g.translate(112,140);g.transform(.78+.26*gust,.048*(1-gust),0,1,0,0);g.translate(-112,-140);
    }
    shape('M112 128L116 66L28 78L6 134L2 214L106 218Z',lacquer,ink,2.8);
    shape('M116 66L121 69L112 215L106 218Z','#32495a',ink,1.4);
    shape('M106 126L110 74L34 85L16 130Z','#152736d9','#6b8b9e',1.8);
    fill('M98 78L60 128L46 127L83 79Z','#9fd4e822');
    shape('M9 138L108 134L105 212L6 207Z',ramp(134,212,'#cbdbe0','#7893a3'),'#334958',1.6);
    shape('M11 168L106 164',null,'#496577',1.6);
    shape('M78 148h16v6h-16Z','#152230',null);
    text('TAXI',58,186,15,ink,52);
    g.restore();
  }
  if(spray) {
    // Swept directional water mist arcs instead of dotty ovals
    g.save();g.globalCompositeOperation='screen';
    for(const a of [158,392]){
      for(let i=0;i<26;i++){
        const k=live?(i/26+2.3*t)%1:i/25, ang=-0.25-k*1.25;
        const dx=Math.cos(ang)*(38+k*78)*(a<260?-1:1), dy=Math.sin(ang)*(18+k*26);
        g.strokeStyle='rgba(208,244,255,'+(0.12+(1-k)*0.22).toFixed(2)+')';
        g.lineWidth=1.4+(1-k)*2.2;
        g.beginPath();g.moveTo(a,238);g.quadraticCurveTo(a+dx*.55,232+dy*1.1,a+dx,240+dy*.45);g.stroke();
        if(live){
          const u=(i*.618+t*(2.2+(i%4)*.13))%1;
          oval(a+(a<260?-1:1)*u*(58+(i%5)*17),243-(29+(i%7)*6)*4*u*(1-u),
            1.3+1.6*u,1.7-u,'#cce8ff75');
        }
      }
      glow(a,238,56,22,'#c7eeff38');
    }
    g.restore();
  }
  if(!dawn)fill('M12 189L165 209L206 187L249 227L443 206L435 225L237 242L222 218L158 234L15 208Z','#172c452c');
  g.restore();
}
