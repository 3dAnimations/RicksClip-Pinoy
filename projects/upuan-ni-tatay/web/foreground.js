// Out-of-focus bulbs and evergreen sprigs immediately in front of the lens.
const {PI,cos,sin}=Math;
let branch;
function garland(){
  if(branch)return branch;
  branch=new OffscreenCanvas(540,1300);
  const b=branch.getContext('2d');
  b.scale(2,2);b.lineCap='round';
  for(let j=0;j<53;j++){
    const y=j*12+8,x=61+37*sin(j*.17);
    for(const d of [-1,1]){
      b.beginPath();b.moveTo(x,y);b.lineTo(x+d*(62+22*sin(j*7)),y-52+15*cos(j*3));
      b.strokeStyle=['#22483c','#435d38','#15382d','#206051'][j%4];b.lineWidth=22;b.stroke()
    }
    if(j%6===0){
      b.fillStyle=j%12?'#c0442e':'#fab547';b.beginPath();b.arc(x+35,y,32,0,2*PI);b.fill();
      b.fillStyle='#ffe49d';b.beginPath();b.arc(x+46,y-16,10,0,2*PI);b.fill()
    }
  }
  const soft=new OffscreenCanvas(540,1300),c=soft.getContext('2d');
  c.filter='blur(19px)';c.drawImage(branch,0,0);branch=soft;return soft
}
const trim=new Set(['feast','empty','ham','food','years','call','smile','look','shoes','walk','candle','please','dawn','dec','china','clock','shield','visitor','home','question']);
const pure=new Set(['feast','empty','food','china','visitor','home','question','dawn']);
export function foreground(g,{t,u,key},shot){
  const near=pure.has(key);
  const dir=shot.a%3?1:-1;
  const drift=(u-.5)*dir;
  g.save();
  if(trim.has(key)){
    g.save();
    const onRight=['shoes','walk','food','china','candle','smile','home','look'].includes(key);
    g.translate(onRight?540:0,0);
    if(onRight)g.scale(-1,1);
    g.translate((near?-66:-104)+55*sin(PI*drift),-205+440*drift);
    g.rotate(-.12+.24*drift);g.globalAlpha=near?.81:.56;
    g.drawImage(garland(),-67,0,338,812);g.restore()
  }
  // Different focus distances give the passing practical lights distinct speeds.
  for(let i=0;i<12;i++){
    const right=i%2;
    const speed=133+(i%4)*57;
    const depth=(i%5+1)/5;
    const a=(i*521+shot.a*.73+drift*speed+1094)%1094;
    const x=(right?540:0)+(right?-1:1)*((near?43:11)+52*cos(i*17+drift*3.4));
    const y=a-68;
    const r=(14+depth*37)*(near?1:.77);
    const power=Math.max(0,Math.min(1,(a-5)/85,(1088-a)/85));
    g.globalAlpha=(near?.29:.16)*power*(.68+.32*cos(t*2+i));
    const color=['#fff2bd','#ffba59','#de775b','#ffc976'][i%4];
    const gr=g.createRadialGradient(x,y,r*.57,x,y,r*1.33);
    gr.addColorStop(0,color);gr.addColorStop(.48,color+'c7');gr.addColorStop(1,color+'00');
    g.fillStyle=gr;g.fillRect(x-r*1.4,y-r*1.4,r*2.8,r*2.8)
  }
  g.restore()
}
