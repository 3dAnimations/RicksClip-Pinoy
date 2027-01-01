export const ink='#291c26',paper='#fff7e3',gold='#ffcc44';
export function path(g,d,c,l=0,stroke=ink){
 const p=new Path2D(d);
 if(c){g.fillStyle=c;g.fill(p);}
 if(l){g.lineWidth=l;g.strokeStyle=stroke;g.stroke(p);}
}
export function circle(g,x,y,r,c,l=0,stroke=ink){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
 if(l){g.lineWidth=l;g.strokeStyle=stroke;g.stroke();}
}
export function box(g,x,y,w,h,r,c,l=0,stroke=ink){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
 if(l){g.lineWidth=l;g.strokeStyle=stroke;g.stroke();}
}
export function label(g,s,x,y,size,c=paper,outline=0,max=510){
 g.save();g.font=size+'px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';
 if(outline){g.strokeStyle=ink;g.lineWidth=outline;g.strokeText(s,x,y,max);}
 g.fillStyle=c;g.fillText(s,x,y,max);g.restore();
}
export function star(g,x,y,r,c=gold){
 g.save();g.translate(x,y);g.scale(r/20,r/20);
 path(g,'M0 -27Q3 -3 20 0Q3 2 0 27Q-2 3 -20 0Q-2 -2 0 -27',c);g.restore();
}
export function phone(g,x,y,tilt=0){
 g.save();g.translate(x,y);g.rotate(tilt);
 box(g,-28,-78,56,96,10,'#89419e',5);
 box(g,-23,-77,50,91,9,'#cd8ced',2);
 box(g,-20,-72,26,27,6,'#efdaf2',1.8);
 for(const [i,j] of [[-13,-65],[-2,-54]]){circle(g,i,j,5,'#25293d');circle(g,i-1,j-1,1.6,'#87eaff');}
 circle(g,-14,-54,2.2,'#ffedb8');star(g,5,-24,11,paper);
 g.restore();
}
export function torotot(g,x,y,angle,bend=0,size=1){
 // A striped paper horn with a crumpling concertina joint.
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 box(g,-30,-7,47,14,5,'#17afab',4);box(g,-29,-10,7,20,3,'#70f0d2',2.4);
 path(g,'M-7 -12L46 -15V15L-7 12Z',gold,4);
 for(let j=0;j<3;j++)box(g,15+j*10,-17,10,34,4,j%2?'#d34247':'#ff7863',3);
 g.translate(42,0);g.rotate(bend);
 const shape='M0 -12Q55 -17 104 -45L104 45Q55 17 0 12Z';
 const grad=g.createLinearGradient(0,-27,0,30);
 grad.addColorStop(0,'#fff19a');grad.addColorStop(.44,'#ffca43');grad.addColorStop(1,'#f48e24');
 path(g,shape,grad);
 g.save();g.clip(new Path2D(shape));
 for(let j=0;j<3;j++)path(g,'M'+(-8+j*34)+' -51l27 102',null,16,'#e33a50');
 path(g,'M4 -6Q54 -10 106 -29',null,5,'#ffffff9a');g.restore();
 path(g,shape,null,4);g.translate(104,0);
 g.save();g.scale(.36,1);circle(g,0,0,46,'#f64846',6);circle(g,0,0,37,'#6e1734',4);
 circle(g,5,9,19,'#3a1b2a');g.restore();
 path(g,'M-7 -36Q-16 -12 -10 13',null,4,'#fff199');g.restore();
}
export function phoneInsert(g,t){
 g.save();g.translate(270,615);g.rotate(-.076+.024*Math.sin(4*t));
 box(g,-203,-141,406,443,44,'#ac63cb',8);box(g,-194,-134,388,430,39,ink);
 box(g,-183,-122,366,432,31,'#f5f0e4');box(g,-55,-126,110,23,11,ink);
 circle(g,-131,-62,25,'#25354d');star(g,-131,-62,16);
 label(g,'Kit',-70,-68,27,ink);label(g,'DEC 31',-56,-45,13,'#756980');
 for(let i=0;i<3;i++)circle(g,120+i*10,-62,3,'#574355');
 box(g,-164,-20,328,160,18,'#153d48');
 label(g,'I-SURE JUD NGA',0,17,32);label(g,'TOROTOT',0,69,58,gold);
 label(g,'RA’Y UM-UMON…',0,117,31);
 g.restore();
}
export function burst(g,x,y,r,t,c=gold){
 g.save();g.translate(x,y);g.rotate(t*.34);
 for(let i=0;i<19;i++){
   g.rotate(2*Math.PI/19);
   const end=r*(i%2?1:.81),start=end*(.42+.23*Math.cos(i*.21+3*t));
   path(g,'M0 '+start+'Q3 '+(.9*end)+' 7 '+end,null,3.3,i%4?c:paper);
   circle(g,7,end,2.9,paper);
 }
 g.restore();
}
export function shock(g,x,y,t,scale=1){
 g.save();g.translate(x,y);g.rotate(.22+.12*Math.sin(11*t));g.scale(scale,scale);
 path(g,'M-20 23L-29 -27L-9 -30L-7 22ZM1 27L15 -19L31 -8L11 31Z',gold,4);
 g.restore();
}
export function confetti(g,t,power){
 const colors=[gold,'#ff645d','#93ffdf','#ec9ef2',paper];
 g.save();g.globalAlpha=Math.min(1,power);
 for(let i=0;i<90;i++){
   const phase=i*17.325+t*(2+i%3);
   const x=((i*97.657+38*Math.sin(phase*.67)+620)%620)-40;
   const y=(3500+i*319.5+t*(119+i%7*22))%1110-75;
   if(y>200&&y<585&&x>46&&x<493)continue;
   g.save();g.translate(x,y);g.rotate(phase);g.scale(.43+Math.cos(phase)*.63,1);
   box(g,-5,-8,10,16,2,colors[i%5]);g.restore();
 }
 g.restore();
}

