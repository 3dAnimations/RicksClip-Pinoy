// The points below are tied to the Eevee sets in 540 × 960 coordinates.
// Keep the spots on the same transparent layer as the light, under the actors.
const {sin, cos, PI} = Math;
const honey = '#ffcc6e', pearl = '#fff7d9', rose = '#ff9270', mint = '#adffe2';
const lamps = new Map();

// Reuse one smooth falloff per colour. This avoids per-bulb canvas filters.
function spot(colour) {
  if (!lamps.has(colour)) {
    const c = new OffscreenCanvas(128,128);
    const g = c.getContext('2d');
    const falloff = g.createRadialGradient(64,64,0,64,64,64);
    for (const [d,a] of [[0,'ff'],[.14,'d5'],[.33,'87'],[.58,'3a'],[.82,'0c'],[1,'00']])
      falloff.addColorStop(d,colour+a);
    g.fillStyle = falloff;
    g.fillRect(0,0,128,128);
    lamps.set(colour,c);
  }
  return lamps.get(colour);
}

const tree = [
  [33,396],[58,405],[85,406],[101,405],[117,403],[135,397],
  [22,460],[52,471],[87,473],[104,472],[122,468],[146,461],
  [10,525],[45,539],[75,542],[108,539],[129,535],[157,525],
  [14,602],[38,607],[72,610],[112,607],[136,602],[168,590],
  [31,677],[72,680],[115,677],[143,670],[180,654]
];
function wire(x,dx,count,bottom,depth,mid=270) {
  return Array.from({length:count},(_,i)=>{
    const u=x+i*dx;
    return [u,bottom-depth*((u-mid)/270)**2];
  });
}
const garlands = {
  mesa: wire(4,29.5,19,38,45),
  sala: wire(20,27.75,19,165,48),
  pinto: wire(0,30,19,141,43),
  simbahan: wire(-1,14.23,39,108,73),
  eskinita: wire(8,27.6,20,208,61,258)
};

