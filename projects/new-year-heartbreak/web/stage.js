import {rick,drawJosh} from './toon.js';
import {CAST} from '../new-year-heartbreak_cast.js';
import {drawPhone} from './phone.js';
const {min,max,floor,sin,cos,PI}=Math, tau=PI*2;
export const clamp=x=>min(1,max(0,x));
export const ease=x=>clamp(x)**2*(3-2*clamp(x));
const ink='#23191e',gold='#ffda84',cream='#fff2cf';
export function stage(g){
  const move=(x,y,r,k,fn)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore()};
  const paint=(c,b,w)=>{if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}};
  const rect=(x,y,w,h,c,r=0,b,l=2)=>{g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,l)};
  const dot=(x,y,w,h,c,b,l=2)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,tau);paint(c,b,l)};
  const path=(pts,c,w=4,fill=null)=>{g.beginPath();for(const p of pts)g.lineTo(...p);paint(fill,c,w)};
  const label=(txt,x,y,size,color=cream,width=460)=>{
    g.textBaseline='middle';g.textAlign='center';g.font=size+'px "Lilita One"';
    g.fillStyle=color;g.fillText(txt,x,y,width)
  };
  const glow=(x,y,r,c)=>{
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,r,grad)
  };
  const star=(x,y,r,c=cream)=>{
    const p=Array.from({length:8},(_,i)=>[x+cos(i*PI/4)*r*(i%2?.25:.71),y+sin(i*PI/4)*r*(i%2?.25:1)]);
    path([...p,p[0]],null,0,c)
  };
  function burst(x,y,r,t,c='#ffac6a',seed=1){
    const phase=.52+.33*sin(t*2.7+seed);
    move(x,y,seed*.031,r*(.82+.35*phase),()=>{
      g.globalCompositeOperation='screen';
      glow(0,0,1.32,c+'6b');glow(0,0,.42,c+'de');
      for(let i=0;i<94;i++){
        const a=i*2.4+seed*.71,q=.59+.41*sin(157.99*i+seed),v=cos(a)*q,w=sin(a)*q;
        const point=d=>[v*d,w*d+d*d*.32*phase];
        const bright=i%4===0;
        path([point(.22),point(.52),point(.76),point(.89)],c+(bright?'f1':'9c'),bright?.014:.009);
        const [u,b]=point(.94);dot(u,b,.012,.012,cream);
        if(i%5===0)star(...point(1.14),.017+.03*q,c)
      }
      glow(0,0,.2,'#ffdfa1eb');star(0,0,.092,'#fff9e3')
    });
  }
  function confetti(t,count=42){
    for(let j=1;j<=count;j++){
      const x=(j*123.414+t*4+sin(t+j)*35)%562-9,y=(j*83.37+(t+7)*(39+j%7*10))%1034-32;
      move(x,y,j+t*2.7,1+.45*sin(t*4-j),()=>rect(0,0,4,10,[gold,'#fff7d7','#fc7c88','#83edda'][j%4],1))
    }
  }
  const dust=(t,front=false)=>{
    for(let i=0;i<36;i++){
      const x=(i*127.34+21*cos(t*.79+i))%570-7,y=(i*139.7+1070-t*(3+i%6))%1030;
      if(front){if(x<78||x>470)dot(x,y,6+i%18,6+i%18,['#ffc67838','#ff829129','#9cf5ff28'][i%3])}
      else dot(x,y,.85+i%3,.85+i%3,'#ffddb762')
    }
  };
  function clock(t){
    move(270,421+.9*sin(t),0,1,()=>{
      glow(0,10,299,'#121129bb');dot(0,10,190,190,'#292033','#18142a',8);
      dot(0,0,188,188,'#b34339','#ffb155',5);dot(0,0,175,175,cream,'#692a39',6);
      dot(0,0,161,161,null,'#eab676',2);
      for(let i=1;i<=60;i++){
        let a=i*tau/60,x=sin(a),y=-cos(a);
        path([[x*161,y*161],[x*155,y*155]],ink,i%5===0?4:1.7);
        if(i%5===0)label(String(i/5),x*133,y*133,35,'#3f2941');
      }
      label('QUARTZ',0,74,13,'#9d5554');
      const p=ease((t-6.37)/.85);
      for(const [len,ang,w,col] of [[90,-.02,12,ink],[117,-.11*(1-p),7,'#48283b'],[143,-.28*(1-p),3,'#db4743']])
        path([[0,24],[sin(ang)*len,-cos(ang)*len]],col,w);
      dot(0,0,11,11,gold,ink,3)
    })
  }
  function horn(x,y,k,angle){
    move(x,y,angle,k,()=>{
      path([[0,-7],[114,-31],[114,31],[0,7],[0,-7]],ink,5,'#ffb73d');
      for(let i=0;i<3;i++)path([[21+i*27,-9-i*4],[14+i*27,7+i*5]],i%2?'#e5465b':'#18aaad',10);
      dot(114,0,11,33,'#d93950',ink,4);dot(116,0,6,25,'#772d43');
      rect(-31,-7,38,14,'#8ce5c8',4,ink,4)
    })
  }
  function actor(x,y,k,expr,o={},t=0){
    const {id='rhea',tilt=0,look=0,phone=false,hand=[97,149],hornAngle=null,
      L='hang',R='hang',bracelet=false,blink=false}=o;
    const sway=sin(t*2.23)*1.6, head=tilt+sin(t*2.73)*1.45;
    const [hx,hy]=hand;
    const phoneArm={front:true,points:[[55,-428],[81,-330],[hx,hy-542]]};
    const partyArm={front:true,points:[[-56,-428],[-104,-373],[-129,-441]]};
    move(x,y+sway,0,k,()=>{
      const d=g.tearDrop,old=g.hairSway;
      g.hairSway=sin(2.8*t)*3.5;g.tearDrop=o.drop??1;
      // A cheek-lit edge separates the silhouette from the night.
      g.save();g.translate(0,542);g.shadowBlur=6*k;g.shadowColor='#ffab7668';
      rick(g,CAST[id],{L:hornAngle===null?L:partyArm,R:phone?phoneArm:o.wave?{points:[[55,-428],[58,-420],[57,-415]],front:false}:R,headTilt:head,weight:1.06,expr,blink,look,...o.rig});
      g.restore();g.hairSway=old;g.tearDrop=d;
      if(phone){
        glow(hx-14,hy-33,151,'#70eaff47');
        drawPhone(g,hx-5,hy-23,.184,-.09+sin(t*3)*.052,{mode:'back',t});
        dot(hx+3,hy+6,11,10,ink);
        if(bracelet){path([[hx-13,hy+5],[hx-4,hy+12]],gold,4);star(hx-11,hy+12,6,gold)}
      }
      if(o.wave){
        const side=o.wave,sw=sin(t*7.2);
        const x=side*(146+11*sw),y=-16+sin(3.1*t)*13;
        const arm=[[side*65,131],[side*148,102],[x,y]];
        path(arm,'#ffb38291',16);path(arm,ink,12);dot(x,y,11,11,ink);
        for(let j=0;j<2;j++)path([[x+side*(16+j*11),y-34],[x+side*(24+j*11),y-16],[x+side*(26+j*11),y-2]],gold,4)
      }
      if(hornAngle!==null){horn(-129,101,1,hornAngle);dot(-129,101,11,11,ink)}
    })
  }
  function host(x,y,k,expr,L,R,t,v){
    dot(x,y+3,k*113,k*19,'#2514235a');
    move(x,y,0,k,()=>drawJosh(g,{expr,R,L,headTilt:sin(t*2)*3,wavePhase:.28*sin(t*7),talk:v*.76,viseme:'ah',bob:sin(t*5)*2}))
  }
  function calendar(page,offset){
    const months=['ENERO','PEBRERO','MARSO','ABRIL','MAYO','HUNYO','HULYO','AGOSTO','SETYEMBRE','OKTUBRE','NOBYEMBRE','DISYEMBRE'];
    move(270,440,-.09+.032*offset,1,()=>{
      rect(-207,-214,416,460,'#28162d99',21);
      for(let j=3;j>=0;j--){
        move(-j*3,j*6,j*.055,1,()=>rect(-207,-230,414,447,'#fff2d6',17,'#aa7958',3));
      }
      rect(-207,-233,414,99,'#b93148',13);rect(-207,-168,414,35,'#b93148');
      for(let x=-160;x<=160;x+=40){dot(x,-210,8,8,'#631931');rect(x-5,-259,10,55,gold,5,ink,2)}
      label(months[page],-30,-169,33,cream,294);label('2026',151,-170,24,gold);
      for(let i=0;i<7;i++)label('L M M H B S L'.split(' ')[i],i*52-156,-95,20,'#b5504f');
      const date=new Date(Date.UTC(2026,page,1)),start=(date.getUTCDay()+6)%7,days=new Date(Date.UTC(2026,page+1,0)).getUTCDate();
      for(let i=0;i<days;i++){
        const j=start+i,x=j%7*52-156,y=floor(j/7)*46-43;
        label(String(i+1),x,y,24,j%7===6?'#ba2c47':'#27213d');
        if(i===days-1&&page===11)dot(x,y,21,19,null,'#d54641',4);
        else if(i<16+offset*20)path([[x-17,y+13],[x+11,y-13]],'#ab2759a0',3)
      }
    })
  }
  return {move,path,dot,rect,label,star,glow,burst,clock,confetti,actor,host,dust,calendar};
}
