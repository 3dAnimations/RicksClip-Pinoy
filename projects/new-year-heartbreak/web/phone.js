// Rhea's phone. The greeting is incoming. All her writing stays in the composer.
const ink='#151228', gold='#ffd68b', mint='#8aeee1', cream='#fff7ec', pink='#ff757d';
const { sin, cos, PI }=Math;
const tau=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x));
function brush(g) {
  function paint(c,b,w){
    if(c){g.fillStyle=c;g.fill()}
    if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
  }
  function rect(x,y,w,h,r,c,b,l=1){
    g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,l)
  }
  function dot(x,y,r,c,b,l=1){
    g.beginPath();g.arc(x,y,r,0,tau);paint(c,b,l)
  }
  function line(pts,c,w=1){
    g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    paint(null,c,w)
  }
  function label(s,x,y,k,c,align='center',width=300,style='title'){
    g.font=style==='title'?k+'px "Lilita One", sans-serif':
      style+' '+k+'px "Ubuntu Sans", "DejaVu Sans", sans-serif';
    g.textBaseline='middle';g.textAlign=align;g.fillStyle=c;
    g.fillText(s,x,y,width);
  }
  function grad(x,y,X,Y,...colors){
    const a=g.createLinearGradient(x,y,X,Y);
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
  }
  function glow(x,y,r,c){
    const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
    dot(x,y,r,v)
  }
  function star(x,y,r,c){
    g.beginPath();g.moveTo(x,y-r);
    for(const [dx,dy] of [[.68,0],[0,1],[-.68,0],[0,-1]])
      g.quadraticCurveTo(x,y,x+r*dx,y+r*dy);
    paint(c)
  }
  function moon(x,y,r){
    g.save();g.translate(x,y);g.rotate(-.38);g.scale(r,r);
    g.beginPath();g.moveTo(.41,-.91);
    g.bezierCurveTo(-1.16,-1.19,-1.36,1.03,.05,1);
    g.quadraticCurveTo(.70,.96,.97,.36);
    g.bezierCurveTo(-.05,.82,-.53,-.61,.41,-.91);
    paint(grad(0,-1,0,1,'#ffefac','#ffc265','#ffe699'),'#533349',.058);
    star(.5,-.27,.48,cream);g.restore()
  }
  function heart(x,y,r){
    g.save();g.translate(x,y);g.rotate(-.12);g.scale(r,r);
    g.beginPath();g.moveTo(0,.95);
    g.bezierCurveTo(-.42,.57,-1.09,.15,-.97,-.44);
    g.bezierCurveTo(-.87,-.97,-.26,-1.03,0,-.58);
    g.bezierCurveTo(.41,-1.11,1.04,-.85,.98,-.25);
    g.bezierCurveTo(.94,.21,.43,.55,0,.95);
    paint(grad(0,-1,0,1,'#ff7d78','#f6435f','#d82c59'),'#ad2246',.084);
    dot(-.57,-.47,.15,'#ffc9ba');g.restore()
  }
  function burst(x,y,r,color,phase,n=23){
    g.save();g.translate(x,y);
    glow(0,0,r*.88,color+'30');
    for(let i=0;i<n;i++){
      const a=i*tau/n+.031*sin(i*17),dx=cos(a),dy=sin(a);
      const h=r*(.78+.23*sin(16*i+2))*(1+.067*sin(phase));
      const tail=h*(.18+.12*sin(i+phase));
      const px=h*dx,py=h*dy+.19*h;
      g.beginPath();g.moveTo(dx*tail,dy*tail);
      g.quadraticCurveTo(dx*h*.74,dy*h*.74,px,py);
      paint(null,grad(dx*tail,dy*tail,px,py,color+'00',color+'99',color),i%3===1?1.9:1.12);
      const f=.55+.44*cos(4*phase+i);
      dot(px,py,1+f, i%5===1?cream:color);
      if(i%3===0)dot(px*1.14,py*1.14+3,1.2*f,color);
    }
    star(0,0,6,color);g.restore()
  }
  return {rect,dot,line,label,grad,glow,star,moon,heart,burst}
}

