// The recording fixes each starting frame. Use [a,b) for shots and frame for stills.
const chapters = {
  1:'Pagpatak ng dose',7:'Isang bati',12:'Mga sagot na binura',16:'Ang buong taon',
  22:'Ang talagang masakit',27:'Noon at ngayon',32:'Ang resolusyon',38:'Ang tanong',46:'Seen',49:'Kasama si Josh'
};
const direction = [
  ['host','Salubong','Dahan-dahang lapit','Kumaway si Josh sa harap ng mga ilaw ng lungsod.'],
  ['party','Unang minuto','Malawak na kuha sa sala','Itinaas ni Bianca ang torotot. Nakangiti pa si Rhea.'],
  ['premonition','Sino ang nauna?','Sikip sa mga mata','Napatigil sa pagkaway si Rhea at napatingin sa ibaba.'],
  ['midnight','Alas-dose','Tingala sa orasan','Nagpatong ang mga kamay ng orasan sa dose.'],
  ['outside','Pumutok sa labas','Lutang sa ibabaw ng mga bubong','Sumabog ang pulang paputok at bumuka ang gintong kasunod.'],
  ['flash','Liwanag sa bintana','Kaliwa pakanan','Lumingon si Rhea sa kislap. Nasilayan ang dalawang bituin sa buhok niya.'],
  ['buzz','May nag-text','Tuwid mula sa itaas','Umilaw ang phone sa tabi ng tasa. Umusog ito sa ikalawang vibrate.'],
  ['hello','Happy New Year','Mula sa mga mata ni Rhea','Itaas ang phone. Hayaang mabasa ang buong bati at pangalan ni Kenji.'],
  ['kenji','Nakilala niya','Lapit sa mukha','Bumuka ang mga mata at unti-unting umangat ang sulok ng labi.'],
  ['scroll','Isang taong pagitan','Dumaan sa gilid ng phone','Hinagod ng hinlalaki ang chat. Mag-isa ang bagong mensahe.'],
  ['exception','Ngayong araw lang','Baling sa mukha','Ngumiti si Rhea nang bahagya bago itinaas ang isa pang kamay.'],
  ['draft','Happy New Year din.','Sa ibabaw ng keyboard','Lumabas ang sagot nang paisa-isang letra. Nanatili ang daliri sa ibabaw ng send.'],
  ['delete','Unang pagbura','Lapit sa backspace','Umatras ang daliri at nabura ang buong linya.'],
  ['retry','Sumubok ulit','Pahilis sa kanan','Sinimulan niyang muli ang bati.'],
  ['erase','Blangko ulit','Tigil sa cursor','Nawala ang mga letra. Kumurap ang cursor at bumaba ang kamay.'],
  ['calendar','Labindalawang buwan','Taas mula sa mesa','Dumaan ang mga pahina ng kalendaryo sa tabi ng phone.'],
  ['morning','Walang good morning','Sa tabi ng tasa','Pumasok ang araw sa mesa. Madilim pa rin ang screen.'],
  ['kumusta','Walang kumusta','Habol sa tingin','Sumilip si Rhea sa phone sa umaga. Bumaba ulit ang kamay.'],
  ['rain','Walang okay ka lang ba','Palapit sa salamin','Sa likod ng mga patak ng ulan, yakap niya ang sarili.'],
  ['now','Balik sa Enero','Tapat ng bintana','Ibinalik ng gintong kislap ang saya ng salu-salo.'],
  ['heart','May puso pa','Lapit sa dulo ng mensahe','Tumigil ang tingin sa pulang puso sa tabi ng bati.'],
  ['falter','Nabitin ang ngiti','Tatlong-kapat na kuha','Bumaba ang kilay at nawala ang ngiti ni Rhea.'],
  ['year','Lumipas ang isang taon','Mula sa itaas','Nagpatong-patong ang mga pahina hanggang sa Disyembre.'],
  ['ache','Tahimik ang phone','Malapit sa mata','Namasa ang mga mata niya. Ibinaba niya ang phone nang bahagya.'],
  ['noise','Mga pagbati','Sundan ang pagkaway','Kumaway si Bianca mula sa kabilang bahagi ng sala.'],
  ['apart','Lahat binabati ng lahat','Palayo sa dalawa','Masayang bumati si Bianca. Tumango si Rhea, hawak pa rin ang phone.'],
  ['before','Noong nakaraang taon','Paglapit sa alaala','Sumabay si Rhea sa bilang habang tumitingin sa labas ng frame.'],
  ['touch','Ang kamay noon','Unang panauhan','Nasa gitna ang pulseras ni Rhea nang magtagpo ang mga kamay.'],
  ['hold','Pagsapit ng dose','Lapit sa magkahawak na kamay','Humigpit ang hawak. Pumuti ang gilid ng mga daliri sa liwanag ng paputok.'],
  ['instead','Ang hawak ngayon','Parehong puwesto ng pulso','Sa susunod na kislap, ang phone na ang nasa pagitan ng mga kamay.'],
  ['alone','Mag-isa sa Media Noche','Malawak na kuha','Umatras ang tingin mula sa handa. Si Rhea lang ang nakaupo sa mesa.'],
  ['resolve','Ang paalala','Sundan ang kamay','Inalis ni Rhea ang tingin sa phone at sinalat ang kuwaderno.'],
  ['notebook','Bagong taon, bagong ako','Mula sa itaas','Bumuklat ang kuwaderno sa pahina ng mga balak ngayong taon.'],
  ['forget','Kalimutan siya','Lapit sa unang linya','Huminto ang dulo ng lapis sa tabi ng unang pangako.'],
  ['again','Ang unang ginawa','Kislap pabalik','Naalala niya ang pag-abot sa phone kasabay ng putok sa labas.'],
  ['lookup','K pa lang','Mula sa mga mata ni Rhea','Sunod-sunod na lumabas ang mga letra ng pangalan sa search.'],
  ['result','Kenji','Lapit sa resulta','Naiwan ang daliri sa ibabaw ng nag-iisang pangalang hinahanap.'],
  ['return','Balik sa mensahe','Palapit sa balikat','Bumalik siya sa usapan at nag-atubiling muli.'],
  ['choose','Desisyon niya','Malapit sa kuwaderno','Isang guhit ng lapis ang tumawid sa unang resolusyon.'],
  ['pause','Huminto muna','Sundan ang paghinga','Mula sa mga kamay, itinaas ni Rhea ang tingin.'],
  ['reflection','Tanong sa sarili','Palapit sa bintana','Tumingin siya sa labas at huminga nang malalim.'],
  ['want','Ano ba talaga?','Tapat ng mukha','Saglit na kumunot ang noo niya sa liwanag ng phone.'],
  ['greeting','Ang bati','Pahilis na lapit sa screen','Muling binasa ang tatlong salita. Nasa ibaba pa rin ang daliri.'],
  ['sure','O katiyakan?','Malapit sa kabilang pisngi','Dahan-dahan niyang inilapit sa dibdib ang phone.'],
  ['remember','Hindi nakalimutan','Sagad sa mata','Bumagsak ang isang luha. Napapikit siya.'],
  ['seen','Seen lang','Mula sa mga mata ni Rhea','Mababasa ang Seen. Inalis ang daliri at nanatiling walang sagot.'],
  ['care','May pakialam pa rin','Taas mula sa mesa','Binitiwan niya ang phone nang nakataob. Kita ang buwan sa likod nito.'],
  ['release','Pagod nang umasa','Lapit at dahan-dahang layo','Bumaba ang mga balikat. Namuo ang munting ngiti nang dumilat siya.'],
  ['ask','Sino ang bumati?','Balik kay Josh','Humarap si Josh sa manonood at ibinuka ang isang kamay.'],
  ['reply','Kailangan pa bang sagutin?','Lapit sa mukha ni Josh','Nagtaas siya ng isang kilay at naghintay sandali.'],
  ['daily','Usapang puso','Hanggang dibdib','Tumango si Josh at nag-thumbs up.'],
  ['follow','Follow ka','Pabalik sa unang puwesto','Kumaway si Josh. Tumugma sa unang kislap ang huling paputok.']
];
// Additional action/reveal positions are separate from the 52 shot midpoints.
const extra=[
  [13.99,'Dumating ang notification'],[23.99,'Buong sagot bago burahin'],[25.47,'Unang blangkong draft'],
  [26.48,'Muling sinimulang sagot'],[27.78,'Walang naipadala'],[49.33,'Huling bilang'],
  [52.19,'Huling kislap ng alaala'],[64.91,'Mga letra ng pangalan'],[69.66,'Nakatawid na ang guhit'],
  [80.71,'Naiwan sa Seen'],[86.15,'Ang huling ngiti']
];
export function plan(phrases,seconds){
  if(phrases.length!==direction.length)throw Error('Check recording against shot table');
  const total=Math.ceil(seconds*30);
  let chapter;
  const shots=direction.map(([key,label,camera,action],i)=>{
    const id=i+1;
    chapter=chapters[id]||chapter;
    const s=i===0?0:phrases[i].s,e=phrases[id]?.s??seconds;
    return {id,key,label,chapter,s,e,a:Math.round(s*30),b:i===phrases.length-1?total:Math.round(e*30),text:phrases[i].text,camera,action}
  });
  const panels=[
    ...shots.map(s=>({frame:Math.floor((s.a+s.b)/2),label:s.label})),
    ...extra.map(([t,label])=>({frame:Math.round(t*30),label}))
  ].sort((a,b)=>a.frame-b.frame);
  let last;
  for(const [i,p] of panels.entries()){
    const shot=shots.findLast(s=>s.a<=p.frame);
    const f=shot===last?Math.round((panels[i-1].frame+p.frame)/2):shot.a;
    p.at=shot===last?f/30:shot.s;p.shot=shot.id;p.id=String(i+1).padStart(2,'0');last=shot;
  }
  return {total,shots,panels}
}
