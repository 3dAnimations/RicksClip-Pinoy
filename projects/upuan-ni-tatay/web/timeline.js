// Times follow the actual take, including its breaths. Frame boundaries are [a,b).
const cues=[
  [0,"host","Kasama si Josh"],
  [1.7,"feast","Ang handa sa Noche Buena"],
  [3.75,"empty","May bakanteng upuan"],
  [6.52,"rosa","Si Aling Rosa"],
  [9.94,"ham","Ang hamon"],
  [11.918,"food","Keso at spaghetti"],
  [14.19,"serve","Sa dulo ng mesa"],
  [15.83,"place","Ang huling plato"],
  [18.26,"photo","Para kay Mang Domeng"],
  [19.84,"saudi","Sa malayong Saudi"],
  [22.58,"years","Labinlimang Pasko"],
  [25.5,"call","Ang dating video call"],
  [27.05,"watch","Nakikinig si Isko"],
  [28.94,"promise","“Next year, uuwi na ako.”"],
  [31.4,"smile","Umaasa si Isko"],
  [33.71,"look","Sa pagkakataong ito"],
  [36.29,"shoes","Tsinelas sa may pinto"],
  [38.72,"hall","Baka dumating si Tatay"],
  [40.62,"walk","Magkasama sa Simbang Gabi"],
  [42.13,"church","Sa harap ng simbahan"],
  [42.96,"candle","Isang kandila"],
  [44.49,"prayer","Paulit-ulit na dasal"],
  [46.72,"please","“Sana umuwi si Tatay.”"],
  [49,"mother","Ang tingin ni Nanay"],
  [51.1,"together","Magkahawak-kamay"],
  [52.6,"still","Umaasa pa rin"],
  [55,"dawn","Lumipas ang Simbang Gabi"],
  [56.64,"dec","Bawat gabi ng Disyembre"],
  [59.2,"nights","Gabi-gabi sa mesa"],
  [60.73,"china","Wala pa ring laman"],
  [63.5,"clock","Hatinggabi"],
  [65.79,"ring","Ang tawag kay Nanay"],
  [67.42,"shock","Hindi si Tatay"],
  [69.57,"agency","Ang tumatawag"],
  [70.55,"jan","Noong Enero"],
  [72.53,"helmet","Ang aksidente sa trabaho"],
  [74.45,"secret","Ang itinagong balita"],
  [77.04,"shield","Pasko ni Isko"],
  [79.42,"seat","Sa harap ng upuan"],
  [82.93,"truth","Nagsabi na si Nanay"],
  [84.9,"cry","Luha ni Isko"],
  [86.4,"reach","Hindi niya inalis ang plato"],
  [88.94,"know","Nauunawaan na niya"],
  [90.55,"visitor","Hindi para sa bisita"],
  [92.9,"embrace","Isang yakap"],
  [94.15,"home","Hindi na makakauwi"],
  [96.18,"memory","Pagmamahal na nananatili"],
  [98.82,"question","Sa mesa ninyo, sino ang kulang?"],
  [101.63,"close","Tungkol sa pamilya"],
  [104.33,"follow","Follow ka"],
];
export const TOTAL=3150;
export const shots=cues.map(([t,key,label],i)=>({
  a:Math.round(t*30), b:cues[i+1]?Math.round(cues[i+1][0]*30):TOTAL, key,label
}));
const inserts=[
  [37.99,'Pagkakapantay ng tsinelas'],
  [87.99,'Iniwan ni Isko ang plato']
];
export const panels=[
  ...shots.map(s=>({frame:Math.floor((s.a+s.b)/2),label:s.label})),
  ...inserts.map(([t,label])=>({frame:Math.round(30*t),label}))
].sort((a,b)=>a.frame-b.frame).map((p,i)=>({...p,id:String(i+1).padStart(2,'0')}));