function skyline(g,b,t,celebrate){
  const {rect,grad,glow,star,moon,burst}=b;
  rect(-137,-262,274,524,0,grad(0,-261,0,261,'#191737','#3f326b','#855187','#f5988d'));
  glow(-68,106,165,'#ff90815c');
  glow(97,-110,205,'#437dc166');
  for(let i=0;i<38;i++){
    const x=(i*173)%268-134,y=(i*113)%383-218;
    star(x,y,1.3+1.2*sin(i*2+t)+i%3,'#ffffdeaa')
  }
  if(celebrate){
    burst(-112,-47,63,gold,t);
    burst(125,-101,68,mint,t+1);
    burst(46,98,65,'#ffdf97',t,19);
    burst(-99,131,50,'#ffc4ce',t+.7,17)
  } else moon(62,66+2*sin(.7*t),33);
  for(let j=0;j<2;j++){
    for(let i=0;i<12;i++){
      const x=-151+27*i+9*j,y=103+55*j+32*sin(i*17+j*10)+15*cos(i*7);
      const c=['#593d68','#201e41'][j];
      rect(x,y,29,210,0,c);
      rect(x+2,y-6,14,7,0,c);
      if(i%4===1)rect(x+11,y-21,2,22,0,c);
      for(let h=0;h<6;h++)for(let k=0;k<3;k++)
        if((i*6+h*17+k*13+j)%7<3)rect(x+4+k*7,y+6+h*10,3,5,1,
          sin(i*7+h*4+k+t*.5)>.17?'#ffd485':'#f9948f75')
    }
  }
}

function phoneBack(g,b){
  const {rect,grad,glow,moon,dot,star}=b;
  rect(-144,-269,288,538,33,grad(-150,-220,145,180,'#4fa3ac','#216776','#103c56','#226c79'),'#73c3c0',2.5);
  rect(-135,-260,270,520,26,null,'#11294188',2);
  glow(5,29,137,'#7ac1b83d');
  moon(0,10,53);
  for(const [x,y,r] of [[-46,-48,10],[49,54,8],[-29,76,6],[71,19,7],[-69,-7,5]])star(x,y,r,gold);
  rect(-125,-250,102,131,27,grad(-125,-250,-31,-120,'#76aca8','#153349'),ink,5);
  for(const y of [-216,-154]){
    dot(-90,y,26,'#081228',ink,4);
    dot(-90,y,22,'#101731','#82b7c2',2);
    dot(-90,y,14,'#41507f');dot(-90,y,9,'#111c31');
    dot(-99,y-9,4,'#b1edfa');dot(-82,y+5,2,'#96d7e3')
  }
  dot(-46,-199,12,'#ffecae',ink,3);dot(-46,-170,5,ink)
}

function status(g,b,clock,lock){
  const {rect,dot,line,label}=b;
  rect(-33,-251,66,17,9,'#0d0d20');dot(22,-242.5,5,'#16223f');dot(21,-244,1.7,'#4c617f');
  if(!lock)label(clock,-110,-241,13,cream,'left',70,700);
  for(let i=0;i<4;i++)rect(63+5*i,-236-i*2.7,3,4+i*2.7,1,cream);
  rect(88,-245,22,12,3,null,cream,1.5);rect(90,-243,16,8,1,cream);
  line([[113,-241],[113,-237]],cream,1.8)
}

function lockScreen(g,b,o){
  const {rect,grad,glow,label,dot,heart}=b;
  const {clock,t,notification,date}=o;
  rect(-8,-206,16,16,7,null,cream,2.6);rect(-11,-199,22,16,4,cream);dot(0,-192,2.1,ink);
  label(clock,0,-144,70,cream);
  label(date,0,-96,18,'#ffdfbf','center',229,700);
  const amount=clamp(notification);
  if(!amount)return;
  g.save();g.globalAlpha*=amount;g.translate(0,-63*(1-amount));
  glow(0,0,163,'#ffcfad61');
  rect(-121,-46,242,99,23,'#27153791');
  rect(-121,-51,242,99,23,grad(0,-46,0,46,'#fff9ed','#f6deef'),'#fff8fa',2);
  rect(-104,-32,33,25,9,'#185863');
  g.beginPath();g.moveTo(-96,-9);g.lineTo(-96,-1);g.lineTo(-86,-9);g.fill();
  for(const k of [-95,-88,-81])dot(k,-20,2.1,mint);
  label('Kenji',-60,-19,26,ink,'left');
  label('ngayon',104,-19,14,'#6a5271','right',71,600);
  label('Happy New Year',-103,18,25,'#251938','left',171);
  heart(90,17,13.4+1.1*sin(t*4));
  g.restore()
}

