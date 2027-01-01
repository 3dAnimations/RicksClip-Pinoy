import {rick,drawJosh} from './toon.js';
import {CAST} from '../new-year-heartbreak_cast.js';
const {sin,cos,PI}=Math;
const milk='#fff1d6',gold='#ffcf60',ink='#271a36';
function illustration(g){
  const shift=(x,y,k,r,fn)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore()};
  const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()};
  const rect=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  function text(s,x,y,size,c=milk,width=484,stroke=0,font='Lilita One'){
    g.font=(font==='sans-serif'?'bold ':'')+size+'px "'+font+'"';
    g.textAlign='center';g.textBaseline='middle';
    if(stroke){g.lineWidth=stroke;g.strokeStyle=ink;g.strokeText(s,x,y,width)}
    g.fillStyle=c;g.fillText(s,x,y,width)
  }
  function star(x,y,r,c){
    g.beginPath();for(let i=0;i<8;i++){let d=i%2?r*.29:r;g.lineTo(x+d*.78*cos(i*PI/4),y+d*sin(i*PI/4))}g.closePath();g.fillStyle=c;g.fill()
  }
  function glow(x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
    oval(x,y,r,r,grad)
  }
  function burst(x,y,r,c){
    shift(x,y,r,0,()=>{
      glow(0,0,1.39,c+'4b');
      for(let j=0;j<42;j++){
        let a=j*2*PI/42+.018*sin(713*j),d=.54+.47*(.5+.5*cos(427*j)),u=d*cos(a),v=d*sin(a);
        g.strokeStyle=c+(j%2?'eb':'92');g.lineWidth=.012;
        g.beginPath();g.moveTo(.08*u,.08*v);g.quadraticCurveTo(.61*u,.61*v-.05,.9*u,.9*v+.15*d);g.stroke();
        oval(u,v+.21*d,.014,.015,milk);
        if(j%3===0)star(u*1.19,v*1.2+.28*d,.055,c);
      }
      glow(0,0,.38,c+'d9');star(0,0,.18,'#fffcdd');
    })
  }
  const sky=()=>{
    const grad=g.createLinearGradient(0,0,0,600);
    for(let [x,c] of [[0,'#121637'],[.38,'#33245f'],[.7,'#975080'],[.96,'#fb9972'],[1,'#ffc676']])grad.addColorStop(x,c);
    rect(0,0,540,960,grad);
    glow(210,368,261,'#f67e8739');glow(505,275,270,'#269fe244');
    for(let j=0;j<160;j++){
      const x=(487*j+13)%543, y=(j*j*3+j*97)%513;
      if(j%10===0)star(x,y,j%3?4:7,gold);
      else oval(x,y,1,1,j%3?'#fff0cd94':'#fc817e')
    }
    burst(32,201,111,'#ff905f');burst(493,185,106,'#ffce67');burst(368,240,55,'#96d2eb');
    for(let i=0;i<2;i++){
      for(let j=0;j<22;j++){
        const x=26*j-12*i,y=476+i*83-86*cos(j*23+i*3);
        rect(x,y,28,315,i?'#251e42':'#58345d');
        if(j%4===2)rect(x+9,y-18,3,20,'#59324f');
        for(let w=0;w<14;w++){
          if(sin(w*41+j*31)<0)continue;
          rect(x+5+6*(w%3),y+5+10*Math.floor(w/3),3,6,j%3?'#ffbb75':'#ffdfba')
        }
      }
    }
  };
  const mini=(g,x,y)=>{
    shift(x-7,y-24,1,-.14,()=>{
      rect(-25,-50,50,98,'#21182b',9);rect(-21,-46,42,90,'#2d8586',6);rect(-19,-44,37,85,'#16414f',5);
      rect(-16,-40,19,22,'#367681',4);
      for(let [u,v] of [[-11,-34],[-3,-26],[-11,-24]])oval(u,v,3.5,3.5,ink);
      oval(1,6,10,11,gold);oval(5,2,10,10,'#16414f');star(8,4,4,milk)
    })
  };
  const actor=(id,x,head,scale,opts={})=>{
    shift(x,head+542*scale,scale,0,()=>{
      const {propR,...pose}=opts;
      rick(g,CAST[id],{weight:1.07,...pose});
      if(propR===mini) {
        const [u,v]=pose.R.points[2];
        mini(g,u,v);oval(u+4,v+4,11,10,'#24191c')
      }
    })
  };
  const phonePose={points:[[58,-428],[81,-331],[106,-392]],front:true};
  const lineup=()=>{
    sky();
    // Display lettering with a dimensional offset and a thin keyline.
    text('01 / 01',270,53,31,gold);star(199,52,6,gold);star(341,52,6,gold);
    text('’Di Pa Rin Tayo',270,120,70,'#a42851',477,10);
    text('’Di Pa Rin Tayo',270,113,70,milk,477,6);
    const floor=g.createLinearGradient(0,526,0,682);floor.addColorStop(0,'#ce6684');floor.addColorStop(.2,'#693c65');floor.addColorStop(1,'#221b42');
    rect(0,528,540,172,floor);
    for(let j=0;j<59;j++){
      let x=(j*53+8)%540,y=533+(j*139)%62;
      shift(x,y,1,j*7,()=>rect(0,0,2+j%3,4+j%5,['#ffc84f','#f68b84','#ffc6d8','#9fbac7'][j%4],1))
    }
    glow(264,423,200,'#ffcc7d89');
    for(let x of [94,268,441])oval(x,x===268?604:572,57,8,'#1c12249a');
    actor('bianca',94,307,.489,{L:'hip',R:'hold',look:.68,expr:'cheer',headTilt:3});
    shift(441,573,.504,0,()=>drawJosh(g,{expr:'smile',L:'pocket',R:'hang',wavePhase:1.27,headTilt:-4}));
    actor('rhea',268,248,.655,{R:phonePose,propR:mini,L:'hold',expr:'hope',headTilt:6,look:.8});
    for(const [x,name,role] of [[96,'Bianca','Kaibigan'],[263,'Rhea','Bida'],[441,'Josh','Tagapagsalaysay']]){
      text(name,x,630,32,x===270?gold:milk,165,4);
      text(role,x,658,14,'#f3c8cf',164,0,'sans-serif')
    }
    rect(0,689,540,271,'#fce8c7');
    rect(0,683,540,6,gold);
    text('Sa isang “Happy New Year”',270,722,27,'#422344',465);
    const faces=[['still',.6,-6,'Gulat'],['hope',1,7,'Pag-asa'],['ache',-.25,3,'Sakit'],['quiet',0,-6,'Pagbitaw']];
    faces.forEach(([expr,look,headTilt,word],i)=>{
      const x=75+i*130;
      oval(x,826,58,67,['#f8ad78','#f49182','#8983bc','#64b0b2'][i]);
      g.save();g.beginPath();g.ellipse(x,826,58,67,0,0,PI*2);g.clip();
      actor('rhea',x,825,.46,{expr,look,headTilt});g.restore();
      text(word,x,917,19,ink,119)
    })
  };
  function study(){
    sky();
    text('Rhea',270,66,60,milk,430,5);
    text('Ang mga sagot na binura niya',270,119,21,gold,440);
    rect(0,155,540,805,'#191831');
    for(const [i,c,expr,tilt,look,label,L,R,h] of [
      [0,'#fdc075','still',5,.95,'Napatingin','hang',phonePose,true],
      [1,'#fa8f88','hope',-3,.68,'Ngumiti','hold',phonePose,true],
      [2,'#9991d7','ache',8,.88,'Nasaktan','hold',phonePose,true],
      [3,'#65b4b1','quiet',-7,0,'Bumitaw','cross','hold',false]
    ]){
      const x=i%2*264+16,y=169+392*Math.floor(i/2);
      g.save();g.beginPath();g.roundRect(x,y,244,379,19);g.clip();
      rect(x,y,244,379,c);glow(x+112,y+120,156,'#fff3c89c');
      for(let k=0;k<11;k++)star(x+(k*66)%233,y+32+(k*31)%320,k%3?4:9,'#fff3ccad');
      actor('rhea',x+117+(i===3?5:0),y+123,.785,{expr,look,headTilt:tilt,L,R,propR:h?mini:null});
      rect(x,y+330,244,49,'#2b2145');text(label,x+122,y+354,21,milk,223);
      g.restore()
    }
  }
  return {lineup,study}
}
export async function setup(){
  document.fonts.add(await new FontFace('Lilita One','url('+new URL('../../../tools/fonts/LilitaOne.ttf',import.meta.url).href+')').load());
  return async (id,mime="png")=>{
    const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;
    const g=cv.getContext('2d',{alpha:false});g.lineCap=g.lineJoin='round';g.scale(2,2);
    const a=illustration(g);
    if(id==='Cast')a.lineup();
    else if(id==='Rhea')a.study();
    else if(id==='Phone')(await import('./phone.js')).phoneSheet(g);
    else throw Error('Unknown design sheet '+id);
    return cv.toDataURL('image/'+mime,.94).split(',')[1]
  }
}
