// Adult family cast. The short has no added narration.
const nyInk='#291d24', nyCream='#fff7d5';
function nyPath(g,d,c,lw=4,ink=nyInk) {
  const p=new Path2D(d);
  if(c){g.fillStyle=c;g.fill(p);}
  if(lw){g.strokeStyle=ink;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(p);}
}
function nyFlower(g,x,y,r,c,mid){
  for(let k=0;k<5;k++){
    const a=k*Math.PI*.4;
    ell(g,x+Math.sin(a)*r*.59,y+Math.cos(a)*r*.59,r*.45,r*.52,c,0,a);
  }
  ell(g,x,y,r*.31,r*.31,mid,0);
}
OUTFIT.bisperas=(g,b,o)=>{
  g.save();g.translate(0,b.y0);g.fillStyle=o.top;g.fillRect(-97,-8,194,250);
  if(o.name==='Mama'){
    for(let i=-2;i<=2;i++)for(let j=1;j<=5;j++)
      nyFlower(g,i*38+(j%2)*16,43*j-8,12,'#fff0be','#ffaf26');
    nyPath(g,'M-46 12Q-27 76 0 87Q29 68 46 12Z',nyCream,4);
    nyPath(g,'M-51 19L-47 70L-25 62L-16 81L0 87L-35 17ZM51 19L47 70L25 62L16 81L0 87L35 17Z','#ef8868',3);
    line(g,[[0,88],[0,224]],2,'#9a3733');
    for(let j=99;j<210;j+=31)ell(g,0,j,4,4,'#ffe7a5',1.7);
  } else if(o.name==='Kit'){
    nyPath(g,'M-83 166Q0 181 83 166V247H-83Z','#111322',4);
    for(const s of [-1,1])for(let i=0;i<2;i++)
      line(g,[[s*(50-i*7),175],[s*(50-i*7),217]],3,'#e6e3ca');
    nyPath(g,'M-47 15Q-1 92 47 15M-56 153Q0 165 56 153',null,3,'#535068');
    nyFlower(g,26,78,10,'#f8d894','#ff6e4c');
  } else if(o.name==='Dong'){
    nyPath(g,'M-83 170H83V250H-83Z','#345270');
    for(const s of [-1,1])nyPath(g,'M'+(s*70)+' 40l'+(-s*18)+' 30v59',null,8,'#fff6e1');
    nyPath(g,'M-35 21Q0 83 35 21',null,10,nyCream);
    g.fillStyle='#165055';g.font='bold 60px "Lilita One"';g.textAlign='center';g.fillText('31',0,129);
    nyPath(g,'M-45 146H45',null,4,'#165055');
  }else{
    for(let i=0;i<10;i++){g.fillStyle='#ffa43d';g.fillRect(-85,18*i,170,6);}
    nyPath(g,'M-63 159Q0 168 63 159L79 233H-79Z','#6c3b64',4);
    nyPath(g,'M-35 18Q0 103 35 18',null,4,'#fff8b4');
    ell(g,0,62,7,8,'#ec523b',2);
  }
  g.restore();
};
HAIR_BEHIND.kitTail=(g,x,y,o)=>{
  g.save();g.translate(x-67,y-79);g.rotate(o.swing||0);
  nyPath(g,'M9 -9C-87 -58 -96 48 -82 126Q-79 159 -111 183Q-8 197 -28 87Q-37 36 12 19Z',o.hair,7);
  nyPath(g,'M-25 -1C-88 8 -53 117 -68 134',null,6,'#554458');
  for(let j=-1;j<2;j++)ell(g,-12+j*10,2-j*6,13,24,'#ffc148',3,-.5);
  g.restore();
};
HATS.kitTail=(g,x,y,o)=>{
  nyPath(g,'M-97 0C-121 -80 -79 -131 6 -121Q105 -121 99 -4Q67 -42 38 -82Q-24 -66 -58 -68Q-88 -43 -97 0Z',o.hair,7);
  nyPath(g,'M-75 -72Q-42 -110 1 -103M12 -103L24 -102',null,5,'#635169');
  for(let i=0;i<2;i++)nyPath(g,'M'+(57+i*9)+' -76l19 15',null,4,'#ffc65c');
};
HAIR_BEHIND.maBun=(g,x,y,o)=>{
  ell(g,x-47,y-111,48,46,o.hair,7);
  line(g,qc([x-75,y-128],[x-50,y-161],[x-28,y-132]),4,'#a28980');
  ell(g,x-34,y-100,43,18,'#d44851',4,.2);
};
HATS.maBun=(g,x,y,o)=>{
  HATS.hair(g,x,y-16,o);
  for(let i=0;i<3;i++)nyPath(g,'M'+(-15-i*13)+' -117q-60 8 -64 57',null,4,'#97837e');
  for(const s of [-1,1])ell(g,s*96,29,7,10,'#ffc965',3);
};
HAIR_BEHIND.ateBob=(g,x,y,o)=>{
  g.save();g.translate(x,y);
  nyPath(g,'M-94 -56Q-117 -7 -111 36Q-106 79 -132 98Q-19 121 18 83Q63 118 132 91Q108 79 112 35Q119 -13 91 -68Z',o.hair,7);
  nyPath(g,'M-109 89Q-87 82 -93 38M111 84Q93 76 100 41',null,5,'#a95039');g.restore();
};
HATS.ateBob=(g,x,y,o)=>{
  nyPath(g,'M-99 0Q-117 -121 -15 -123C95 -137 112 -79 98 -3L77 -63Q49 -80 39 -89Q-12 -60 -77 -66Z',o.hair,7);
  nyPath(g,'M-73 -77Q-34 -76 2 -103',null,6,'#ad5740');
  nyPath(g,'M-83 -80Q-12 -153 77 -80',null,11,'#fcbd41');
  nyFlower(g,67,-90,18,'#fff2bc','#d74c55');
};
HATS.dongQuiff=(g,x,y,o)=>{
  nyPath(g,'M-101 -5Q-120 -69 -86 -90L-108 -114Q-63 -115 -58 -107L-62 -138Q-5 -117 24 -121Q102 -148 101 -96L85 -85Q112 -54 98 -5L74 -56L60 -75Q-28 -62 -70 -80Z',o.hair,7);
  nyPath(g,'M-39 -103Q21 -90 67 -109',null,7,'#545268');
};
export const family={
  kit:{name:'Kit',outfit:'bisperas',top:'#292837',hairStyle:'kitTail',hair:'#282333'},
  mama:{name:'Mama',outfit:'bisperas',top:'#e14e44',hairStyle:'maBun',hair:'#524049',glasses:'round'},
  ate:{name:'Ate',outfit:'bisperas',top:'#ffd14c',hairStyle:'ateBob',hair:'#682e2a'},
  dong:{name:'Dong',outfit:'bisperas',top:'#37c7ab',hairStyle:'dongQuiff',hair:'#282333'},
};
// Continuous lip aperture from the original voice. Keep the rig's standard mouth during rests.
export function act(g,id,opts,aperture=0){
  const old=RMOUTH.o;
  if(aperture>.04)RMOUTH.o=(c,x,y)=>{
    const a=aperture;
    const round=opts.vowel==='u'||opts.vowel==='o';
    const wide=opts.vowel==='e'||opts.vowel==='i';
    c.save();c.translate(x,y+6);
    c.scale((round?.61:wide?1.16:.79)+a*.38,(wide?.18:.26)+a*(wide?.52:round?.98:.78));
    const hole=new Path2D('M-21 -7 Q-4 -13 20 -7 Q22 17 2 18 Q-18 20 -21 -7Z');
    c.fillStyle='#431d28';c.fill(hole);c.save();c.clip(hole);
    c.fillStyle='#fffbdc';c.fillRect(-23,-16,45,12);
    ell(c,3,17,15,9,'#e6646d',0);c.restore();
    c.strokeStyle=FC;c.lineWidth=4;c.stroke(hole);c.restore();
  };
  try{
    rick(g,{...family[id],swing:opts.swing},{...opts,talk:aperture>.04?1:0});
  }finally{RMOUTH.o=old;}
}
export const CAST=family;