export function lights(g,name,t,blur=0,plane=null) {
  const set=name==='handa'?'mesa':name;
  const outdoor=set==='simbahan'||set==='eskinita';
  const soft=1/(1+.12*blur);
  const opacity=g.globalAlpha;
  let mat=g.getTransform();
  const width=g.canvas.width, height=g.canvas.height;
  g.save();
  function glow(x,y,rx,alpha,col=honey,ry=rx) {
    const X=mat.a*x+mat.c*y+mat.e, Y=mat.b*x+mat.d*y+mat.f;
    const dx=Math.abs(mat.a)*rx+Math.abs(mat.c)*ry, dy=Math.abs(mat.b)*rx+Math.abs(mat.d)*ry;
    if (X+dx<0||X-dx>width||Y+dy<0||Y-dy>height) return;
    g.globalAlpha=opacity*alpha;
    g.drawImage(spot(col),x-rx,y-ry,rx*2,ry*2);
  }
  function string(points,phase,scale=1) {
    points.forEach(([x,y],i)=>{
      const rhythm=(.5+.5*cos(3.72*t-.9*i+phase))**2;
      const warm=(i%4===2?rose:i%5===0&&outdoor?mint:honey);
      const w=(.12+.36*rhythm)*soft;
      glow(x,y,(21+8*rhythm)*scale+blur,w,warm);
      glow(x,y,6.1*scale+blur,w+.18*rhythm*soft,pearl);
    });
  }
  function parol(x,y,r,phase) {
    const pulse=.5+.5*sin(t*2.63+phase);
    glow(x,y,r*1.64,.065+.146*pulse,honey);
    glow(x,y,r*.62+blur,soft*(.13+.26*pulse),pearl);
    for(let i=0;i<5;i++){
      const a=i*2*PI/5;
      const p=(.5+.5*cos(3.1*t+phase-a))**3;
      glow(x+.73*r*sin(a),y-.73*r*cos(a),r*.38+blur,soft*.28*p,pearl);
    }
    return pulse;
  }
  function candle(x,y,phase) {
    if(plane)mat=plane(x===57?2.397:x===88?2.312:2.309);
    // Extend the same wick that is visible in the baked candle, rooted at y.
    // A low-frequency draught moves all three, with separate eddies at each tip.
    const wind=2.7*sin(3.32*t)+1.4*sin(9.18*t+phase)+.87*cos(t*14.7+phase);
    const flutter=.50+.20*sin(13.5*t+phase)+.19*sin(8.7*t-phase)+.11*cos(4.3*t+phase);
    const h=26+flutter*7.8;
    glow(x+wind,y-10,88+flutter*20,.13+.135*flutter,honey);
    glow(x+wind*.62,y-13,26+flutter*7+blur,.29*soft,pearl,49);
    if(blur<3){
      g.globalAlpha=opacity*.86*soft;
      g.fillStyle='#fff3d7';
      g.beginPath();
      g.moveTo(x-5.6,y-2);
      g.bezierCurveTo(x-7,y-16,x-3+wind,y-h+10,x+wind,y-h);
      g.bezierCurveTo(x+wind,y-h+6,x+8,y-18,x+5.6,y-1);
      g.closePath();
      g.fill();
    }
    glow(x,y+23,35,.065+.09*flutter,pearl,62);
    return flutter;
  }

  string(garlands[set]||[],0,set==='simbahan'?.8:1);
  if(set==='mesa'){
    const shine=parol(132,142,84,.3);
    glow(147,336,127,.037+.048*shine,honey,141);
    const left=candle(57,491,.21)+candle(88,539,2.36);
    const right=candle(497,482,4.24);
    if(plane)mat=plane(2.16);
    glow(88,618,155,.031+.038*left,honey,92);
    glow(431,580,149,.039+.077*right,honey,113);
    if(name==='mesa'){
      glow(207+sin(3.32*t)*4,655,51,.041+.086*left,pearl,11);
      glow(333+sin(3.32*t)*3,655,47,.055+.148*right,pearl,10);
    }
  } else if(set==='sala'){
    string(tree,1.7,1.23);
    const shine=parol(87,278,44,.81);
    parol(485,213,31,2.1);
    glow(85,525,197,.027+.048*shine,honey,329);
    glow(111,765,213,.029+.066*shine,rose,86);
  } else if(set==='pinto'){
    const shine=parol(59,304,52,-1.57);
    glow(157,353,127,.032+.068*shine,honey,231);
    glow(170,748,196,.025+.047*shine,honey,73);
    glow(367,451,18,.08+.16*shine,pearl);
  } else if(set==='simbahan'){
    const shine=parol(50,131,34,.19);
    parol(490,131,34,1.3);
    parol(315,272,26,2.75);
    parol(204,439,18,1.3);
    parol(428,439,18,.19);
    glow(312,186,60,.09+.11*shine,pearl);
    glow(315,487,152,.08+.061*shine,pearl,186);
    for(const x of [68,471]){
      glow(x,390,125,.136+.04*sin(2.26*t+x),honey);
      glow(x,673,90,.062+.027*sin(2.26*t+x),honey,155);
    }
  } else if(set==='eskinita'){
    const l=parol(108,255,54,2.3);
    const r=parol(432,255,54,1.3);
    parol(138,372,33,1);
    parol(403,372,33,2);
    parol(185,420,23,.4);
    parol(357,420,23,1.1);
    glow(115,698,135,.045+.082*l,honey,163);
    glow(419,714,149,.043+.074*r,honey,173);
    // Steam curling up from the bibingka stall, in front of the shop window.
    for(let i=0;i<7;i++){
      const f=(t*.51+i/7)%1;
      const x=381+42*(i%2)+8*sin(6*f+i)+10*f;
      glow(x,535-f*63,6+17*f,.14*Math.sin(f*PI),pearl,14+13*f);
    }
  }
  // Small particles in the lit air. Fade fully at either end of each trajectory.
  for(let i=0;i<24;i++){
    const age=(t*(.112+.004*(i%8))+i*.618+1)%1;
    const x=((i*137+43)%540)+13*sin(5*age+i)+age*(outdoor?38:16);
    const y=100+((i*173+90)%750)-age*112;
    const r=1.6+(i%4)*.85+blur*.16;
    glow(x,y,r,.43*soft*sin(PI*age)**2,pearl);
  }
  g.restore();
}