function keyboard(g,b,active){
  const {rect,line,label}=b;
  rect(-137,47,274,219,15,'#201d39');
  const key=(x,y,w,text,alt=false)=>{
    const down=active&&text.toLowerCase()===active.toLowerCase();
    rect(x,y+2,w,37,5,'#120e29');
    rect(x,y,w,37,5,down?mint:alt?'#413b62':'#655b86');
    const c=down?ink:cream;
    if(text==='backspace'){
      const a=x+w/2,z=y+18;
      line([[a-12,z],[a-5,z-8],[a+11,z-8],[a+11,z+8],[a-5,z+8],[a-12,z]],c,1.6);
      line([[a,z-3],[a+6,z+3]],c,1.8);line([[a,z+3],[a+6,z-3]],c,1.8)
    } else label(text,x+w/2,y+19,text.length>1?13:16,c,'center',w-4,600)
  };
  ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>{
    [...row].forEach((ch,k)=>key((k-row.length/2)*26+1.5,58+44*j,23,ch))
  });
  key(-130,146,35,'↑',true);key(95,146,35,'backspace',true);
  key(-130,190,50,'123',true);key(-75,190,141,'space');key(71,190,59,'return',true);
}

function input(g,b,y,o,search=false){
  const {line,rect,dot,label}=b;
  const text=search?o.query:o.draft;
  rect(-125,y-24,250,48,19,'#17152f',!o.seen?mint:'#74668a',2);
  if(search){
    dot(-99,y-2,7,null,mint,2.6);line([[-94,y+3],[-88,y+9]],mint,2.6)
  }
  const x=search?-75:-110;
  const writing=!!text;
  label(text||(search?'Search':'Message'),x,y+1,writing?20:17,writing?cream:'#b3a8c9','left',176,writing?'title':500);
  if(writing&&cos(o.t*6)>-.4){
    const caret=x+Math.min(g.measureText(text).width,176)+3;
    line([[caret,y-11],[caret,y+10]],mint,1.6)
  }
  if(!search){
    dot(101,y,16,writing?mint:'#403754');
    const c=writing?ink:'#887da5';
    line([[101,y-7],[101,y+7]],c,3);line([[94,y],[101,y-7],[108,y]],c,3)
  }
}

function messages(g,b,o){
  const {rect,dot,line,label,heart,grad}=b;
  const writing=o.mode==='type';
  rect(-140,-224,280,65,0,'#211939cf');
  line([[-105,-199],[-113,-191],[-105,-183]],mint,3);
  dot(-71,-191,19,'#eb788c');label('K',-71,-190,23,cream);
  label('Kenji',-39,-190,26,cream,'left');
  for(const i of [-1,0,1])dot(98+9*i,-190,2.5,mint);
  label('ENERO 1    •    12:00 AM',0,-132,12,'#e3cde5','center',226,700);
  const fill=grad(0,-108,0,-43,'#fff9f3','#f4ddef');
  rect(-120,-103,231,61,[19,19,19,5],'#24183e70');
  rect(-120,-108,231,61,[19,19,19,5],fill);
  label('Happy New Year',-105,-76,25,ink,'left',165);
  heart(82,-77,13.2+.7*sin(o.t*4));
  if(writing){
    rect(-140,-25,280,74,0,'#302649');
    input(g,b,12,o);
    keyboard(g,b,o.key)
  } else {
    if(o.seen){
      const c='#d7fff6';
      line([[-111,-26],[-107,-22],[-99,-31]],c,2.5);
      line([[-104,-25],[-101,-22],[-93,-31]],c,2.5);
      label('Seen',-85,-26,16,c,'left',100,700)
    }
    rect(-139,163,278,104,0,'#271e43');input(g,b,200,{...o,draft:''})
  }
}

