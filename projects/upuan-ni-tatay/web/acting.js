// Movement is cued against the original, uncut reading. Times below are in seconds.
const {sin,cos,PI}=Math;
export const ramp=(x,a,b)=>{
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)
};
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const blend=(a,b,t)=>({a,b,t});
const blink=(t,list)=>list.some(c=>Math.abs(t-c)<.054);
function wave(s,phase,kid){
  const y=kid?-293:-428;
  return {points:[[s*(kid?54:58),y],[s*119,y-24],[s*(134+24*sin(phase)),y-114+7*cos(phase*2)]],front:true}
}
export function direction(g,voice){
  return {
    start(shot,f){
      this.t=f/30;this.key=shot.key;this.u=(f-shot.a)/(shot.b-shot.a);
      this.v=voice[Math.max(0,Math.min(f,voice.length-1))]||0;
      g.voiceAmount=this.v;g.tearAmount=1;g.roundVowel=false;
    },
    tick(){
      let n=-3;
      for (const time of [63.56,64.56,65.56])n+=ramp(this.t,time-.025,time+.044);
      return n*PI/30
    },
    reflection(){return -86+164*this.u},
    ribbon(){return ramp(this.t,71.57,71.82)},
    december(){return 13+12.3*ramp(this.t,56.67,58.96)},
    slipper(){
      if(this.key!=='shoes')return null;
      const p=1-ramp(this.t,36.52,37.65);
      return {x:50*p,y:-18*p-30*bell(this.t,36.96,.32),r:.07+.53*p}
    },
    host(){
      const {t,v,key}=this;
      const u=ramp(t,104.08,104.57),intro=key==='host';
      return {
        expr:intro?'smile':{a:'smile',b:'wink',t:u},talk:v,
        viseme:(t>.9&&t<1.19)||(t>104.4&&t<104.6)?'oo':'ee',
        headTilt:intro?-5+8*ramp(t,.32,1.19):4*u-3*cos(3.4*t),
        lean:intro?2*sin(t*4)-1:2*u,blink:blink(t,[.49,102.7])?1:0,
        wavePhase:t*12.2,lookX:.14*sin(t*5),bob:2.8*sin(t*4),
        R:intro?'wave':{a:'hang',b:'thumb',t:u},L:intro?'hang':{a:'pocket',b:'hip',t:u}
      }
    },
    pose(key,x,y,k,expr,opts,pivot){
      const {t,u,key:shot}=this,child=key==='isko',dad=key==='domeng';
      const p=child?1.4:dad?2.63:0,breath=sin(3.84*t+p);
      const look=opts.look||0;
      const o={...opts,look:look+.16*sin(3*t+p)+.09*sin(8*t+p),headTilt:(opts.headTilt||0)+1.9*breath};
      const at=(a,b)=>ramp(t,a,b);
      const change=(a,b,when,over=.28)=>{
        expr=b;o.exprBlend={from:a,t:at(when,when+over)}
      };
      const holds=['pray','kind','cry','grieve'].includes(expr);
      if(!holds)o.blink=blink(t,child?[27.76,31.67,33.26,34.58,38.98,40.3,41.73,51.76,53.18,54.71,78.15,80.09,82.27,84.03,89.36,90.32]:dad?[26.14,27.97,29.81,30.97]:[6.84,8.65,9.53,41.39,49.6,52.12,60.17,67.54,69.24,78.71,80.57,82.12,83.37]);
      const walking=['walk','church','together'].includes(shot);
      if(o.R==='wave')o.R=wave(1,t*12+p,child);
      if(o.L==='wave')o.L=wave(-1,t*10+p,child);
      // Lean at the ankles, keeping both feet on the floor.
      o.squash=.0043*breath;
      if(walking){
        const stride=(t-40.62)*1.18+(child?.54:0);
        o.walk=stride;o.squash=.009*cos(4*PI*stride);
        const side=child?1:-1,h=child?-293:-428;
        o[child?'R':'L']={points:[[side*55,h],[side*(80-23*sin(stride*PI*2)),h+54],[side*(84-38*sin(stride*PI*2)),h+133]],front:true};
        o.headTilt+=2.9*sin(2*PI*stride);
      }
      if(dad){
        o.headTilt+=4*sin(t*4.8);
        if(shot==='promise'){
          o.R=blend('wave','hold',at(28.96,29.48));
          o.L=blend('hang','cross',at(29.77,30.36));
          expr=t>31.02?'smile':t>=28.98?'say':'hope';
          g.roundVowel=t>30.03&&t<30.31||t>30.68;
          o.squash+=.017*bell(t,29.42,.17)+.018*bell(t,30.74,.19);
        }
      }
      if(shot==='rosa'){
        change('hope','kind',8.36,.32);
        if(t>8.96)change('kind','hope',8.96);
        o.headTilt+=6-10*at(7.46,8.4);o.look+=.74*(1-at(6.92,7.84))
      }
      if(shot==='serve')change('hope','kind',14.83);
      if(shot==='watch'&&child)change('wait','smile',27.45);
      if(shot==='smile'){
        o.headTilt-=10*(1-at(31.67,32.62));o.R=blend('hang','chin',at(31.9,32.72));
        change('smile','hope',32.76);o.look=1.3*at(31.53,32.7)-.65
      }
      if(shot==='look'){
        x+=99*(at(33.73,35.48)-.52);o.walk=1.82*at(33.73,35.48);
        o.R=blend('hang','hold',at(35,35.62));o.headTilt-=11*(1-at(34.03,34.98));
        change('hope','wait',35.14);
      }
      if(shot==='hall'){
        o.headTilt+=8*bell(t,39.87,.37);o.R=blend('hang','hold',at(38.82,39.52));
        change('hope','wait',39.75)
      }
      if(shot==='prayer')change('hope','pray',44.9,.42);
      if(shot==='please'){
        expr=t<48.66?'whisper':'pray';o.headTilt+=4*at(47.35,48.39);
        o.squash+=.018*at(47.29,48.36);g.roundVowel=t>47.48&&t<47.74;
      }
      if(shot==='mother'&&!child){
        o.headTilt+=6*at(49.23,50.54);change('hurt','tears',49.86);
        o.R=blend('hold','chin',at(49.72,50.55))
      }
      if(shot==='still'){
        o.L=blend('hold','chin',at(52.88,53.45));
        o.headTilt+=8*at(53.51,54.79);change('wait','hope',53.78)
      }
      if(shot==='nights'){change('hurt','grieve',59.97);o.headTilt-=6*at(59.72,60.5)}
      if(shot==='shock'){
        change('wait','tears',68.23,.45);o.headTilt+=7*at(67.58,68.5);
        o.R=blend('hold','mouth',at(68.07,68.67));
      }
      if(shot==='secret'){change('tears','grieve',75.18);o.headTilt-=5*at(75.59,76.56)}
      if(shot==='shield'&&!child){
        o.look=1-1.6*at(77.83,78.53);o.headTilt-=13*at(78.21,79.15);change('hurt','grieve',78.37)
      }
      if(shot==='seat'){
        o.headTilt+=(child?-7:7)*at(80.53,82.37);
        if(!child){o.R=blend('hold','chin',at(81.05,81.89));change('hurt','tears',81.63)}
        else change('hope','wait',81.34)
      }
      if(shot==='truth'){
        if(!child){expr=t>83.15&&t<84.44?'tell':'tears';o.headTilt-=9*at(83.52,84.41)}
        else{change('wait','tears',83.68,.53);o.look+=.78*at(84,84.45)}
      }
      if(shot==='cry'||(shot==='embrace'&&child)){
        if(shot==='cry'){change('tears','cry',84.94,.15);g.tearAmount=1.14*at(85.03,85.72)}
        o.squash+=.009*sin(t*19);o.headTilt+=2.4*sin(t*13)+3*(u-.5);
      }
      if(shot==='know'){
        change('tears','grieve',89.77);o.headTilt+=7*at(89.46,90.42)
      }
      return {x,y,k,expr,opts:o};
    }
  };
}
