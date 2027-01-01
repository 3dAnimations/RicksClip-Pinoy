// These drawing extensions run only inside the project toon bundle.
// Importing the source standalone also exposes plain outfit data to the shot planner.
if (typeof FACES !== 'undefined') {
  EYES.glint=(g,x,y)=>{
    ell(g,x,y,8.5,13,FC,0); ell(g,x-2,y-5,2.7,3,'#fff8de',0);
    ell(g,x*1.58,y+23,12,5,'#f5ad8c66',0);
  };
  EYES.hush=(g,x,y)=>line(g,qc([x-12,y-1],[x,y+9],[x+12,y-1]),6,FC);
  EYES.wet=(g,x,y,s)=>{
    EYES.glint(g,x,y); ell(g,x,y+10,9,3.5,'#6aa4b5',0);
    ell(g,x+s*5,y+11,3,1.5,'white',0);
  };
  EYES.rain=(g,x,y,s)=>{
    const k=x+8*s;
    const f=g.tearAmount==null?1:Math.min(1,Math.max(.01,g.tearAmount-(s>0?.12:0)));
    g.save();g.translate(0,y);g.scale(1,f);g.translate(0,-y);
    line(g,qc([k,y+4],[k+5*s,y+26],[k+s*2,y+43]),9,'#79b7c7');
    ell(g,k+s*2,y+44,5.5,7,'#79b7c7',0);
    line(g,qc([k-1,y+4],[k+4*s-1,y+24],[k+1*s-1,y+39]),3,'#d9f9ff');
    ell(g,k+s*2-1,y+45,2,2.5,'white',0);
    g.restore();EYES.hush(g,x,y);
  };
  RMOUTH.soft=(g,x,y)=>line(g,qc([x-17,y],[x+3,y+11],[x+18,y-2]),6,FC);
  RMOUTH.prayer=(g,x,y)=>ell(g,x,y+4,6,7,FC,0);
  const mood=(eyes,b,mouth)=>({eyes:[eyes,eyes],brows:[b,b],mouth});
  RMOUTH.spoken=(g,x,y)=>{
    const v=g.voiceAmount||0,r=g.roundVowel?.6:1;
    if(v<.1)return RMOUTH.small(g,x,y);
    ell(g,x,y+3,(9+8*v)*r,2+12*v,FC,2);
    if(v>.48)ell(g,x,y+4+v*6,(4+5*v)*r,2.5*v,'#dc7567',0)
  };
  FACES.say=mood('glint',[-5,-1,5],'spoken');
  FACES.whisper=mood('hush',[-9,4,3],'spoken');
  FACES.tell=mood('wet',[-10,6,4],'spoken');
  FACES.hope=mood('glint',[-5,2,7],'soft');
  FACES.kind=mood('hush',[-5,4,4],'soft');
  FACES.wait=mood('glint',[-9,3,7],'prayer');
  FACES.hurt=mood('glint',[-10,6,4],'tinyfrown');
  FACES.pray=mood('hush',[-7,4,4],'prayer');
  FACES.grieve=mood('hush',[-12,6,5],'tinyfrown');
  FACES.tears=mood('wet',[-12,6,4],'squiggle');
  FACES.cry=mood('rain',[-12,7,3],'frown');
  FACES.love=mood('wet',[-8,4,5],'soft');
  HATS.isko=(g,x,y,o)=>{
    const p=[...qc([-99,-6],[-124,-82],[-58,-111]),...qc([-58,-111],[-44,-119],[-71,-135]),
      ...qc([-71,-135],[-21,-140],[-9,-120]),...qc([-9,-120],[44,-146],[67,-121]),
      [45,-112],...qc([45,-112],[124,-98],[99,-7]),...qc([99,-7],[76,-34],[71,-64]),
      ...qc([71,-64],[39,-49],[4,-57]),[15,-71],...qc([15,-71],[-30,-52],[-60,-54]),[-47,-73],[-76,-60]];
    softShade(g,p,8,-90,130,o.hair,'#221613');P(g,p);fillLine(g,null,8);
    line(g,qc([-81,-74],[-57,-106],[-15,-101]),7,'#6a4533');
    line(g,[[3,-101],[13,-102]],6,'#6a4533');
  };
  HAIR_BEHIND.rosa=(g,x,y,o)=>{
    ell(g,x+40,y-112,44,42,o.hair,8);
    line(g,qc([x+20,y-139],[x+52,y-158],[x+68,y-123]),6,'#ae9280');
    ell(g,x+40,y-98,44,12,'#a3393e',4);
  };
  HATS.rosa=(g,x,y,o)=>{
    HATS.hair(g,x,y-6,o);
    for (let s of [-1,1]){
      line(g,qc([s*44,-101],[s*83,-84],[s*91,-42]),6,'#c5aca0');
      line(g,qc([s*62,-104],[s*92,-87],[s*96,-61]),3,'#f6dbc6');
      ell(g,s*98,24,9,9,'#ffd178',4);
    }
  };
  HATS.domeng=(g,x,y,o)=>{
    HATS.hair(g,x,y-4,o);
    for (const s of [-1,1]){
      line(g,qc([s*79,-68],[s*98,-55],[s*96,-24]),8,'#a08a7e');
      line(g,[[s*62,8],[s*72,12]],3,'#ab8a76');
    }
  };
  OUTFIT.pasko=(g,b,o)=>{
    OUTFIT.tee(g,b,o);
    const y=b.y0;
    if(o.kid){
      for(const j of [57,65,117])line(g,[[-80,y+j],[80,y+j]],j==65?4:7,'#b8622d');
      const points=Array.from({length:10},(_,i)=>{
        const t=i*Math.PI/5,r=i%2?12:26;return [Math.sin(t)*r,y+89-Math.cos(t)*r]
      });
      P(g,points);fillLine(g,'#fff6d2',4,'#87452b');
    } else if(o.hairStyle==='rosa'){
      P(g,[[-49,y+15],[-36,y+15],[-30,y+73],[30,y+73],[36,y+15],[49,y+15],[46,y+96],[73,y+128],[74,y+175],[-74,y+175],[-73,y+128],[-46,y+96]]);
      fillLine(g,'#ffedc7',4);
      line(g,[[-69,y+161],[69,y+161]],5,'#c98b4d');
      for(const x of [-27,0,27]){
        for(const s of [-1,1])ell(g,x+s*4,y+122,4,7,'#458071',0,s*.8);
        ell(g,x,y+114,5,5,'#b23e3e',0);
      }
    } else {
      P(g,[[-45,y+22],[0,y+39],[45,y+22],[28,y+80],[0,y+59],[-28,y+80]]);fillLine(g,'#cf9056',4);
      line(g,[[0,y+61],[0,y+154]],3,'#422e24');
      for(const j of [80,109,138])ell(g,6,y+j,3,3,'#ffdea0',0);
      P(g,[[19,y+87],[52,y+87],[51,y+116],[36,y+124],[19,y+116]]);fillLine(g,'#a1673e',3);
    }
  };
}
export const CAST = {
  rosa: {name:'Aling Rosa',outfit:'pasko',top:'#b3413b',pants:'#335459',hairStyle:'rosa',hair:'#705344',glasses:'round'},
  isko: {name:'Isko',outfit:'pasko',kid:true,top:'#f6bd45',pants:'#396379',hairStyle:'isko',hair:'#422a21'},
  domeng: {name:'Mang Domeng',outfit:'pasko',top:'#90563c',pants:'#33383f',hairStyle:'domeng',hair:'#382721',moustache:'#4a3021'}
};