function contacts(g,b,o){
  const {rect,dot,line,label}=b;
  label('Contacts',-114,-189,34,cream,'left');
  input(g,b,-132,o,true);
  label('RESULTA',-117,-79,12,'#e0cfe4','left',100,700);
  rect(-125,-61,250,86,19,'#fdefeb');
  dot(-87,-18,23,'#d75977');label('K',-87,-16,28,cream);
  label('Kenji',-53,-18,27,ink,'left');
  rect(68,-31,35,24,7,'#166574');
  line([[76,-11],[76,-4],[87,-12]],'#166574',4);
  for(let i=-1;i<=1;i++)dot(85+i*7,-19,2.2,mint);
  keyboard(g,b,o.key)
}

// Coordinates are local to the phone, with the origin at the device centre.
// t is elapsed seconds. notification (0..1) reveals the incoming banner.
export function drawPhone(g,x,y,scale=1,angle=0,options={}){
  const o={mode:'lock',draft:'',query:'Kenji',key:'',clock:'12:00',
    date:'Biyernes, Enero 1',notification:1,t:0,...options};
  o.seen=options.seen??o.mode==='seen';
  const b=brush(g),{rect,grad}=b;
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
  g.lineCap='round';g.lineJoin='round';
  rect(-147,-272,294,544,38,grad(-130,-260,160,260,'#8ad2ca','#316476','#143448','#488086'),ink,6);
  if(o.mode==='back')phoneBack(g,b);
  else {
    rect(-141,-266,282,532,32,'#0e0e20','#82b7b6',1.5);
    g.save();g.beginPath();g.roundRect(-136,-261,272,522,28);g.clip();
    const lock=o.mode==='lock';
    if(o.mode==='contacts')rect(-136,-261,272,522,0,grad(0,-261,0,159,'#24203e','#534377'));
    else skyline(g,b,o.t,lock);
    status(g,b,o.clock,lock);
    if(lock)lockScreen(g,b,o);
    else if(o.mode==='contacts')contacts(g,b,o);
    else messages(g,b,o);
    rect(-50,245,100,5,3,'#fffffde8');
    g.restore()
  }
  g.restore()
}

// The caller supplies a 540 x 960 logical canvas and the local Lilita One face.
export function phoneSheet(g){
  g.save();g.lineCap='round';g.lineJoin='round';
  const {rect,star,line,glow,label,burst,grad}=brush(g);
  rect(0,0,540,960,0,grad(0,0,360,960,'#171634','#302248','#181533','#251934'));
  glow(44,390,311,'#70476163');glow(514,670,373,'#5847895b');
  g.save();g.globalAlpha=.67;
  for(const [x,y,r,c] of [[-3,48,87,gold],[526,91,91,'#e5a2ee'],[547,473,84,gold],
    [-19,541,94,'#d098ff'],[32,958,95,gold],[500,953,83,'#d79aff']])burst(x,y,r,c,0);
  g.restore();
  for(let i=0;i<76;i++){
    const x=(123*i+19)%539,y=(251*i+7)%949;
    if(y<107 || (y>446&&y<508) || (y>870&&y<913))continue;
    star(x,y,i%5+2,i%2?'#ffe0a9ad':'#a2f6fa8a')
  }
  label('Sa phone ni',329,53,47,cream,'right',278);
  label('Rhea',340,53,47,gold,'left',143);
  const layout=[
    [{mode:'lock'},'Bati ni Kenji'],
    [{mode:'type',draft:'Happy New Year din.',key:'backspace'},'Bago burahin'],
    [{mode:'contacts',key:'I'},'Hinanap ulit'],
    [{mode:'seen'},'Seen lang']
  ];
  layout.forEach(([opts,title],i)=>{
    const x=i%2?388:152,y=i<2?280:687;
    glow(x,y,183,i%3?'#8561c344':'#da807642');
    rect(x-94,y-166,188,348,26,'#0b081a87');
    drawPhone(g,x,y,.636,0,opts);
    label(title,x,y+199,24,cream,'center',210)
  });
  for(const d of [-1,1]){
    line([[270+d*22,934],[270+d*105,934]],'#ebce955e');
    star(270+119*d,934,5,gold)
  }
  star(270,934,12,gold);
  g.restore()
}
