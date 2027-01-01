// Time in seconds of the untouched recording. Additional samples catch reactions
// that a centre-only sheet would miss. Frame 792 is the exclusive endpoint.
export const TOTAL=792;
const plan=[
  [0,'quiet','sofa','Hilom lang',[]],
  [1.54,'question','wide','Gi-post?',[]],
  [3.17,'scroll','table','Asa to?',[]],
  [5.91,'phone','table','Nakita na',[]],
  [7.55,'sisters','sofa','Nasuko si Ate',[]],
  [9.51,'reading','table','I-sure jud',[]],
  [10.91,'horn','sofa','Torotot ra?',[]],
  [12.52,'fireworks','wide','Sa New Year',[]],
  [13.33,'ask','table','Unsa’y iyaha?',[]],
  [14.23,'answer','sofa','Tubag ni Ate',[15.09]],
  [15.33,'burst','wide','Katawa',[15.53,15.92]],
  [17.05,'point','table','Pangutana',[]],
  [18.61,'repeat','table','Di ko sure',[20.47]],
  [21.05,'peek','sofa','Unsa diay?',[]],
  [22.48,'hoy','wide','Hoy, unsa?',[]],
  [23.90,'stare','sofa','Kit!',[]],
  [25.05,'end','sofa','Suko imong ate!',[26.29]]
];
export const shots=plan.map(([start,id,room,label,extras],i)=>{
  const a=Math.round(30*start),b=Math.round(30*(plan[i+1]?.[0]??26.4));
  return {id,room,label,a,b,extras};
});
export const panels=shots.flatMap((s,i)=>[Math.floor((s.a+s.b)/2),...s.extras.map(t=>Math.round(t*30))]
  .sort((a,b)=>a-b).map((frame,n)=>({frame,id:String(i+1).padStart(2,'0')+(s.extras.length?'abc'[n]:''),label:s.label})));
export const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
export const pulse=(t,at,d=.25)=>t<at?0:Math.exp((at-t)/d);
export function performanceAt(words,envelope,t){
  const open={},vowel={},active=words.filter(w=>w.s<=t&&w.e>t);
  for(const w of active){
    if(w.w.startsWith('['))continue;
    const phase=(t-w.s)/(w.e-w.s);
    const lip=Math.min(1,phase*7,(1-phase)*9);
    const energy=envelope[Math.round(t*30)]||0;
    const spelling=w.w.toLowerCase().replace(/[^a-z]/g,'');
    const vowels=spelling.match(/[aeiou]+/g)||['a'];
    vowel[w.who]=vowels[Math.floor(vowels.length*phase)].at(-1);
    const shut=phase<.18&&/^[mbp]/.test(spelling)||phase>.85&&/[mbp]$/.test(spelling);
    open[w.who]=shut?0:lip*(.22+.78*energy)*(.81+.19*Math.cos(phase*vowels.length*Math.PI*2-Math.PI));
  }
  const caption=words.filter(w=>w.w[0]!=='[' && w.s<=t && t<w.e+.074).sort((a,b)=>{
    if((a.e>t)!==(b.e>t))return a.e>t?-1:1;
    if((a.who==='laugh')!==(b.who==='laugh'))return a.who==='laugh'?1:-1;
    return b.s-a.s;
  })[0];
  const laugh=words.filter(w=>w.who==='laugh' && w.w==='Ha!').reduce((a,w)=>a+pulse(t,w.s,.085),0);
  return {caption,open,vowel,laugh};
}
