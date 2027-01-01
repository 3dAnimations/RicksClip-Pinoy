import {illustrator,ink,gold,cream} from './art.js';
import {shots,panels,TOTAL} from './timeline.js';

import {direction,ramp} from './acting.js';
import {lights} from './lights.js';
import {foreground} from './foreground.js';

export async function createFilm(words,castOnly=false,volume=null){
  const font=new URL('../../../tools/fonts/LilitaOne.ttf',import.meta.url);
  document.fonts.add(await new FontFace('Lilita One','url('+font.href+')').load());
  const bg={};
  await Promise.all((castOnly?['sala']:['sala','pinto','simbahan','eskinita','mesa','handa']).map(async key=>{
    const img=new Image();img.src=new URL('./bg/'+key+'.jpg',import.meta.url).href;
    await img.decode();bg[key]=img;
  }));
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.scale(2,2);g.lineJoin=g.lineCap='round';g.imageSmoothingQuality='high';
  const act=volume?direction(g,volume):null;
  const {sin,cos,PI}=Math;
  let roomInfo,exporting=false;
  const {move,box,clip,oval,line,arc,glow,tint,label,star,person,host,arm,hand,flame,candle,shoes,plate,photo,phone,clock,calendar,helmet,envelope}=illustrator(g,act);
  function room(name='sala',k=1,cx=270,cy=480,blur=0,dark=0){
    const left=Math.min(0,Math.max(540*(1-k),270-k*cx));
    const top=Math.min(0,Math.max(960*(1-k),480-k*cy));
    roomInfo={name,k,left,top,blur,dark};
    if(exporting){
      g.save();g.translate(left,top);g.scale(k,k);lights(g,name,act.t,blur);g.restore();
      return;
    }
    g.save();
    if(blur){
      g.filter='blur('+blur+'px)';
      g.drawImage(bg[name],left-2*blur,top-2*blur,540*k+4*blur,960*k+4*blur);
    }else g.drawImage(bg[name],left,top,540*k,960*k);
    g.restore();if(act){g.save();g.translate(left,top);g.scale(k,k);lights(g,name,act.t,blur);g.restore()}if(dark)tint('rgba(4,23,32,'+dark+')','rgba(35,15,30,'+dark+')')
  }
  function cast(){
    room('sala',1.07,270,500,7,.49);
    tint('#001b26aa','#08181bc7');
    arc(-42,3,260,104,590,3,'#543828',4);
    for(let i=0;i<15;i++){
      const x=8+37*i,y=16+40*Math.sin(i*Math.PI/14);
      glow(x,y,33,'#ffb65180');oval(x,y,4,6,i%3?'#ffe390':'#ff9475')
    }
    label('P A S K O N G   P I N O Y',270,92,14,gold);
    label('Ang Upuan ni Tatay',270,138,49,cream,477,ink,6);
    const card=(y,name,detail,tone,dir,action)=>{
      clip(25,y,490,213,18,()=>{
        box(25,y,490,213,18,tone);
        const x=dir?397:137;
        glow(x,y+115,160,'#ffe9b98c');oval(x,y+127,100,100,'#ffe8af26');
        star(x+82,y+45,11,'#fff4cedd');star(x-81,y+92,7,'#fff4cedd');
        action(x,y);
        const tx=dir?155:381;
        label(name,tx,y+83,34,cream,222,ink,3);
        line([[tx-23,y+110],[tx+23,y+110]],gold,2);
        label(detail,tx,y+136,17,'#fff6d6',219)
      });
      box(25,y,490,213,18,null,'#ffdf9c77',1.2)
    };
    card(191,'Aling Rosa','Ang ilaw ng tahanan','#803432',false,(x,y)=>person('rosa',x,y+94,.56,'hope',{R:'hold',look:.4,headTilt:4}));
    card(421,'Isko','Ang anak na naghihintay','#215b5d',true,(x,y)=>person('isko',x,y+88,.54,'wait',{L:'hold',R:'hold',look:-.6,headTilt:-4}));
    card(651,'Mang Domeng','Si Tatay sa Saudi','#74452e',false,(x,y)=>photo(x,y+107,.76,-.067));
    label('Boses ni Kuya Pedro Penduko',270,907,18,cream);
    star(99,905,6,gold);star(441,905,6,gold);
    return canvas;
  }
  // Keep Rosa on the left when she walks with Isko. The plate and chair
  // always share the optical axis, including the matching opening and end.
  const tableFront=(scene='mesa')=>clip(0,579,540,381,0,()=>{
    if(exporting)g.clearRect(0,579,540,381);
    room(scene)
  });
  const matte=()=>tint('#081c3066','#0d15207d');
  const supper=(x,y,k,expr,opts,scene='handa')=>{
    room(scene);person('rosa',x,y,k,expr,opts);tableFront(scene);
  };
  const together=(outside,k,x,y,glance=false)=>{
    room(outside,k,270,480);
    const v=act?act.u-.5:0;
    x+=v*(glance?-64:73);y+=v*61;
    const j=(outside==='simbahan'?.65:.77)+v*.15, ix=x+238*j,iy=y+11;
    person('rosa',x,y-542*j,j,glance?'hurt':'hope',{walk:.11,headTilt:5,look:.65,
      R:arm([58,-428],[95,-343],[121,-204])});
    person('isko',ix,iy-407*j*.88,j*.88,glance?'hope':'wait',{walk:.72,headTilt:-5,look:-.6,
      L:arm([-54,-293],[-95,-230],[-133,-248])});
    oval(x+121*j,y-204*j,14*j,14*j,ink)
  };
  const votive=(x,y,k,expr,tilt=-4)=>{
    if(act){
      const lift=act.key==='prayer'?1-ramp(act.t,44.45,45.45):0;
      y+=4*sin(act.t*3);x+=8*cos(act.t*2.35);
      tilt+=5*lift;
    }
    person('isko',x,y,k,expr,{headTilt:tilt,look:-.18,
      L:arm([-54,-293],[-78,-221],[-16,-222]),R:arm([54,-293],[76,-213],[4,-226])});
    candle(x-5*k,y+182*k,k*.91);
    oval(x-12*k,y+184*k,k*12,k*11,ink);oval(x+4*k,y+185*k,k*11,k*10,ink);
    glow(x-6*k,y+113*k,k*149,'#ffc0516b')
  };
  const msg=(expr='hurt',angle=-6)=>{
    person('rosa',302,379,1.41,expr,{headTilt:angle,look:-.58,
      L:arm([-58,-428],[-129,-337],[-124,-391]),R:'chin'});
    move(127,572,1.12,-.18,()=>{
      box(-39,-77,78,154,13,'#23545b',ink,5);
      box(-31,-70,31,38,6,'#17313e',ink,2);
      for(let i=0;i<2;i++)oval(-20+i*8,-57+i*13,6,6,'#13171c','#508492',2);
      oval(-34,26,11,14,ink)
    });
    glow(173,515,214,'#57aede34')
  };
  function draw(key,t){
    const at=(a,b)=>act?ramp(t,a,b):0;
    const phase=act?act.u-.5:0;
    const flow=act?sin(PI*phase):0;
    const pulse=act?sin(t*4.2):0;
    const arcMove=(x,y,d,e,z,roll,fn)=>move(x+d,y+e,z,roll,()=>{g.translate(-x,-y);fn()});
    switch(key){
      case 'host':
        room('sala',1.1,245,475,3,.16);host(270+19*flow,796,.92+.042*flow,'smile','wave');break;
      case 'feast':
        room('mesa');glow(131,152,152,'#fcc97438');break;
      case 'empty':
        room('mesa',1.63,270,487,0,.11);glow(262,392,270,'#ffdf9a18');break;
      case 'rosa':
        supper(335-43*flow,357+7*pulse,1.08,'hope',{L:arm([-58,-428],[-103,-370],[-114,-355]),R:'hold',look:-.55,headTilt:-6});
        move(-43*flow,7*pulse,1,0,()=>{plate(294,551,.88);for(const x of [211,373])oval(x,554,13,12,ink)});break;
      case 'ham':
        room('handa',2.32,85,651);
        arcMove(205,329,act?74*(1-at(10.02,10.92))-37*at(11.04,11.83):0,
          act?-126+147*at(10.02,10.88)-99*at(11.16,11.82):0,1,-.18*flow,()=>{
        hand(465,-150,205,329,1.7);
        line([[207,332],[96,494]],'#775235',17);
        line([[205,334],[94,496]],'#f3ce99',9);oval(96,491,36,13,'#ffdd9a','#703d20',3,-.86)});
        break;
      case 'food':
        room('handa',1.12,314,613);glow(436,485,238,'#ffbd7229');break;
      case 'serve':
        supper(134+32*flow,314+9*flow,1.21,'kind',{look:.55,headTilt:7,R:arm([58,-428],[133,-391],[145,-350]),L:'hold'});
        move(32*flow,9*flow,1,0,()=>{plate(201,535,1.16);for(const x of [90,309])oval(x,544,15,15,ink)});break;
      case 'place':
        room('handa',1.75,270,655);
        {
          const drop=at(16.18,17.6),away=at(17.61,18.32);
          const h=act?310+154*drop:445,dx=act?-63*(1-drop):0;
          oval(270,479,174,54,'#3313123b');
          for(const side of [-1,1])hand(270+side*348,84,270+side*(168+135*away)+dx,h-154*away,1.42);
          plate(270+dx,h,1.8);
          for(const s of [-1,1])oval(270+dx+s*(168+135*away),h+4-154*away,19,19,ink)
        }
        break;
      case 'photo':
        room('mesa',1.38,210,523,9,.28);
        arcMove(270,443,20*flow,-62*flow,1+.055*flow,.055*flow,()=>{
          photo(268,437,1.6,-.085);hand(-145,958,135,593,1.8);hand(694,838,431,557,1.8)
        });break;
      case 'saudi':
        room('sala',1.35,212,370,8,.42);
        photo(207-33*flow,354+25*phase,1.36+.1*flow,-.09-.09*flow);helmet(329+41*flow,590-38*flow,.98,.1+.08*flow);break;
      case 'years':
        room('pinto',1.03,270,480,5,.49);
        // Fifteen dated seasons suggested by one star for each Christmas.
        for(let i=0;i<15;i++){
          const a=i/14*4.43-2.215;
          const x=270+203*Math.sin(a), y=416-215*Math.cos(a);
          const size=act?at(22.58+i*.114,22.8+i*.114):1;
          move(x,y,size+.001,flow*.14,()=>{glow(0,0,39,'#ffd26783');star(0,0,15,gold)})
        }
        photo(270,423+12*pulse,1.2+.13*flow,.035+.047*flow);break;
      case 'call':
        room('sala',1.16,257,430,6,.3);
        arcMove(270,443,-19*flow,-51*flow,1+.096*flow,-.05*flow,()=>{phone(271,443,1.08,-.072);hand(-128,824,132,567,1.92)});break;
      case 'watch':
        room('sala',1.07,325,453,3,.2);
        person('isko',365-22*flow,384+5*pulse,1.083,'smile',{R:'wave',headTilt:-6,look:-.57});
        arcMove(134,497,15*flow,-30*flow,1+.067*flow,.05*flow,()=>{phone(134,497,.61,.06,'call');hand(-86,728,59,574,1.18)});break;
      case 'promise':
        room('sala',1.1,262,394,10,.39);phone(270+12*pulse,480-14*flow,1.71+.16*flow,.023*flow,'talk');break;
      case 'smile':
        room('sala',1.52,240,417,5,.19);
        person('isko',256,424,1.66,'hope',{look:.55,headTilt:5,R:'chin',L:'hold'});
        glow(190,505,290,'#ffc37720');break;
      case 'look':
        room('pinto',1,270,480,0,.08);
        person('isko',138,448,.9,'wait',{look:.8,headTilt:6,R:'hold',walk:.16});break;
      case 'shoes':{
        const placing=t<37.65;
        room('pinto',1.86,270,702);
        shoes(270,558,1.85,placing);
        if(act){
          const d=act.slipper()||{x:0,y:0,r:0},lift=at(37.64,38.47);
          hand(610,275,349+d.x*1.85+312*lift,559+d.y*1.85-213*lift,1.42)
        }else if(placing)hand(550,276,351,568,1.42);
        break
      }
      case 'hall':
        room('pinto');shoes(270,744,.78);
        person('isko',404,472,.83,'hope',{headTilt:-8,L:'hold',R:'hold',look:-.85});break;
      case 'walk':
        together('eskinita',1,165,784);break;
      case 'church':
        together('simbahan',1,218,764,true);break;
      case 'candle':
        room('simbahan',1.24,290,480,8,.47);
        arcMove(270,575,8*pulse,-52*flow,1+.086*flow,.034*pulse,()=>{candle(270,579,3.16);
        hand(-64,897,253,575,2.2);hand(600,897,295,586,2.18);
        glow(266,313,218,'#ffbe5857')});break;
      case 'prayer':
        room('simbahan',1.05,270,456,2,.24);votive(271,477,.89,'pray');break;
      case 'please':
        room('simbahan',1.8,270,420,13,.48);votive(267,365,1.76,'pray',2);
        glow(431,311,168,'#f9c77d28');break;
      case 'mother':
        room('simbahan',1.31,281,462,7,.32);
        person('rosa',181,334,1.18,'tears',{headTilt:4,look:.6,R:'hold'});
        votive(387,541,.99,'pray');break;
      case 'together':
        together('eskinita',1.24,194,784,true);tint('#09234118','#071d2f52');break;
      case 'still':
        room('pinto',1.4,270,490,3,.29);
        person('isko',296,443,1.55,'wait',{look:-.89,headTilt:-7,L:'chin',R:'cross'});
        glow(67,442,220,'#ffcb6929');break;
      case 'dawn':
        room('simbahan');tint('#2945681e','#0a1d3652');glow(421,497,264,'#ffce7e4c');break;
      case 'dec':
        room('pinto',1.43,343,440,6,.39);calendar(270+22*flow,435-21*flow,1.44+.11*flow);break;
      case 'nights':
        supper(441,358,.92,'hurt',{L:'chin',R:'cross',headTilt:-7,look:-.5},'mesa');
        tint('#1735644a','#3218242a');break;
      case 'china':
        room('mesa',2.11,270,679);tint('#1c253e54','#2e1a2b44');
        glow(267,460,200,'#fff0b333');break;
      case 'clock':
        room('sala',2.2,260,294,12,.45);
        clock(270-30*flow,420-24*flow,1.3+.16*flow);glow(207,298,251,'#fffac31a');break;
      case 'ring':
        room('mesa',1.98,270,648,7,.34);
        g.save();
        if(act){
          const beat=((t-65.8+.85)%.85),ring=Math.exp(-2.4*beat);
          g.translate(7*ring*sin(62*t),3*ring*cos(64*t));
          phone(270,451,1.05+.085*flow,.15+ring*.055*sin(t*57),'ring');
          g.globalAlpha=.2+.8*ring
        }else phone(270,451,1.05,.15,'ring');
        for(const s of [-1,1])for(let j=0;j<2;j++){
          const x=270+s*(190+j*22+13*pulse);arc(x,366-j*12,x+28*s,415,x,468+j*12,gold,6)
        }
        g.restore();break;
      case 'shock':
        room('sala',1.4,302,420,8,.44);arcMove(270,488,-14*flow,-6*flow,1+.051*flow,-.018*flow,()=>msg('wait'));break;
      case 'agency':
        room('sala',1.32,300,409,12,.58);phone(270+14*flow,438,1.46+.1*flow,-.04-.035*flow,'agency');
        hand(-15,799,58,600,1.9);break;
      case 'jan':
        room('sala',1.22,280,401,8,.58);calendar(217-34*flow,368-42*flow,1.19-.1*flow,true);photo(341-28*flow,533-56*flow,1.19+.16*flow,.11-.08*flow,t>=71.57);matte();break;
      case 'helmet':
        room('eskinita',1.57,264,659,10,.62);
        photo(273+28*flow,355-36*flow,1.22,.04+.06*flow,true);helmet(249-40*flow,596+20*flow,1.57+.12*flow,-.2-.14*flow);
        tint('#0725355c','#11263044');break;
      case 'secret':
        room('sala',1.43,239,410,3,.33);
        person('rosa',281,348,1.49,'grieve',{L:'hold',R:'hold',headTilt:-9});
        arcMove(282,596,-16*flow,-38*flow,1,.12*flow,()=>{
          envelope(282,596,1,-.12);oval(202,592,16,17,ink);oval(354,620,17,16,ink)
        });
        tint('#1333484f','#1d1d283d');break;
      case 'shield':
        room('sala',1.04,270,445,1,.12);
        person('isko',393,466,.8,'hope',{R:'hold',L:'wave',headTilt:-5,look:-.7});
        person('rosa',127-26*flow,393+8*flow,1.31+.052*flow,'hurt',{R:'chin',L:'cross',headTilt:8,look:.64});
        tint('#102a390f','#30192a33');break;
      case 'seat':
        room('mesa',1,270,480,0,.12);
        person('rosa',82+9*flow,325+9*pulse,.91,'hurt',{R:'hold',headTilt:6,look:.6});
        person('isko',468-17*flow,461+6*pulse,.77,'wait',{L:'hold',headTilt:-5,look:-.72});
        tableFront();tint('#161a2642','#3219203a');break;
      case 'truth':
        room('sala',1.39,270,494,6,.42);
        arcMove(264,601,0,-10*flow,1+.038*flow,0,()=>{
        person('rosa',130,307,1.05,'tears',{headTilt:8,look:.63,
          R:arm([58,-428],[109,-347],[128,-263]),L:'hold'});
        person('isko',392,456,1.02,'hurt',{headTilt:-5,look:-.74,
          L:arm([-54,-293],[-82,-247],[-125,-263]),R:'hold'});
        oval(265,601,15,14,ink)});break;
      case 'cry':
        room('mesa',1.27,273,472,10,.5);
        person('isko',258,433,1.92,'cry',{headTilt:5,L:'chin',R:'cross'});
        glow(134,497,289,'#ff996b16');break;
      case 'reach':{
        room('mesa',1.87,270,666,0,.16);
        const resting=t<87.71;
        if(act){
          const q=1-at(86.38,86.98),back=at(87.75,88.76);
          hand(625,676+75*back,429+165*q+179*back,492+119*q+191*back,1.55);
          g.save();g.globalAlpha=at(87.76,88.4);glow(270,462,192,'#fff5c544');g.restore()
        }else{
          hand(571,resting?660:738,resting?432:485,resting?492:601,1.55);
          if(!resting)glow(270,462,182,'#fff5c536')
        }
        break
      }
      case 'know':
        room('mesa',1.26,270,492,3,.16);
        person('isko',441,399,.97,'tears',{look:-.78,headTilt:-7,L:'hold',R:'hold'});
        clip(0,590,540,370,0,()=>{if(exporting)g.clearRect(0,590,540,370);room('mesa',1.26,270,492,3,.16)});break;
      case 'visitor':
        room('mesa',1.42,270,462,0,.21);glow(268,369,224,'#ffc36920');break;
      case 'embrace':
        room('sala',1.33,258,478,5,.23);
        const open=act?1-at(92.85,93.58):0;
        person('rosa',180-38*open,313-16*open,1.07,'grieve',{headTilt:10,
          R:arm([58,-428],[208,-357],[208,-284]),L:arm([-58,-428],[-40,-285],[111,-258])});
        person('isko',347+35*open,477,.99,'cry',{headTilt:-12,L:'cross',R:'hold'});
        line([[215-38*open,597-16*open],[265-27*open,606],[302-31*open,617]],ink,13);oval(302-31*open,617,14,14,ink);
        oval(403-38*open,590-16*open,14,14,ink);break;
      case 'home':
        room('pinto',1.18,270,581,0,.25);
        shoes(270,705,.91);tint('#0d284043','#15203168');break;
      case 'memory':
        room('mesa',1.17,270,563,2,.26);
        {
          const slide=act?at(97.05,98.92):0;
          arcMove(285,433,-174*slide,97*slide,1-.507*slide,.05*flow-.185*slide,()=>{
            photo(285,433,1.09,.055);
            hand(-435,963,189,534,1.44);hand(1361,1500,383,526,1.02)
          })
        }
        glow(223,432,201,'#ffcf7e19');break;
      case 'question':
        room('mesa',1,270,480,0,.075);
        photo(111,530,.536,-.096);glow(126,521,124,'#ffde9316');break;
      case 'close':
        room('sala',1.22,270,481,5,.22);host(269,896,1.09,'smile','hang','pocket');break;
      case 'follow':
        room('sala',1.22,270,481,5,.22);host(252,921,1.15,'wink','thumb','hip');break;
      default:throw Error(key)
    }
  }
  function frame(f,showCaptions=true){
    const shot=shots.find(s=>s.a<=f&&f<s.b);
    if(!shot)throw Error('Out of range '+f);
    const index=shots.indexOf(shot),prev=shots[index-1];
    const age=f-shot.a,u=age/Math.max(1,shot.b-shot.a),t=f/30;
    const zoom=1+.16*u,panX=10*Math.sin(t*.8+index*1.7),panY=7*Math.cos(t*.63+index),roll=.006*Math.sin(t*1.1+index*2.1);
    const cam=()=>{g.translate(270+panX,480+panY);g.rotate(roll);g.scale(zoom,zoom);g.translate(-270,-480);};
    g.save();g.clearRect(0,0,540,960);
    if(prev&&age<8){
      act?.start(prev,f);
      g.save();cam();draw(prev.key,t);g.restore();
      act?.start(shot,f);
      g.save();cam();g.globalAlpha=ramp(age,0,8);draw(shot.key,t);g.restore();
    }else{
      act?.start(shot,f);
      g.save();cam();draw(shot.key,t);g.restore();
    }
    const shade=g.createRadialGradient(270,404,180,270,425,580);
    shade.addColorStop(0,'#0e141d00');shade.addColorStop(.74,'#11102014');shade.addColorStop(1,'#140e21a0');
    box(0,0,540,960,0,shade);
    if(showCaptions){
      const w=words.findLast(x=>x.s<=t&&t<x.e);
      if(w)label(w.w,270,832,56,'white',461,'#101017',10);
    }
    g.restore();return canvas;
  }
  // Transparent animation cards retain the full-resolution character lines.
  // Blender places these on separately rendered Eevee sets and moves the camera.
  function card(i,f,sample=false){
    exporting=!sample;
    const s=shots[i];
    act.start(s,f);g.save();g.clearRect(0,0,540,960);
    draw(s.key,f/30);
    foreground(g,act,s);
    g.restore();
    return canvas
  }
  function layout(i){
    card(i,shots[i].a);
    return roomInfo;
  }
  return {cast,frame,shots,panels,TOTAL,card,layout};
}
