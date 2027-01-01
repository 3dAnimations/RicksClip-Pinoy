// The phone call, confession and the hands that leave a place for Domeng.
// Landmarks are in the same logical 540 x 960 space as the cast sheet.
import {ramp} from './acting.js';

const {sin,cos,PI}=Math;
const lerp=(a,b,x)=>a+(b-a)*x;
const between=(a,b,x)=>[lerp(a[0],b[0],x),lerp(a[1],b[1],x)];
const ink='#2b1f1c';
// Suppress the stock arm strokes with a zero-length mark behind the torso.
const hidden={points:[[0,-316],[0,-316],[0,-316]],front:false};

export function emotion(g,art,act,key,t){
  const {oval,arc,box,clip,line,move,person,glow,photo,envelope}=art;
  const at=(a,b)=>ramp(t,a,b);
  const bump=(a,b,c)=>at(a,b)-at(b,c);
  const blink=(...frames)=>frames.some(f=>Math.abs(t-f)<.052);
  const blend=(from,a,b)=>({from,t:at(a,b)});
  const transform=(x,y,k,r)=>(u,v)=>[x+k*(u*cos(r)-v*sin(r)),y+k*(v*cos(r)+u*sin(r))];
  const palm=(point,k)=>oval(...point,12*k,11.5*k,ink);

  // World-space hand targets let one actor guide another's hand, even while
  // the torso bends independently. Keep elbows on their own side of the body.
  function body(id,x,y,k,angle,tilt,expr,look,opts={}){
    const child=id==='isko',hip=child?232:287;
    const shoulder=child?54:58;
    const pt=transform(x,y,k,angle);
    const neck=pt(0,90);
    const head=transform(...neck,k,angle+tilt*PI/180);
    const face=(dx,dy)=>head(dx,dy-90);
    const draw=(waistUp=false)=>{
      if(waistUp)for(const side of [-1,1]){
        const [hx,hy]=pt(side*24,hip-12);
        arc(hx,hy,hx+12*side*k,hy+128*k,hx+6*side*k,hy+294*k,ink,12*k)
      }
      move(x,y,k,angle,()=>{
        person(id,0,0,1,expr,{L:hidden,R:hidden,still:true,headTilt:tilt,look,crop:true,
          stance:{apply(){},drawLegs(){}},...opts})
      })
    };
    function legs(cx,floor,crouch=0,step=0){
      oval(cx,floor+2,78*k,11*k,'#27101f58');
      for(const s of [-1,1]){
        const h=pt(s*23,hip-12);
        const fx=cx+k*s*(28+27*crouch+16*step);
        const fy=floor-k*(6+Math.max(0,s*step)*29);
        const knee=between(h,[fx,fy],.51);
        knee[0]+=k*(s*(5+43*crouch)+17*crouch+5*step);
        knee[1]+=s*13*k*crouch;
        line([h,knee,[fx,fy]],ink,12*k);
        oval(fx+8*s*k,fy,20*k,10*k,ink)
      }
    }
    function arm(s,target,elbow,grip=true){
      const origin=pt(s*shoulder,114);
      const bend=pt(...elbow);
      const p=between(origin,bend,.84),q=between(bend,target,.15);
      line([origin,p],ink,12*k);
      arc(...p,...bend,...q,ink,12*k);
      line([q,target],ink,11.5*k);
      if(grip)palm(target,k);
    }
    return {draw,arm,legs,pt,face}
  }
  function stage(){
    switch(key){
      case 'shock': {
        // The screen comes into focus, then Rosa draws back and covers her mouth.
        const up=at(67.42,68.09),flinch=bump(68.03,68.29,68.86),drop=at(68.55,69.68);
        const freeze=at(68.03,68.38),hand=at(68.06,68.64);
        const x=302-31*up+47*freeze+8*drop;
        const y=340+47*up-53*flinch+25*drop;
        const a=body('rosa',x,y,1.41,-.1+.17*freeze,-1-9*up+7*flinch+8*drop,
          'tears',-.26-.6*up+.35*drop,{blink:blink(67.7,68.33,69.27),exprBlend:blend('wait',68.23,68.65)});
        const phoneX=109+23*up-22*drop+3*freeze*sin(17*t),phoneY=776-298*up+156*drop;
        const r=-.35+.19*up-.17*drop;
        const grip=transform(phoneX,phoneY,1.22,r)(-33,33);
        a.draw(true);
        a.arm(-1,grip,[-136,209-12*up],false);
        move(phoneX,phoneY,1.22,r,()=>{
          box(-39,-77,78,154,13,'#23545b',ink,5);
          box(-31,-70,31,38,6,'#17313e',ink,2);
          for(let i=0;i<2;i++)oval(-20+i*8,-57+i*13,6,6,'#13171c','#508492',2);
          oval(-11,-61,3,3,'#caf4e6');
          line([[32,-55],[32,32]],'#60abb0',2)
        });
        palm(grip,1.41);
        glow(phoneX+50,phoneY-50,222,'#79ccf440');
        a.arm(1,between(a.pt(28,199),a.face(9,46),hand),[94+20*hand,190-44*hand]);
        break
      }
      case 'secret': {
        // Fold the letter tight against her chest then slip it into the apron.
        const cling=at(74.47,75.18),hide=at(75.43,76.37),release=at(76.28,77.08);
        const a=body('rosa',254+42*cling-36*hide,325+29*cling+17*hide-24*release,
          1.47,-.082+.17*cling-.13*hide,5-16*cling+5*release,
          'grieve',-.5+.88*cling,{exprBlend:blend('tears',74.93,75.36)});
        const x=251+32*cling-9*hide,y=624-93*cling+225*hide;
        const rot=-.19+.3*cling-.12*hide,k=1.04-.21*cling-.14*hide;
        const paper=transform(x,y,k,rot);
        const cy=645+25*cling+12*hide-21*release;
        const pocket=a.pt(0,221);
        a.draw(true);
        clip(0,0,540,cy+2,0,()=>envelope(x,y,k,rot));
        box(pocket[0]-71,cy,142,54,13,'#ffedc7','#a07751',3);
        line([[pocket[0]-67,cy+9],[pocket[0]+67,cy+9]],'#cd8558',3);
        for(const s of [-1,1]){
          const point=paper(s*83,15);
          point[1]=Math.min(point[1],cy+4);
          a.arm(s,between(point,a.pt(s*27,159+s*18),release),[s*(95+8*hide),178+31*hide-16*release])
        }
        break
      }
      case 'shield': {
        const run=at(77.02,78.31),w=at(77.19,77.67),stop=at(78.55,79.4);
        const step=sin(PI*4*run);
        const k=.68+.17*run;
        const childX=449-89*run;
        const b=body('isko',childX,789-407*k-13*Math.abs(step)-9*stop,k,
          .043*step+.04,-6+step*5+6*stop,'hope',-.74,{blink:blink(77.78,78.94),exprBlend:blend('smile',78.7,79.15)});
        b.legs(childX,789,0,step);b.draw();
        const wave=sin(16*t);
        b.arm(1,between(b.pt(66,241),b.pt(128+20*wave,13+7*cos(21*t)),w-.81*stop),[118,123-24*w]);
        b.arm(-1,b.pt(-62+30*run,221-65*run),[-91,177]);
        const away=at(77.92,78.96),ache=at(78.26,79.35);
        const a=body('rosa',133+43*away,360+76*ache,1.25,.06-.19*away,
          9-17*away,'grieve',.82-1.43*away,{blink:blink(77.42,78.21),exprBlend:blend('hurt',78.41,78.78)});
        a.draw(true);
        a.arm(1,between(a.pt(96,226),a.pt(-12,141),away),[94,177+35*away]);
        a.arm(-1,between(a.pt(-18,224),a.pt(10,192),ache),[-81,208]);
        break
      }
      case 'seat': {
        const near=at(79.42,80.38),reach=at(80.12,81.1),retreat=at(81.69,82.83);
        const turn=at(80.78,81.65),lean=at(81.58,82.89);
        const a=body('rosa',88+22*near+28*retreat,324+26*reach-21*retreat,.87,
          -.085+.164*near,8*reach-7*retreat,'tears',.72-.46*retreat,
          {blink:blink(79.91,80.95,82.32),exprBlend:blend('hurt',81.33,81.9)});
        const b=body('isko',457-31*near-19*lean,469-44*turn+7*lean,.77,
          .067-.136*turn,4-12*turn,'wait',-.87+.42*turn,
          {blink:blink(80.16,81.58,82.55),exprBlend:blend('hope',81.56,82.18)});
        clip(0,0,540,579,0,()=>{
          a.draw(true);b.draw(true);
          const grip=between(a.pt(41,209),[221,391],reach);
          a.arm(1,between(grip,a.pt(19,138),retreat),[90+26*reach-17*retreat,171-49*reach+85*retreat]);
          a.arm(-1,a.pt(-28+38*retreat,216-38*retreat),[-88,195]);
          b.arm(-1,between(b.pt(-33,189),[370,535],turn),[-92,155]);
          b.arm(1,b.pt(37-16*lean,184-31*lean),[86,173])
        });
        break
      }
      case 'truth': {
        // Reach down to Isko, meet his hand, then lift both hands together.
        const bend=at(82.86,83.89),meet=at(82.98,83.67),lift=at(83.67,84.39);
        const tremble=bump(83.91,84.11,84.46),sink=at(84.1,84.9);
        const a=body('rosa',129+31*bend,306+99*bend+11*tremble,1.03,
          .005+.12*bend,7-9*sink,t>83.03&&t<84.47?'tell':'tears',.76-.21*sink,{blink:blink(83.4,84.58)});
        g.voiceAmount=act.v;
        const b=body('isko',409-26*meet-13*lift,454+26*sink-4*tremble,1,
          -.1+.06*meet,-7+8*sink,'tears',-.73+.86*sink,{blink:blink(83.23,84.08),exprBlend:blend('wait',83.69,84.18)});
        a.legs(134,862,bend);b.legs(397,862,.28*sink);
        a.draw();b.draw();
        const hands=[272+11*lift,645-40*lift+11*sink];
        const R=between(a.pt(48,185),hands,meet),L=between(b.pt(-31,209),hands,meet);
        a.arm(1,R,[93,195+20*bend]);b.arm(-1,L,[-86,181]);
        a.arm(-1,between(a.pt(-25,139),[260,619],lift),[-59+68*lift,208+17*lift]);
        b.arm(1,between(b.pt(74,225),b.pt(4,139),sink),[89,186]);
        break
      }
      case 'cry': {
        const drop=at(84.98,85.51),up=at(85.18,85.65),swipe=at(85.65,85.97),pull=at(85.96,86.37);
        const sob=sin(16*t)*drop;
        g.tearAmount=1.15*at(85.02,85.58);
        const b=body('isko',283-49*drop+41*pull,373+82*drop-40*pull+6*sob,1.84,
          -.08+.11*up,3-9*drop+14*pull+sob,'cry',-.46+.5*drop,{exprBlend:blend('tears',84.97,85.14)});
        b.draw(true);
        b.arm(1,b.pt(4-21*drop,151+6*sob),[81,181]);
        const edge=b.face(-28-40*swipe,19+6*swipe);
        const hand=between(b.pt(-37,165),edge,up);
        b.arm(-1,between(hand,b.pt(-62,142),pull),[-93-26*up,163-43*up+32*pull]);
        const fall=at(85.51,86.36);
        if(fall>0&&fall<1){
          const [x,y]=b.face(46,42+120*fall*fall);
          oval(x,y,7*(1-fall*.6),10,'#74b6ce');
          oval(x-2,y-2,2,4,'#e5faff')
        }
        break
      }
      case 'know': {
        const pull=at(88.94,89.75),bow=at(89.5,90.52);
        const b=body('isko',371+55*pull-25*bow,429-67*pull+47*bow,1.03,.13-.21*pull,
          -5+12*pull-14*bow,'grieve',-.88+.64*bow,{blink:blink(89.26),exprBlend:blend('tears',89.8,90.13)});
        clip(0,0,540,590,0,()=>{
          b.draw(true);
          b.arm(-1,between([222,612],b.pt(19,135),pull),[-111+28*pull,167+28*pull]);
          b.arm(1,between(b.pt(64,225),b.pt(-6,174),bow),[83,176+21*bow]);
        });
        break
      }
      case 'embrace': {
        const open=1-at(92.9,93.65),hold=at(93.25,93.91),settle=at(93.68,94.14);
        const a=body('rosa',195-75*open+8*settle,296+83*open+14*settle,1.036,
          .06+.017*hold,3+8*hold,'grieve',.72,{exprBlend:blend('tears',93.04,93.43)});
        const b=body('isko',307+89*open,482-42*open+8*settle,.971,-.02-.027*hold,-4-5*hold,
          'cry',-.53,{exprBlend:blend('tears',93.05,93.36)});
        a.legs(159,863,.11+.6*open+.055*settle);
        b.legs(327+71*open,863,.37*hold,-sin(PI*open));
        a.draw();
        const wrap=b.pt(57,117);
        const farHand=between(a.pt(98,221),wrap,hold);
        a.arm(1,farHand,[118+80*hold,172+36*hold]);
        b.draw();
        if(hold>.65)palm(farHand,1.04*at(93.59,93.81));
        b.arm(-1,between(b.pt(-56,181),a.pt(-44,224),hold),[-97,122]);
        b.arm(1,between(b.pt(42,199),b.pt(-44,189),hold),[82,192]);
        a.arm(-1,between(a.pt(-15,179),b.pt(-17,120),hold),[-78+48*hold,245]);
        break
      }
      case 'memory': {
        // Rotate the frame onto its foot and release it from opposite sides.
        const lift=at(96.13,96.92),lower=at(97.03,98.22);
        const x=288-25*lift-160*lower,y=571-183*lift+61*lower;
        const k=1.16-.078*lift-.46*lower,r=.118-.15*lift-.064*lower;
        const frame=transform(x,y,k,r);
        oval(110,528,77*lower,9*lower,'#29172088');
        const wrists=[-1,1].map(s=>{
          const release=at(98.17+(s>0?.1:0),98.77);
          const wrist=between(frame(s*95,76-s*7),[270+s*383,833],release);
          art.hand(270+s*377,791+81*lift,...wrist,s<0?1.26:1);
          return wrist
        });
        photo(x,y,k,r);
        palm(wrists[0],1.41);palm(wrists[1],1.12);
        break
      }
    }
  }
  const tear=g.tearAmount;
  g.save();g.lineJoin='round';g.lineCap='round';stage();g.restore();g.tearAmount=tear
}
