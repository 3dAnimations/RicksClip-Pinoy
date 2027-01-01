// Project-only additions to the house rig. build_toon.py copies this block into toon.js.
if(typeof FACES!=='undefined'){
  const sparkle=(g,x,y,r,c,border=0)=>{
    const a=Array.from({length:8},(_,j)=>[x+Math.cos(j*Math.PI/4)*r*(j%2?.34:.82),y+Math.sin(j*Math.PI/4)*r*(j%2?.34:1.18)]);
    P(g,a);fillLine(g,c,border,FC)
  };
  const mood=(eyes,brow,mouth,other=brow)=>({eyes:[eyes,eyes],brows:[brow,other],mouth});
  EYES.gleam=(g,x,y,s)=>{
    ell(g,x+s*12,y+25,12,5,'#ee938c75',0);
    ell(g,x,y,8.8,13,FC,0);
    ell(g,x-2,y-5,2.8,3.3,'#fff9dd',0);
    line(g,[[x+4*s,y-7],[x+11*s,y-10]],3.1,FC)
  };
  EYES.filling=(g,x,y,s)=>{
    EYES.gleam(g,x,y,s);
    ell(g,x,y+10,9.5,4,'#70bbd4',0);
    ell(g,x+3*s,y+9,3.5,1.7,'#fcfffb',0);
    if(s===1){
      const d=g.tearDrop??1;
      line(g,qc([x+6,y+11],[x+9,y+13+15*d],[x+7,y+12+32*d]),7,'#82cde6');
      ell(g,x+7,y+12+32*d,4.4,5.8,'#82cde6',0);
      ell(g,x+5,y+10+32*d,1.5,2.8,'white',0);
    }
  };
  EYES.release=(g,x,y,s)=>{
    line(g,qc([x-12,y],[x,y+10],[x+12,y]),6,FC);
    ell(g,x+s*12,y+21,12,5,'#ee938c66',0)
  };
  RMOUTH.halfsmile=(g,x,y)=>line(g,qc([x-17,y+1],[x+6,y+12],[x+20,y-3]),6,FC);
  RMOUTH.gasp=(g,x,y)=>ell(g,x,y+3,6.3,7.2,FC,0);
  RMOUTH.falter=(g,x,y)=>line(g,qc([x-16,y+6],[x+4,y-5],[x+17,y+6]),5.7,FC);
  FACES.spark=mood('gleam',[-1,1,8],'smile');
  FACES.still=mood('gleam',[-8,-4,6],'gasp',[-4,-6,6]);
  FACES.hope=mood('gleam',[-7,5,4],'halfsmile');
  FACES.doubt=mood('gleam',[-10,-4,5],'tiny',[-3,6,4]);
  FACES.ache=mood('filling',[-11,8,4],'falter');
  FACES.quiet=mood('release',[-5,4,5],'halfsmile');
  FACES.tired=mood('release',[-9,8,3],'falter');
  FACES.concern=mood('gleam',[-8,4,6],'tinyfrown',[-4,7,3]);
  FACES.cheer=mood('gleam',[-6,-2,8],'open');
  // Rhea's rounded shoulder-length bob, swept to one side. The clips are a pair
  // of four-point stars, a detail repeated on her belt and skirt.
  HAIR_BEHIND.bobNY=(g,x,y,o)=>{
    g.save();g.translate(x,y);
    const sway=g.hairSway||0;
    const p=[...qc([-109,1],[-111,-113],[0,-113]),...qc([0,-113],[110,-113],[110,19]),
      ...qc([110,19],[109,89],[134+sway,105]),
      ...qc([134+sway,105],[120+sway,141],[68+sway,136]),[46,121],[-54,120],
      ...qc([-54,120],[-104+sway,145],[-132+sway,108]),...qc([-132+sway,108],[-108,80],[-109,1])];
    P(g,p);fillLine(g,o.hair,8,FC);
    for(const s of [-1,1])line(g,qc([s*96,51],[s*97+sway,99],[s*110+sway,108]),4,'#6b4141');
    g.restore();
  };
  HATS.bobNY=(g,x,y,o)=>{
    const p=[...qc([-103,13],[-137,-111],[-30,-123]),...qc([-30,-123],[8,-137],[36,-116]),
      ...qc([36,-116],[119,-113],[105,17]),...qc([105,17],[91,4],[86,-40]),
      ...qc([86,-40],[66,-46],[44,-84]),...qc([44,-84],[16,-66],[-9,-75]),
      [0,-87],...qc([0,-87],[-27,-74],[-67,-69]),...qc([-67,-62],[-75,-22],[-103,13])];
    softShade(g,p,-35,-129,164,'#4c2e30',o.hair);P(g,p);fillLine(g,null,8,FC);
    line(g,qc([-91,-68],[-67,-112],[-12,-111]),6,'#916058');
    line(g,qc([-72,-78],[-55,-96],[-45,-96]),3,'#c48770');
    line(g,qc([51,-101],[77,-94],[86,-72]),6,'#784543');
    sparkle(g,79,-67,15,'#ffd264',3);sparkle(g,96,-45,9,'#fff1ab',2.5);
    for (let s of [-1,1]){
      ell(g,s*96,39,7.5,7.5,'#ffda8b',3.7);
      ell(g,s*96-2,36.5,2.7,2.7,'#fff8e3',0)
    }
  };
  OUTFIT.rubyNY=(g,b,o)=>{
    const y=b.y0;g.fillStyle=o.top;g.fillRect(-90,y-10,180,b.h+20);
    for(let s of [-1,1]){
      line(g,qc([s*34,y+12],[s*26,y+48],[0,y+61]),2.5,'#ffdf90');
      line(g,qc([s*37,y+124],[s*40,y+170],[s*70,y+210]),4.2,'#af253c');
      for(let a of [1,2])line(g,[[s*a*17,y+123],[s*a*25,y+225]],2.3,'#8a1d34');
    }
    ell(g,0,y+63,5,6,'#ffdf82',2);
    g.fillStyle='#812034';g.fillRect(-76,y+97,152,16);
    line(g,[[-79,y+113],[79,y+113]],3,'#561730');
    sparkle(g,0,y+105,13,'#ffd573',3);
    for(const [x,dy,r] of [[-19,159,7],[26,145,4],[44,173,6],[2,188,4],[-44,139,4],[-35,182,4]])sparkle(g,x,y+dy,r,'#ffd580');
    line(g,[[-82,y+205],[82,y+205]],4,'#ffaf72')
  };
  HAIR_BEHIND.twinsNY=(g,x,y,o)=>{
    g.save();g.translate(x,y);
    for (let s of [-1,1]){
      g.save();g.scale(s,1);g.rotate((g.hairSway||0)*.006*s);
      const p=[...qc([92,-41],[155,-53],[151,28]),...qc([151,28],[151,47],[167,62]),
        ...qc([167,62],[117,84],[107,25]),[87,-22]];
      P(g,p);fillLine(g,o.hair,7.5,FC);line(g,qc([127,-20],[141,-7],[139,20]),5,'#695571');
      ell(g,105,-26,11,19,'#4edacc',4,.3);g.restore()
    }
    g.restore()
  };
  HATS.twinsNY=(g,x,y,o)=>{
    const p=[...qc([-100,10],[-133,-108],[-20,-117]),...qc([-20,-117],[97,-142],[108,-31]),
      [101,11],[82,-38],[65,-68],[57,-48],[42,-68],[-8,-65],[0,-78],[-60,-63],[-79,-14],[-82,-41]];
    P(g,p);fillLine(g,o.hair,8,FC);
    line(g,qc([-80,-74],[-51,-106],[1,-104]),6,'#725a76');
    line(g,qc([38,-101],[62,-97],[78,-78]),5,'#55415c');
    for(const s of [-1,1])for(let k=0;k<3;k++)ell(g,s*(52+k*8),13+4*(k%2),2,2,'#be846b',0)
  };
  OUTFIT.hoodieNY=(g,b,o)=>{
    OUTFIT.hoodie(g,b,o);
    const y=b.y0;
    for (const s of [-1,1]){
      line(g,[[s*14,y+32],[s*16,y+72]],4,'#ead7ec');
      ell(g,s*16,y+70,3.2,6,'#49d1ca',2);
    }
    ell(g,0,y+107,20,18,'#59d9c9',3);
    for (const s of [-1,1])ell(g,s*6,y+103,2.3,3.8,FC,0);
    line(g,qc([-8,y+111],[1,y+119],[8,y+111]),2.8,FC);
    g.fillStyle=o.pants;g.fillRect(-88,y+195,176,50)
  };
}
export const CAST = {
  rhea: {name:'Rhea',outfit:'rubyNY',top:'#d93846',hairStyle:'bobNY',hair:'#311e26'},
  bianca: {name:'Bianca',outfit:'hoodieNY',top:'#8651a7',pants:'#292234',hairStyle:'twinsNY',hair:'#292033'}
};