// Foreground decorations hang from a different plane to the window garland.
// The loose foil twists around its long axis. Each half turn shows the backing.
export function ornaments(g,t,room,lead){
 const palette=[['#f9c34e','#e36d24'],['#47cfcb','#087a8c'],['#ff8275','#bb2849']];
 g.save();
 for(const side of [-1,1]){
   const phase=t*2.34+side*1.8+lead;
   g.save();g.translate(side<0?0:540,0);g.scale(-side,1);
   // A strand of foil curls flanking the bunting, moving in the fan breeze.
   for(let k=0;k<3;k++){
     const [front,back]=palette[(k+(side>0?1:0))%3];
     const x=34+k*65+15*Math.sin(phase+k),length=119-k*25+23*Math.sin(phase+k*.71);
     const wave=phase*1.54+k*1.72;
     g.save();g.translate(x,-21);g.rotate(.17*Math.sin(phase*.97+k*.54));
     for(let j=0;j<6;j++){
       const a=wave+j*Math.PI*.96;
       const y=length*j/6,h=length/6;
       g.beginPath();g.moveTo(14*Math.cos(a),y);
       g.bezierCurveTo(19*Math.cos(a+1.24),y+h*.33,19*Math.cos(a+2.08),y+h*.67,14*Math.cos(a+Math.PI*.96),y+h);
       g.lineWidth=8.6;g.strokeStyle=Math.sin(a+1.6)>0?front:back;g.stroke();
       g.lineWidth=1.65;g.strokeStyle='#fffcce88';g.stroke();
     }
     g.restore();
   }
   // Reflections on the balloon move with its swing, near the lower frame edges.
   const y=room==='table'?904:807;
   g.translate(-29+31*Math.sin(phase),y+57*Math.sin(phase*.7)+14*Math.cos(phase*1.6));
   g.rotate(.14*Math.cos(phase)-.26);
   const [base,shade]=palette[side<0?1:2];
   const light=g.createRadialGradient(28,-44,8,-3,-8,109);
   light.addColorStop(0,'#fffae9');light.addColorStop(.16,base);light.addColorStop(.68,shade);light.addColorStop(1,'#451a48');
   path(g,'M-7 94L-15 110L9 111L0 94Z',shade);
   path(g,'M0 102q-40 21 10 61t7 83',null,2.3,gold);
   path(g,'M0 96C-78 58 -101 -82 -14 -96C78 -114 95 37 0 96Z',light,1.1,'#ffffff6b');
   path(g,'M24 -75Q56 -61 56 -15',null,7,'#fff9bb9e');
   path(g,'M23 61Q54 37 56 8',null,4,'#fff1c28c');
   star(g,39,-58,8+5*Math.cos(phase*4),paper);g.restore();
 }
 g.restore();
}
