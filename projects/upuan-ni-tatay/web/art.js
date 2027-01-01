import {rick, drawJosh} from './toon.js';
import {CAST} from '../upuan-ni-tatay_cast.js';

export const ink='#281b20', cream='#fff2ce', gold='#ffcd69';
export function illustrator(g,act=null) {
  const move=(x,y,k,rot,fn)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);fn();g.restore()};
  const paint=(fill,stroke,w)=>{
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  };
  const box=(x,y,w,h,r,fill,stroke,l=3)=>{
    g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,stroke,l)
  };
  const clip=(x,y,w,h,r,fn)=>{
    g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();fn();g.restore()
  };
  const oval=(x,y,a,b,c,edge,w=3,r=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);paint(c,edge,w)
  };
  const line=(points,c=ink,w=4)=>{
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));paint(null,c,w)
  };
  const arc=(x,y,dx,dy,ex,ey,c,w)=>{
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(dx,dy,ex,ey);paint(null,c,w)
  };
  const glow=(x,y,r,c)=>{
    const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');
    oval(x,y,r,r,gr)
  };
  const tint=(a,b)=>{
    const gr=g.createLinearGradient(0,0,0,960);gr.addColorStop(0,a);gr.addColorStop(1,b);box(0,0,540,960,0,gr)
  };
  const label=(str,x,y,size,c=cream,max=490,stroke=null,width=4)=>{
    g.font=size+'px "Lilita One"';g.textAlign='center';g.textBaseline='middle';
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.strokeText(str,x,y,max)}
    g.fillStyle=c;g.fillText(str,x,y,max)
  };
  const star=(x,y,r,c)=>{
    g.beginPath();for(let i=0;i<10;i++){
      const a=i*Math.PI/5,d=i%2?r*.45:r;g.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d)
    }g.closePath();paint(c);
  };
  const shade=(x,y,s)=>oval(x,y,s*77,s*13,'#25141c57');
  // The anchoring point is the head centre, regardless of seated/standing pose.
  const person=(key,x,y,k,expr='hope',opts={})=>{
    const pivot=opts.pose==='sit'?(key==='isko'?232:287):(key==='isko'?407:542);
    if(act && !opts.still)({x,y,k,expr,opts}=act.pose(key,x,y,k,expr,opts,pivot));
    if(!opts.pose&&!opts.crop)shade(x,y+pivot*k,k);
    move(x,y+pivot*k,k,0,()=>rick(g,CAST[key],{expr,weight:1.1,...opts}));
  };
  const host=(x,y,k,expr,R,L='hang')=>{
    shade(x,y,k*1.25);
    move(x,y,k,0,()=>drawJosh(g,{expr,R,L,headTilt:expr==='wink'?2:-2, wavePhase:.48,...act?.host()}));
  };
  const arm=(p,q,r)=>({points:[p,q,r],front:true});
  const hand=(x,y,x2,y2,s=1)=>{
    arc(x,y,(x+x2)/2,(y+y2)/2+20*s,x2,y2,ink,16*s);
    oval(x2,y2,15*s,14*s,ink)
  };
  const flame=(x,y,k=1)=>move(x,y,k,0,()=>{
    if(act){g.rotate(.16*Math.sin(act.t*9)+.04*Math.sin(act.t*26));g.scale(1,1+.105*Math.sin(act.t*12)+.06*Math.sin(act.t*19))}
    glow(0,-6,90,'#ff9e4090');glow(0,-6,39,'#ffc451ba');
    g.beginPath();g.moveTo(1,-27);g.bezierCurveTo(-6,-15,-17,6,-1,6);g.bezierCurveTo(17,6,7,-14,1,-27);paint('#ffb32b');
    oval(0,-3,5,9,'#fffadb')
  });
  const candle=(x,y,k=1)=>move(x,y,k,0,()=>{
    box(-10,-67,20,92,6,'#f7bc57',ink,4);box(-8,-65,9,85,4,'#fff5c3');
    oval(0,-6,31,6,'#f8d7a4',ink,3);line([[0,-67],[0,-77]],ink,3);
    line([[-6,-65],[-5,-47]],'#fff9dc',5);flame(0,-80,.94)
  });
  const shoes=(x,y,k=1,placing=false)=>move(x,y,k,0,()=>{
    const drift=act?.slipper();
    for(const s of [-1,1])move(36*s+(s>0&&drift?drift.x:0),
      s>0&&drift?drift.y:((s===1&&placing)?-10:0),1,s>0&&drift?drift.r:((s===1&&placing)?.26:.07*s),()=>{
      oval(0,10,32,45,'#361b205d');
      box(-27,-38,54,87,24,'#273039',ink,3);
      box(-27,-45,54,87,24,'#417473',ink,3);
      box(-21,-39,42,75,19,'#599492','#8bb2a8',2);
      for(let i=0;i<4;i++)line([[-10,17+3*i],[10,17+3*i]],'#326565',1);
      for(const d of [-1,1]){
        arc(0,-26,d*16,-27,24*d,5,ink,11);
        arc(0,-26,d*16,-27,24*d,5,'#efa13e',6)
      }oval(0,-25,4,3,'#ffe798')
    })
  });
  const plate=(x,y,k=1)=>move(x,y,k,0,()=>{
    oval(0,6,102,33,'#c7a586',ink,3);oval(0,-2,105,35,'#fff4dc',ink,3);
    oval(0,-3,96,28,'#fffaf2','#d8a46b',2);
    oval(0,0,79,21,'#f3dfc9','#dbb58e',1.5);oval(0,2,77,19,'#fff7e6')
  });
  const photo=(x,y,k=1,angle=0,mourning=false)=>move(x,y,k,angle,()=>{
    box(-96,-111,208,246,7,'#28162360');
    box(-103,-122,206,244,6,'#7a3722',ink,6);box(-96,-115,192,230,3,'#b86135',gold,3);
    box(-88,-107,176,214,1,'#ffecd0',ink,2);
    clip(-79,-98,158,196,1,()=>{
      box(-80,-100,160,206,0,'#418987'); glow(0,-20,134,'#efedb8cb');
      person('domeng',0,-17,.64,'smile',{headTilt:-4,look:.25,still:true});
      const d=act?act.reflection():0;line([[-78+d,30],[41+d,-111]],'#fff9ed19',28)
    });
    if(mourning){g.globalAlpha*=act?act.ribbon():1;line([[23,-109],[91,-40]],'#231d23',16)}
  });
  const skyline=()=>{
    box(-140,-258,280,516,8,'#49798a');glow(-73,-47,196,'#ffd293aa');
    oval(-78,-72,28,28,'#ffdd99');
    for(let i=0;i<14;i++){
      let h=(i*23)%75;
      box(-140+i*21,37-h,22,170,2,'#264554');
      for(let j=0;j<3;j++)box(-136+i*21,46-h+j*17,5,7,1,'#eaba72')
    }
    box(56,-81,35,159,3,'#274456');oval(73,-56,12,18,'#648593');
    line([[-128,85],[128,85]],'#1c343c',12)
  };
  const phone=(x,y,k=1,angle=0,mode='call')=>move(x,y,k,angle,()=>{
    box(-142,-242,294,507,39,'#24192366');
    box(-146,-255,292,510,39,'#596068',ink,8);
    clip(-137,-246,274,492,29,()=>{
      if(mode==='ring'||mode==='agency'){
        box(-140,-250,280,505,0,'#11323e');glow(0,-83,210,'#3e9388a5');
        if(act)oval(0,-82,68+7*Math.sin(act.t*9),68+7*Math.sin(act.t*9),null,'#9fdabc88',2);
        oval(0,-82,60,60,'#315c62','#98b8a9',2);
        box(-25,-101,50,43,3,'#fff3ce');box(-34,-64,68,7,2,'#fff3ce');
        for(let i=-1;i<2;i++)for(let j=0;j<2;j++)box(i*13-4,-93+j*13,8,8,1,'#24515c');
        label((mode==='agency'&&(!act||act.t>=69.565))?'AGENCY':'•••',0,19,39,'#fff8e1');
        label('12:00 AM',0,-187,17);
        label('Papasok na tawag',0,62,17,'#b6d5cc');
      }else{
        skyline();person('domeng',0,-24,.87,mode==='talk'?'grin':'hope',
          {R:mode==='talk'?'hold':'wave',headTilt:-5,look:-.3});
        box(-134,121,268,137,0,'#11282dbb');
        label('Tatay',0,-179,27,'white',160,ink,4);
        if(mode==='call'){
          clip(-125,-149,65,95,8,()=>{
            box(-125,-149,65,95,0,'#b05c3f');person('isko',-93,-108,.258,'smile')
          })
        }
      }
      for(const d of [-1,1])move(d*67,180,1,d===1?-.84:.01,()=>{
        oval(0,0,30,30,d>0?'#2dc580':'#e74d43');
        arc(-14,1,0,-10,14,1,'white',5);oval(-13,3,5,4,'white');oval(13,3,5,4,'white')
      });
      line([[-42,231],[42,231]],'#fffbe6',4)
    });box(-34,-235,68,11,6,'#111820')
  });
  const clock=(x,y,k)=>move(x,y,k,0,()=>{
    oval(0,12,145,145,'#2114185c');
    oval(0,0,144,144,'#985037',ink,7);oval(0,0,128,128,'#fff0c5','#df994f',5);
    for(let i=0;i<60;i++)move(0,0,1,i*Math.PI/30,()=>{
      line([[0,-117],[0,i%5===0?-104:-113]],ink,i%5===0?4:1.6)
    });
    for(let i=1;i<=12;i++)label(i+'',86*Math.sin(i*Math.PI/6),-86*Math.cos(i*Math.PI/6),24,ink);
    line([[0,-106],[0,16]],ink,7);line([[0,3],[-2,-60]],ink,10);
    move(0,0,1,act?act.tick():.094,()=>line([[0,18],[0,-107]],'#b73725',3));oval(0,0,8,8,'#b7362d',ink,3)
  });
  const calendar=(x,y,k,jan=false)=>move(x,y,k,jan?.07:-.06,()=>{
    for(let i=3;i>=0;i--)box(-134+i*2,-123+i*5,268,240,9,'#fff4d8',ink,3);
    box(-134,-123,268,69,8,jan?'#20515a':'#a73635',ink,3);
    label(jan?'ENERO':'DISYEMBRE',0,-84,30,'white');
    for(let i=-2;i<=2;i++)box(49*i-6,-135,12,30,6,'#f3bb6b',ink,3);
    if(jan){
      star(0,33,38,'#bdaa8a');return;
    }
    for(let n=1;n<32;n++){
      const a=-101+((n-1)%7)*34,b=-31+Math.floor((n-1)/7)*31;
      label(n+'',a,b,17,ink);
      const day=act?act.december():25;
      const part=Math.max(0,Math.min(1,day-n));
      if(n<24&&part>0)line([[a+9,b-8],[a+9-18*part,b-8+15*part]],'#b43434',2.6);
      if(n===24&&part>0){g.beginPath();g.ellipse(a,b,16,15,0,-1.6,-1.6+6.28*part);paint(null,'#b43434',4)}
    }
  });
  const helmet=(x,y,k,r)=>move(x,y,k,r,()=>{
    oval(0,44,128,28,'#18121677');
    g.beginPath();g.moveTo(-99,24);g.quadraticCurveTo(-96,-86,6,-84);g.quadraticCurveTo(96,-82,98,25);
    paint('#df9432',ink,6);
    arc(-71,-25,-45,-76,12,-65,'#ffd477',14);
    arc(44,-69,86,-48,87,10,'#9d5027',8);
    box(-15,-88,30,87,9,'#ffbc51',ink,4);
    box(-103,-5,208,32,6,'#ffbe46',ink,5);
    box(-133,20,235,21,8,'#f8a42f',ink,5);
    box(-78,0,108,18,4,'#fff2c6');
    label('DOMENG',-24,10,14,ink);
  });
  const envelope=(x,y,k,rot)=>move(x,y,k,rot,()=>{
    box(-100,-60,200,120,5,'#ffd699',ink,5);
    line([[-97,56],[1,-13],[97,56]],'#b07b59',3);
    g.beginPath();g.moveTo(-98,-58);g.lineTo(1,22);g.lineTo(98,-58);paint('#fff1c9',ink,4);
    oval(0,19,12,12,'#ac4234',ink,3)
  });
  return {move,box,clip,oval,line,arc,glow,tint,label,star,shade,person,host,arm,hand,flame,candle,shoes,plate,photo,phone,clock,calendar,helmet,envelope};
}
