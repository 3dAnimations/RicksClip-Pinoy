import {stage,ease,clamp} from './stage.js';
import {drawPhone} from './phone.js';
import {insert} from './inserts.js';
const {sin,cos,min,max,PI}=Math;
const ice='#82daf9',pear='#ffe68c',rose='#ff7087';
export async function board(plan,envelope){
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;
  const g=cv.getContext('2d',{alpha:false});
  const plates={};
  await Promise.all(['mesa','sala','bintana','roof','araw','desk','coffee'].map(async key=>{
    const im=new Image();im.src=new URL('../renders/sets/'+key+'.jpg',import.meta.url);
    await im.decode();plates[key]=im;
  }));
  const {move,rect,path,dot,star,label,glow,burst,clock,confetti,actor,host,dust,calendar}=stage(g);
  const shots=plan.shots,panels=plan.panels;
  function frame(f){
    if(!Number.isInteger(f)||f<0||f>=plan.total)throw Error('Frame out of bounds '+f);
    const s=shots.findLast(s=>s.a<=f);
    const t=f/30,u=(f-s.a)/(s.b-s.a),q=ease(u),local=(f-s.a)/30;
    const v=envelope[f]||0;
    const room=(key,k=1,cx=270,cy=480,blur=0,opacity=.09,show=true)=>{
      g.save();
      const d=2*blur;
      const left=min(0,max(540*(1-k),270-k*cx)),top=min(0,max(960*(1-k),480-k*cy));
      g.translate(left,top);g.scale(k,k);
      g.save();
      if(blur>0)g.filter='blur('+blur+'px)';
      g.drawImage(plates[key],-d,-d,540+2*d,960+2*d);g.restore();
      if(show&&['roof','sala','mesa','bintana'].includes(key)){
        const fires={roof:[[108,210,110,rose],[361,233,137,pear],[225,307,51,ice]],
          sala:[[216,341,55,ice],[358,336,69,rose]],
          mesa:[[171,196,72,rose],[367,171,96,pear],[237,130,42,ice]],
          bintana:[[167,441,66,ice],[354,396,100,pear]]};
        let j=0;
        for(const [x,y,r,c] of fires[key]){
          g.save();if(blur)g.globalAlpha=.62;burst(x,y,r,t,c,++j*1.91);g.restore();
        }
      }
      g.restore();
      if(opacity)rect(0,0,540,960,'rgba(15,9,41,'+opacity+')');
      dust(t);
    };
    const zoom=(k,x,y,fn,angle=0)=>move(270,480,angle,k,()=>{g.translate(-x,-y);fn()});
    const rhea=(x,y,k,expr,opts={})=>actor(x,y,k,expr,opts,t);
    const reaction=(mood,x=245,y=383,k=1.43,opts={})=>{
      room(opts.set||'bintana',opts.bgk||1.42,235+45*clamp(q),428,opts.blur||6,opts.dark||.25);
      glow(112,241,279,opts.glow||'#ff8b6852');
      rhea(x,y,k,mood,{phone:true,hand:[104,150],L:'hold',bracelet:true,tilt:5,look:.88,...opts});
    };
    const duo=(changed=false)=>{
      room('sala',1.02,270,480,0,.06);
      actor(141,405,.736,changed?'cheer':'spark',{id:'bianca',look:.78,tilt:-5+q*7,
        hornAngle:-1.94+q*.57,R:'hip',wave:0},t);
      rhea(375,375,.801,changed?'concern':'cheer',{L:'hold',wave:changed?0:1,look:changed?.67:-.68,
        phone:changed,tilt:changed?10:-7,hand:[85,168]});
      confetti(t,21)
    };
    function seated(close=false){
      const hand=close?[82,143]:[98,149];
      zoom(close?1.52:1,close?265:270,close?451:480,()=>{
        room('mesa',1,270,480,0,.08);
        g.save();g.beginPath();g.rect(0,0,540,604);g.clip();
        rhea(268,399,.91,close?'doubt':'tired',{tilt:close?6:10,look:close?1:.38,phone:true,hand,L:'hold'});
        g.restore();
        if(close){
          path([[209,524],[177,578],[211,624]],'#291c30',12);
          move(191,632,-.16,1,()=>{
            rect(-67,-54,134,107,'#603332',7,'#291c30',3);
            rect(-66,-57,130,105,'#fff4c7',6);rect(-66,-65,130,105,'#ba3750',6,'#442535',3);
            for(let i=-4;i<4;i++)rect(-71,12*i,14,6,pear,2);
            star(1,-14,22);label('2027',0,20,22,pear);dot(22,-50,10,10,'#291c30');
          })
        }
        for(const [x,y] of [[92,513],[119,555],[460,510]]){
          glow(x,y,46,'#ffb6636a');dot(x,y-2,2.1,6+2*sin(t*6+x),'#ffedab')
        }
      })
    }
    const pov=(type,o={},z=1,x=270,y=480,a=0)=>{
      room(type==='note'?'desk':'mesa',1.17,270,503,6,.28);
      zoom(z,x,y,()=>insert(g,type,local,o),a)
    };
    const onDesk=(mode,options,bright=false)=>{
      room(bright?'coffee':'desk',1,270,480,0,.03);
      const x=266+(s.key==='buzz'?sin(t*52)*5:0);
      g.save();g.shadowColor='#17132bea';g.shadowOffsetX=10;g.shadowOffsetY=21;g.shadowBlur=29;
      drawPhone(g,x,517,.786,.155,{mode,t,...options});g.restore();
      if(bright){
        move(x,517,.155,.786,()=>{
          rect(-139,-262,278,524,'#181629',33);
          const glass=g.createLinearGradient(-125,-237,140,251);glass.addColorStop(0,'#b8e0fc28');glass.addColorStop(.39,'#cfdbff16');glass.addColorStop(.4,'#100e251a');glass.addColorStop(1,'#0000001c');
          rect(-136,-257,272,514,glass,31);
        });
        for(let i=0;i<3;i++)path([[75+i*18,190],[82+i*18,167],[73+i*18,149],[84+i*18,119]],'#fff3ce74',4)
      }
    };
    function write(phrase,amount,eraser,z,y,angle){
      const n=Math.round(phrase.length*clamp(amount)),draft=phrase.slice(0,n);
      const key=eraser?'backspace':draft.slice(-1)||'h';
      pov('type',{draft,key,press:amount<=0||amount>=1?.08:.62+.34*cos(t*18),angle},z,270,y);
    }
    function hostShot(key){
      const data={host:[270,868,1.145,'smile','pocket','wave'],ask:[285,904,1.22,'curious','shrug','pocket'],
        reply:[277,1103,1.62,'think','cross','chin'],daily:[275,901,1.22,'grin','pocket','thumb'],follow:[270,868,1.145,'smile','pocket','wave']}[key];
      room('roof',key==='reply'?1.45:1.055,268,412,key==='reply'?8:1,.15);
      host(...data,t,v);confetti(t,13)
    }
    g.save();g.setTransform(2,0,0,2,0,0);g.lineCap='round';g.lineJoin='round';g.imageSmoothingQuality='high';
    g.fillStyle='#17132b';g.fillRect(0,0,540,960);
    switch(s.key){
      case 'host':case 'ask':case 'reply':case 'daily':case 'follow':hostShot(s.key);break;
      case 'party':duo();break;
      case 'premonition':
        reaction('still',259,381,1.66,{phone:false,look:.68,tilt:3,L:'hang',R:'hold',set:'sala'});confetti(t,12);break;
      case 'midnight':room('sala',1.5,292,365,11,.29);clock(t);break;
      case 'outside':room('roof',1.63,265,318,0,0,false);
        burst(127,321,141,t,rose,1.8);burst(361,196,165,t,pear,1.6);burst(334,443,99,t,ice,2.1);break;
      case 'flash':
        room('bintana',1.08,270,442,1,.03);
        rhea(191,512,1.305,'spark',{look:1,tilt:-8,L:'hold',R:'hip'});glow(427,303,339,'#ffc16654');break;
      case 'buzz':onDesk('lock',{notification:ease((t-13.69)/.29)});break;
      case 'hello':pov('lock',{notification:1},1.11,270,424);break;
      case 'kenji':reaction('still',233,391,1.26,{tilt:9,hand:[111,126]});break;
      case 'scroll':pov('seen',{seen:false,angle:.113},1.19,262,379);break;
      case 'exception':reaction('hope',246,353,1.65,{tilt:-4,hand:[85,153],set:'sala'});break;
      case 'draft':write('Happy New Year din.',(t-22.21)/1.64,false,1.12,468,-.065);break;
      case 'delete':write('Happy New Year din.',1-(t-24.55)/.85,true,1.64,523,.016);break;
      case 'retry':
        if(t<26.38)reaction('doubt',233,374,1.8,{hand:[89,109],tilt:3,look:.91,set:'bintana'});
        else write('Happy New Year',(t-25.73)/.68,false,1.22,483,.097);
        break;
      case 'erase':write('Happy New Year',1-(t-26.82)/.73,true,1.61,528,-.045);break;
      case 'calendar':room('desk',1,270,480,3,.13);calendar(Math.floor(5*q),q);break;
      case 'morning':onDesk('lock',{notification:0},true);break;
      case 'kumusta':
        room('araw',1,270,480,1,.05);rhea(253,377,.86,'doubt',{look:1,tilt:9,phone:true,L:'hip'});break;
      case 'rain':
        room('bintana',1.41,270,420,4,.29,false);rhea(302,424,1.3,'tired',{tilt:-10,look:-.64,L:'cross',R:'hold'});
        rect(0,0,540,960,'#2c417442');
        for(let j=0;j<130;j++){let x=(j*81.53)%590-30,y=(j*89.21+t*(150+j%8*31))%996-36;
          if(x>120&&x<463&&y>250&&y<542)continue;
          path([[x,y],[x-5,y+11+(j%3)*6]],'#c4e3ff83',1.3+j%3);dot(x-6,y+21,1.5,3,'#cfe8fe66')}
        break;
      case 'now':room('mesa',1,270,480,0,0);glow(418,197,346,'#ffac745a');confetti(t,24);break;
      case 'heart':
        pov('seen',{seen:false,angle:-.047},1.68,272,350);
        glow(399,460,86,'#f5456942');break;
      case 'falter':reaction('doubt',294,350,1.595,{look:.63,tilt:-8,hand:[74,165],set:'bintana',bgk:1.85});break;
      case 'year':room('desk',1.1,269,478,6,.14);zoom(1.18,270,473,()=>calendar(min(11,9+Math.round(q*4)),q),.22);break;
      case 'ache':reaction('ache',254,412,2.24,{drop:.04,tilt:5,hand:[84,178],set:'sala',dark:.45,glow:'#7cdcff44'});break;
      case 'noise':
        room('sala',1.47,253,329,4,.18);actor(246,411,1.17,'cheer',{id:'bianca',look:.98,tilt:-5,R:'hip',wave:1,hornAngle:-1.93},t);confetti(t,27);break;
      case 'apart':duo(true);break;
      case 'before':{
        room('roof',1.055,270,430,1,.06);
        glow(414,359,283,'#ffab6176');rhea(201+q*18,516-q*40,1.28,t<49.08?'still':'cheer',{tilt:-9+16*q,look:1,L:'hip',wave:1,R:'hang'});
        const digit=t<48.21?3:t<49.08?2:1;
        move(392,244,-.12,1,()=>{label(String(digit),0,7,140,'#8d2f43');label(String(digit),0,0,140,pear)});
        confetti(t,22);rect(0,0,540,960,'#fe9b3925');break;
      }
      case 'touch':case 'hold':{
        room('roof',1.3,270,408,4,.06);
        const hold=s.key==='hold';
        burst(242,231,197,t,'#ffb14a',.71);
        zoom(hold?1.275:1,270,452,()=>insert(g,'memory',t-49.98,{angle:hold?.085:-.135}));
        const intensity=.16+ease((t-51.86)/.57)*.57;
        rect(0,0,540,960,'rgba(255,190,96,'+intensity+')');break;
      }
      case 'instead':pov('seen',{seen:false,angle:.055},1.02,270,458);rect(0,0,540,960,'#394b9823');break;
      case 'alone':seated();break;
      case 'resolve':seated(true);break;
      case 'notebook':pov('note',{strike:0,angle:-.087});break;
      case 'forget':pov('note',{strike:0,angle:.053},1.32,277,424);break;
      case 'again':
        pov('lock',{notification:0,angle:.19},1.055,270,436);glow(113,101,445,'#ffbc6c94');confetti(t,8);break;
      case 'lookup':{
        const query='Kenji'.slice(0,1+Math.floor(4*q));pov('contacts',{query,key:query.slice(-1),press:.9,angle:.088},1.12,270,427);break;
      }
      case 'result':pov('contacts',{query:'Kenji',key:'i',press:.18,angle:-.03},1.4,270,383);break;
      case 'return':reaction('doubt',263,386,1.498,{tilt:-4,look:.8,hand:[91,167],set:'sala'});break;
      case 'choose':pov('note',{strike:ease((t-68.58)/1.06),angle:-.018},1.18,272,453);break;
      case 'pause':reaction('tired',252,397,1.78,{phone:false,L:'cross',R:'hold',tilt:10,dark:.44});break;
      case 'reflection':
        room('bintana',1.22,270,444,1,.11);rhea(359,538,1.19,'concern',{tilt:6,look:-1,L:'hold',R:'hang'});break;
      case 'want':reaction('concern',240,349,1.62,{hand:[93,114],tilt:6});break;
      case 'greeting':pov('seen',{seen:false,angle:.081},1.365,270,388);break;
      case 'sure':reaction('tired',283,409,1.335,{hand:[32,170],tilt:-8,set:'bintana',dark:.46,blur:11,look:-.73});break;
      case 'remember':reaction('ache',221,424,2.07,{drop:q,tilt:6,hand:[48,181],dark:.51,glow:'#596dcb71',blink:u>.88});break;
      case 'seen':pov('seen',{seen:t>=80.34,angle:-.027},t<80.34?1.092:1.43,270,384);break;
      case 'care':onDesk('back',{});break;
      case 'release':
        reaction(u<.34?'tired':u<.74?'quiet':'hope',275,392,1.88-.51*q,
          {tilt:8-13*q,phone:false,look:-.34,L:'hold',R:'hang',glow:'#ffad5754',dark:.35-.24*q,set:'roof',bgk:1.2});
        break;
      default:throw Error('No art direction for '+s.key)
    }
    dust(t,true);
    const vignette=g.createRadialGradient(270,428,206,270,446,619);
    vignette.addColorStop(0,'#170f2b00');vignette.addColorStop(1,'#120b265c');
    rect(0,0,540,960,vignette);g.restore();
    return cv;
  }
  return {frame,shots,panels}
}
