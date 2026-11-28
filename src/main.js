import './leaflet-setup.js';
import 'leaflet.markercluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import './map.css';

const COLLECT = "28/11/2026";
const SRC = {
  ausen: {name:"Au-Sénégal : loyers par quartier 2026", url:"https://www.au-senegal.com/combien-coute-un-logement-a-dakar-les-loyers-par-quartier-en-2026,18149.html?lang=fr"},
  exsn: {name:"Expat.com : se loger au Sénégal (avr. 2026)", url:"https://www.expat.com/en/guide/africa/senegal/12216-accommodation-in-senegal.html"},
  exdk: {name:"Expat.com : louer à Dakar (mars 2026)", url:"https://www.expat.com/en/guide/africa/senegal/dakar/37430-renting-in-dakar.html"},
  exth: {name:"Expat.com : se loger à Thiès (2020)", url:"https://www.expat.com/en/guide/africa/senegal/12217-accommodation-in-thies.html"},
  exsl: {name:"Expat.com : se loger à Saint-Louis", url:"https://www.expat.com/en/guide/africa/senegal/12215-accommodation-in-saint-louis.html"}
};

// Quartiers (coordonnées approximatives) ; m2 = loyer F CFA/m²/mois publié par Au-Sénégal
const Q = {
  "Plateau":{r:"Dakar",ll:[14.668,-17.436],m2:[6000,15000]},
  "Médina":{r:"Dakar",ll:[14.684,-17.448],m2:[2000,4500]},
  "Fann":{r:"Dakar",ll:[14.690,-17.463],m2:[3000,4500]},
  "Fann Résidence":{r:"Dakar",ll:[14.697,-17.470],m2:[6000,13000]},
  "Point E":{r:"Dakar",ll:[14.700,-17.458],m2:[4500,8000]},
  "Mermoz":{r:"Dakar",ll:[14.709,-17.475],m2:[3000,7000]},
  "Sacré-Cœur":{r:"Dakar",ll:[14.721,-17.466],m2:[3000,6500]},
  "Liberté / Sicap":{r:"Dakar",ll:[14.716,-17.454],m2:[3000,6500]},
  "Ouest Foire":{r:"Dakar",ll:[14.743,-17.469],m2:[2800,5000]},
  "Ouakam":{r:"Dakar",ll:[14.722,-17.490],m2:[2800,8000]},
  "Mamelles":{r:"Dakar",ll:[14.727,-17.503],m2:[2800,8000]},
  "Ngor":{r:"Dakar",ll:[14.749,-17.513],m2:[7000,18000]},
  "Almadies":{r:"Dakar",ll:[14.741,-17.522],m2:[7000,18000]},
  "Yoff":{r:"Dakar",ll:[14.757,-17.472],m2:[3000,6000]},
  "Hann Maristes":{r:"Dakar",ll:[14.727,-17.432],m2:[2500,6000]},
  "Cité Mourtada":{r:"Dakar",ll:[14.737,-17.458]},
  "Diamniadio":{r:"Dakar",ll:[14.718,-17.183]},
  "Yenne / Toubab Dialaw":{r:"Petite Côte",ll:[14.632,-17.160]},
  "Thiès":{r:"Thiès",ll:[14.791,-16.926]},
  "Somone":{r:"Petite Côte",ll:[14.487,-17.086]},
  "Saly":{r:"Petite Côte",ll:[14.447,-17.012]},
  "Mbour":{r:"Petite Côte",ll:[14.418,-16.965]},
  "Warang":{r:"Petite Côte",ll:[14.385,-16.946]},
  "Saint-Louis Île":{r:"Saint-Louis",ll:[16.025,-16.505]},
  "Langue de Barbarie":{r:"Saint-Louis",ll:[16.010,-16.512]},
  "Sor":{r:"Saint-Louis",ll:[16.018,-16.488]}
};

const L = [];
// ---- Annonces réelles (Expat.com, particuliers) ----
const real = [
 {t:"Appartement 3 chambres, Yoff aéroport",q:"Yoff",p:400000,st:"moy",rooms:"3 ch · 2 sdb · 2e étage",furn:"Non précisé",av:"good",avt:"Publiée il y a ~1 mois",feat:"Parking, ménage inclus, gardiennage, terrasse, longue durée, proche plage et écoles",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/812799-beautiful-4-room-apartment-for-rent-in-yoff-airport.html",note:"Une seconde annonce du même annonceur (Yoff Virage, même prix) semble être un doublon."},
 {t:"Appartement 3 chambres lumineux, Yoff Virage",q:"Yoff",p:400000,st:"moy",rooms:"3 ch · salon + séjour · 2 sdb",furn:"Non précisé",av:"good",avt:"Publiée il y a ~2 mois",feat:"Balcons, 2e étage",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/810425-clean-and-bright-4-room-apartment-in-yoff-airport-near-the-774005141.html",off:[0.004,0.006],note:"Prix affiché sans période ; mensuel probable."},
 {t:"F3 meublé, Ouakam Montagne Rouge",q:"Ouakam",p:450000,st:"moy",rooms:"2 ch (1 suite) · 2 sdb",furn:"Meublé",av:"warn",avt:"Publiée il y a ~10 mois",feat:"Ménage inclus, résidence sécurisée, bail 6 ou 12 mois",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/801291-furnished-2-bedroom-apartment-ouakam-montagne-rouge-dakar.html",note:"Prix affiché « 450 », probablement 450 000 F : à confirmer.",chk:true},
 {t:"Appartement meublé 2 chambres, Cité Mourtada (VDN)",q:"Cité Mourtada",p:45000*30,daily:45000,st:"haut",rooms:"2 ch avec sdb · salon",furn:"Meublé",av:"warn",avt:"Publiée il y a ~2 ans, « disponible immédiatement »",feat:"Wi-Fi, climatisation, TV, proche VDN et hypermarché, courte et longue durée",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/770737-furnished-3-room-apartment-for-short-and-long-term-rental.html",note:"Tarif à la nuitée (45 000 F/jour) ; un mois négocié coûte souvent bien moins que 30 nuits."},
 {t:"Studio meublé avec balcon, Ouakam",q:"Ouakam",p:20000*30,daily:20000,st:"moy",rooms:"1 ch · salon · bureau",furn:"Meublé",av:"warn",avt:"Publiée il y a ~2 ans",feat:"Balcon, lit king size, courte et longue durée",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/761504-furnished-apartment-with-balcony-and-king-size-bed.html",off:[-0.004,0.005],note:"Tarif à la nuitée (20 000 F/jour)."},
 {t:"Villa « Maison Pierres » 3 chambres, Yenne-sur-Mer",q:"Yenne / Toubab Dialaw",p:1100000,st:"haut",rooms:"3 ch · 4 sdb · jardin",furn:"Meublée",av:"good",avt:"Date non affichée",feat:"Matériaux naturels, terrasses, jardin zen, parking, proche plage, à 40 min de Dakar",url:"https://www.expat.com/en/housing/africa/senegal/dakar/39-houses-for-rent/738949-yenne-sur-mer-maison-pierres-40min-from-dakar.html"},
 {t:"Appartement meublé vue mer, Yenne",q:"Yenne / Toubab Dialaw",p:null,st:"moy",rooms:"2 ch · 1 sdb",furn:"Meublé",av:"warn",avt:"Date non affichée",feat:"Terrasse vue mer, plage au pied, parking, ménage inclus",url:"https://www.expat.com/en/housing/africa/senegal/dakar/40-flats-for-rent/782538-furnished-apartment-in-a-small-village-near-dakar-senegal.html",off:[-0.004,0.004],note:"Prix affiché « 100 F/semaine », manifestement tronqué : à demander.",chk:true},
 {t:"Villa neuve de luxe avec piscine, Saly",q:"Saly",p:null,st:"haut",rooms:"Piscine · garage",furn:"Meublée",av:"good",avt:"Publiée il y a ~3 mois, neuve (2026)",feat:"Piscine privée, vidéosurveillance, personnel de maison en option, location à l'année",url:"https://www.expat.com/en/housing/africa/senegal/39-houses-for-rent/809802-yearly-rental-of-a-very-recently-built-luxury-villa-2026.html",note:"Prix affiché tronqué (« 2 ») : à demander.",chk:true},
 {t:"Petite villa avec jardin, Warang (Mbour)",q:"Warang",p:230000,st:"eco",rooms:"1 ch · 75 m² sur terrain de 435 m²",furn:"Non précisé",av:"bad",avt:"Annonce de 2023",feat:"Grande terrasse, jardin, douche extérieure, chambre de gardien, bail 4 à 12 mois",url:"https://www.expat.com/en/forum/africa/senegal/1029529-rent-villa-in-warang-mbour.html",note:"Environ 350 €/mois cité dans la discussion. Ancienne : à vérifier."}
];
real.forEach((r,i)=>{const ll=Q[r.q].ll, o=r.off||[0,0]; L.push({id:"r"+i,kind:"real",zone:Q[r.q].r,quartier:r.q,lat:ll[0]+o[0],lon:ll[1]+o[1],title:r.t,price:r.p,lo:r.p,hi:r.p,st:r.st,rooms:r.rooms,furn:r.furn,av:r.av,avt:r.avt,feat:r.feat,url:r.url,srcName:"Expat.com (particulier)",note:r.note||"",chk:!!r.chk,daily:r.daily});});

// ---- Repères de marché Dakar : m² × surface type ----
const STD = {eco:{a:0,b:.35,s:60,lab:"F2 ~60 m²"},moy:{a:.35,b:.65,s:90,lab:"F3 ~90 m²"},haut:{a:.65,b:1,s:150,lab:"F4/villa ~150 m²"}};
const tight = ["Almadies","Ngor","Mermoz","Fann Résidence","Plateau","Point E"];
const skip = {"Médina":["haut"],"Fann":["haut"],"Almadies":["eco"],"Ngor":["eco"],"Fann Résidence":["eco"],"Plateau":["eco"]};
const round = v=>Math.round(v/5000)*5000;
Object.entries(Q).forEach(([q,z])=>{ if(!z.m2) return;
  Object.entries(STD).forEach(([k,s],j)=>{ if((skip[q]||[]).includes(k)) return;
    const [mn,mx]=z.m2, lo=round((mn+(mx-mn)*s.a)*s.s), hi=round((mn+(mx-mn)*s.b)*s.s);
    const isT=tight.includes(q);
    L.push({id:"m"+q+k,kind:"ref",zone:"Dakar",quartier:q,lat:z.ll[0]+(j-1)*0.0035,lon:z.ll[1]+(j-1)*0.0035,title:`${s.lab}, ${q}`,price:Math.round((lo+hi)/2),lo,hi,st:k,rooms:s.lab,furn:"Vide (meublé : +30 à 50 %)",av:isT?"warn":"good",avt:isT?"Marché tendu (vacance 3 à 7 %)":"Offre courante",feat:`Loyer publié : ${mn.toLocaleString("fr-FR")} à ${mx.toLocaleString("fr-FR")} F/m²/mois`,url:SRC.ausen.url,srcName:"Au-Sénégal, loyers 2026",note:isT?"Vacance faible citée par Expat.com pour Almadies et Mermoz.":""});
  });
});
// ---- Repères de marché autres villes (fourchettes publiées) ----
const refs = [
 {q:"Diamniadio",st:"moy",lo:250000,hi:600000,lab:"Appartement",src:"exsn",av:"good",avt:"Pôle urbain en croissance"},
 {q:"Thiès",st:"eco",lo:75000,hi:130000,lab:"Maison ou appartement",src:"exth",av:"good",avt:"Offre courante",note:"Chiffre de 2020 ; 3 chambres vers 110 000 F à l'époque."},
 {q:"Thiès",st:"moy",lo:150000,hi:300000,lab:"Studio ou petit appartement récent",src:"exsn",av:"good",avt:"Offre courante"},
 {q:"Mbour",st:"moy",lo:150000,hi:300000,lab:"Studio ou petit appartement",src:"exsn",av:"good",avt:"Offre courante"},
 {q:"Saly",st:"moy",lo:200000,hi:600000,lab:"Appartement",src:"exsn",av:"good",avt:"Offre abondante hors saison"},
 {q:"Saly",st:"haut",lo:600000,hi:1200000,lab:"Villa",src:"exsn",av:"good",avt:"Offre abondante hors saison"},
 {q:"Somone",st:"moy",lo:200000,hi:600000,lab:"Appartement",src:"exsn",av:"good",avt:"Offre courante"},
 {q:"Somone",st:"haut",lo:600000,hi:1200000,lab:"Villa",src:"exsn",av:"good",avt:"Offre courante"},
 {q:"Saint-Louis Île",st:"moy",lo:100000,hi:250000,lab:"Appartement",src:"exsn",av:"warn",avt:"Se trouve surtout sur place",note:"Les bailleurs annoncent souvent en euros."},
 {q:"Sor",st:"eco",lo:100000,hi:175000,lab:"Maison ou appartement",src:"exsn",av:"warn",avt:"Se trouve surtout sur place"},
 {q:"Langue de Barbarie",st:"moy",lo:150000,hi:250000,lab:"Maison près de l'océan",src:"exsn",av:"warn",avt:"Se trouve surtout sur place",note:"Villas de type résidence vers l'Hydrobase."}
];
refs.forEach((r,i)=>{const z=Q[r.q]; const o=(i%3-1)*0.004; L.push({id:"x"+i,kind:"ref",zone:z.r,quartier:r.q,lat:z.ll[0]+o,lon:z.ll[1]-o,title:`${r.lab}, ${r.q}`,price:Math.round((r.lo+r.hi)/2),lo:r.lo,hi:r.hi,st:r.st,rooms:r.lab,furn:"Selon offre",av:r.av,avt:r.avt,feat:"Fourchette publiée",url:SRC[r.src].url,srcName:SRC[r.src].name,note:r.note||""});});

// ---- Lieux pour la CIBLE ----
const PLACES = [
 ["Plateau, Dakar (ministères)",14.668,-17.436],["UCAD, Dakar",14.692,-17.462],["Sphère ministérielle, Diamniadio",14.720,-17.181],["Aéroport AIBD",14.670,-17.073],
 ["Port autonome de Dakar",14.682,-17.428],["Corniche Ouest / Fann",14.693,-17.474],["Almadies (zone ambassades)",14.742,-17.520],["Sea Plaza",14.689,-17.476],
 ["Point E",14.700,-17.458],["Mermoz",14.709,-17.475],["Ouakam",14.722,-17.490],["Yoff",14.757,-17.472],["Ngor",14.749,-17.513],["Sacré-Cœur",14.721,-17.466],
 ["Liberté 6",14.725,-17.457],["Parcelles Assainies",14.763,-17.438],["Pikine",14.755,-17.392],["Guédiawaye",14.775,-17.393],["Rufisque",14.716,-17.273],["Lac Rose",14.840,-17.235],
 ["Thiès centre",14.791,-16.926],["Gare de Thiès",14.796,-16.930],["Université Iba Der Thiam, Thiès",14.798,-16.950],["Somone",14.487,-17.086],["Saly Portudal",14.447,-17.012],
 ["Mbour centre",14.418,-16.965],["Warang",14.385,-16.946],["Popenguine",14.553,-17.112],["Ngaparou",14.462,-17.060],["Nianing",14.343,-16.925],["Toubab Dialaw",14.604,-17.143],
 ["Saint-Louis, île",16.025,-16.505],["Université Gaston Berger (Sanar)",15.960,-16.440],["Hydrobase, Saint-Louis",15.990,-16.505],["Sor, Saint-Louis",16.018,-16.488]
];

// ---- état ----
const S = {cible:{name:"Plateau, Dakar (ministères)",lat:14.668,lon:-17.436},zones:new Set(),st:new Set(),budget:1500000,dist:300,avail:"all",kind:"all",sort:"fit",favOnly:false,furn:false,open:null,hl:null,placing:false};
let FAV = new Set(); try{FAV=new Set(JSON.parse(localStorage.getItem("kf-fav")||"[]"))}catch(e){}
const saveFav=()=>{try{localStorage.setItem("kf-fav",JSON.stringify([...FAV]))}catch(e){}};

const $=s=>document.querySelector(s);
const fmt=v=>v==null?"—":v.toLocaleString("fr-FR").replace(/ /g," ");
const km=(a,b,c,d)=>{const R=6371,t=Math.PI/180,x=(c-a)*t,y=(d-b)*t,h=Math.sin(x/2)**2+Math.cos(a*t)*Math.cos(c*t)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h));};
const minutes=d=>{ const road=d*1.3; return Math.round(d<15? road/16*60 : (15*1.3/16*60)+(road-19.5)/55*60); };
const STL={eco:"Économique",moy:"Moyen standing",haut:"Haut de gamme"};
const STC={eco:"var(--eco)",moy:"var(--moy)",haut:"var(--haut)"};
const ZONES=["Dakar","Thiès","Petite Côte","Saint-Louis"];

function scoreOf(x){
  const d=x.d, prox=Math.max(0,1-Math.log1p(d)/Math.log1p(120));
  const p=x.price; const bud = p==null?.55 : (p<=S.budget? 1-.35*(p/S.budget) : Math.max(0,1-(p-S.budget)/S.budget*2));
  const st = S.st.size? (S.st.has(x.st)?1:.3) : .8;
  const av = {good:1,warn:.65,bad:.3}[x.av];
  const kind = x.kind==="real"?1:.8;
  return Math.round(100*(.45*prox+.25*bud+.12*st+.10*av+.08*kind));
}
function why(x){
  const parts=[]; const t=minutes(x.d);
  parts.push(x.d<1?"à deux pas de la CIBLE":`à ${x.d.toFixed(1).replace(".",",")} km de la CIBLE (≈ ${t} min en voiture)`);
  if(x.price!=null) parts.push(x.price<=S.budget?"dans le budget":"au-dessus du budget");
  else parts.push("prix à demander");
  if(x.kind==="ref") parts.push("repère de prix : cherchez une annonce réelle dans ce quartier");
  return parts.join(", ")+".";
}
function filtered(){
  const c=S.cible;
  let r=L.map(x=>({...x,d:km(c.lat,c.lon,x.lat,x.lon)}));
  r=r.filter(x=>(!S.zones.size||S.zones.has(x.zone))&&(!S.st.size||S.st.has(x.st))&&(x.lo==null||x.lo<=S.budget)&&x.d<=S.dist
    &&(S.kind==="all"||x.kind===S.kind)&&(S.avail==="all"||(S.avail==="now"?x.av==="good":x.av!=="bad"))&&(!S.favOnly||FAV.has(x.id))&&(!S.furn||/^Meublé/.test(x.furn)));
  r.forEach(x=>x.score=scoreOf(x));
  const so={fit:(a,b)=>b.score-a.score,dist:(a,b)=>a.d-b.d,price:(a,b)=>(a.price??9e9)-(b.price??9e9),priceDesc:(a,b)=>(b.price??-1)-(a.price??-1)}[S.sort];
  return r.sort(so);
}


// ---- liens Google Maps ----
const gmPoint=(lat,lon)=>`https://www.google.com/maps/search/?api=1&query=${lat.toFixed(5)},${lon.toFixed(5)}`;
const gmRoute=(a,b)=>`https://www.google.com/maps/dir/?api=1&origin=${a.lat.toFixed(5)},${a.lon.toFixed(5)}&destination=${b.lat.toFixed(5)},${b.lon.toFixed(5)}&travelmode=driving`;
let PHOTOS={};const okId=s=>typeof s==="string"&&/^[0-9a-f]{32}$/.test(s);
const docId=id=>encodeURIComponent(id).replace(/[^A-Za-z0-9]/g,"_");
const ADMIN={on:false,can:false,db:null,assets:null};
// ---- visuels générés (pas de photos : les annonces n'en fournissent pas de réutilisables) ----
const COASTAL=new Set(["Almadies","Ngor","Mamelles","Ouakam","Fann Résidence","Yoff","Somone","Saly","Mbour","Warang","Yenne / Toubab Dialaw","Langue de Barbarie","Saint-Louis Île"]);
const hash=s=>{let h=0;for(const c of s)h=Math.imul(Math.imul(h,31)+c.charCodeAt(0),1);return Math.abs(h);};
const PAL={eco:["#CFE3D4","#8FBF9C","#3C8D5A"],moy:["#D3E2F2","#93B6DD","#2D6FB0"],haut:["#E5D8F0","#BFA0DA","#8A4FB8"]};
function thumb(x){
  const h=hash(x.id),[sky,mid,deep]=PAL[x.st],sea=COASTAL.has(x.quartier),villa=/villa|maison/i.test(x.title+x.rooms)||x.st==="haut"&&x.kind==="ref";
  const sunX=40+h%220;let b="";
  b+=`<rect width="320" height="200" fill="${sky}"/><circle cx="${sunX}" cy="${46+h%24}" r="20" fill="#F4C35A" opacity=".9"/>`;
  if(sea)b+=`<rect y="128" width="320" height="72" fill="#6FB3C4"/><path d="M0 140q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#A9D6E0" stroke-width="3" fill="none"/>`;
  b+=`<rect y="${sea?150:136}" width="320" height="70" fill="#E9DCC0"/>`;
  if(villa){const vx=70+h%40;
    b+=`<rect x="${vx}" y="88" width="150" height="72" rx="3" fill="#FBF7EF"/><rect x="${vx-8}" y="80" width="166" height="10" rx="2" fill="${deep}"/>`;
    b+=`<rect x="${vx+14}" y="104" width="30" height="24" rx="2" fill="${mid}"/><rect x="${vx+58}" y="104" width="30" height="24" rx="2" fill="${mid}"/><rect x="${vx+104}" y="112" width="26" height="48" rx="2" fill="${deep}"/>`;
    if(x.st==="haut")b+=`<rect x="${vx-30}" y="160" width="120" height="14" rx="7" fill="#5BC0D6"/>`;
    b+=`<path d="M${vx+170} 160 q4-40 2-62" stroke="#7A5A3A" stroke-width="5" fill="none"/><g fill="#3F8F5A"><ellipse cx="${vx+172}" cy="96" rx="24" ry="7" transform="rotate(-20 ${vx+172} 96)"/><ellipse cx="${vx+172}" cy="96" rx="24" ry="7" transform="rotate(25 ${vx+172} 96)"/><ellipse cx="${vx+172}" cy="96" rx="20" ry="6" transform="rotate(80 ${vx+172} 96)"/></g>`;
  }else{const n=x.st==="eco"?3:4+h%3,bx=60+h%60,w=x.st==="eco"?170:110;
    if(x.st==="eco"){for(let i=0;i<3;i++){const X=bx+i*58;b+=`<rect x="${X}" y="${104-i%2*10}" width="54" height="${56+i%2*10}" fill="${i%2?"#F6EBD3":"#FBF7EF"}"/><rect x="${X+18}" y="130" width="16" height="30" fill="${deep}"/><rect x="${X+6}" y="${112-i%2*10}" width="12" height="12" fill="${mid}"/>`;}}
    else{const H=n*22+8;b+=`<rect x="${bx}" y="${160-H}" width="${w}" height="${H}" rx="3" fill="#FBF7EF"/><rect x="${bx}" y="${160-H}" width="${w}" height="6" fill="${deep}"/>`;
      for(let r=0;r<n;r++)for(let c=0;c<4;c++)b+=`<rect x="${bx+10+c*25}" y="${160-H+14+r*22}" width="16" height="12" rx="1.5" fill="${(r+c+h)%5?mid:deep}"/>`;
      b+=`<rect x="${bx+w+20}" y="${160-H*0.6}" width="60" height="${H*0.6}" rx="3" fill="#F1E6CF"/>`;}
  }
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`;
}

function media(x){const ph=(PHOTOS[x.id]||[]);return thumb(x)+(ph.length?`<img src="/_blob/${ph[0]}" alt="Photo : ${x.title}" loading="lazy">${ph.length>1?`<span class="pcount">${ph.length} photos</span>`:""}`:"");}
// ---- filtres ----
const heartSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
$("#fCity").onchange=e=>{S.zones=new Set(e.target.value?[e.target.value]:[]);render();};
$("#fStd").onchange=e=>{S.st=new Set(e.target.value?[e.target.value]:[]);render();};
const bindRange=(id,key,lab,pill,pl)=>{const el=$(id),out=$(id+"Val");const f=()=>{S[key]=+el.value;out.textContent=lab(+el.value);$(pill).textContent=pl(+el.value);$(pill).classList.toggle("on",+el.value!==+el.defaultValue);render();};el.oninput=f;out.textContent=lab(+el.value);$(pill).textContent=pl(+el.value);};
bindRange("#fBudget","budget",v=>fmt(v)+" F / mois","#budgetPill",v=>"Budget ≤ "+(v>=1e6?(v/1e6).toLocaleString("fr-FR",{maximumFractionDigits:2})+" M":Math.round(v/1000)+" k")+" F");
bindRange("#fDist","dist",v=>v>=300?"Sans limite":"≤ "+v+" km","#distPill",v=>v>=300?"Distance : toutes":"≤ "+v+" km de la CIBLE");
["fAvail:avail","fKind:kind","fSort:sort"].forEach(p=>{const [id,k]=p.split(":");$("#"+id).onchange=e=>{S[k]=e.target.value;e.target.classList.toggle("on",e.target.selectedIndex>0);render();};});
const tog=(id,k)=>$(id).onclick=e=>{S[k]=!S[k];e.currentTarget.setAttribute("aria-pressed",S[k]);render();};
tog("#favOnly","favOnly");tog("#fFurn","furn");
document.querySelectorAll("details.pop").forEach(d=>d.addEventListener("toggle",()=>{if(!d.open)return;document.querySelectorAll("details.pop[open]").forEach(o=>{if(o!==d)o.open=false;});const r=d.querySelector("summary").getBoundingClientRect(),pb=d.querySelector(".popbody");pb.style.top=(r.bottom+8)+"px";pb.style.left=Math.max(16,Math.min(r.left,innerWidth-pb.offsetWidth-16))+"px";}));
addEventListener("scroll",()=>document.querySelectorAll("details.pop[open]").forEach(d=>d.open=false),{passive:true});
document.addEventListener("click",e=>{document.querySelectorAll("details.pop[open]").forEach(d=>{if(!d.contains(e.target))d.open=false;});});

// ---- grille ----
const priceHTML=x=>x.kind==="ref"?`${fmt(x.lo)} – ${fmt(x.hi)} <small>F/mois</small>`:(x.price==null?`Sur demande`:`${fmt(x.price)} <small>F/mois</small>`);
const ringSvg=s=>{const c=2*Math.PI*10;return `<svg class="ring" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="10" fill="none" stroke="var(--surface-2)" stroke-width="4"/><circle cx="13" cy="13" r="10" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="${c*s/100} ${c}" transform="rotate(-90 13 13)" stroke-linecap="round"/></svg>`;};
let LAST=[];
function render(){
  const r=filtered();LAST=r;const list=$("#list");
  $("#countTitle").textContent=`${r.length} logement${r.length>1?"s":""}${S.zones.size?" · "+[...S.zones][0]:""}`;
  $("#countSub").textContent=`Classés pour la CIBLE : ${S.cible.name}`;
  if(!r.length)list.innerHTML=`<div class="empty">Aucun logement ne correspond. Élargissez le budget, la distance ou la ville.</div>`;
  else list.innerHTML=r.map((x,i)=>`<article class="card ${S.hl===x.id?"hl":""}" data-id="${x.id}" tabindex="0" aria-label="${x.title}">
    <div class="thumb">${media(x)}<span class="badge ${x.kind==="real"?"real":""}">${x.kind==="real"?"Annonce réelle":"Repère de prix"}</span>
      ${i<3&&S.sort==="fit"?`<span class="rankb">N° ${i+1} pour la CIBLE</span>`:""}
      <button class="heart" type="button" data-fav="${x.id}" aria-pressed="${FAV.has(x.id)}" aria-label="Ajouter à ma sélection">${heartSvg}</button></div>
    <div class="cbody">
      <div class="cloc"><span>${x.quartier} · ${x.zone}</span><span class="num">${x.d.toFixed(1).replace(".",",")} km</span></div>
      <h3>${x.title}</h3>
      <div class="cmeta">${x.rooms} · ≈ ${minutes(x.d)} min de la CIBLE</div>
      <div class="tags"><span class="tag st-${x.st}">${STL[x.st]}</span><span class="tag av-${x.av}">${x.avt}</span>${/^Meublé/.test(x.furn)?`<span class="tag">Meublé</span>`:""}</div>
      <div class="cfoot"><div class="cprice">${priceHTML(x)}${x.daily?`<div class="cmeta">${fmt(x.daily)} F la nuit</div>`:""}</div><div class="fit">${ringSvg(x.score)}<b>${x.score}</b></div></div>
    </div></article>`).join("");
  list.querySelectorAll(".card").forEach(c=>{
    c.onclick=e=>{if(e.target.closest(".heart"))return;openDrawer(c.dataset.id);};
    c.onkeydown=e=>{if(e.key==="Enter")openDrawer(c.dataset.id);};
    c.onmouseenter=()=>hlPin(c.dataset.id,true);c.onmouseleave=()=>hlPin(c.dataset.id,false);
  });
  list.querySelectorAll(".heart").forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.fav;FAV.has(id)?FAV.delete(id):FAV.add(id);saveFav();b.setAttribute("aria-pressed",FAV.has(id));if(S.favOnly)render();});
  drawPins(r);reco(r);
}
function reco(r){
  const best=[...r].sort((a,b)=>b.score-a.score).slice(0,3);
  $("#reco").innerHTML=best.length?best.map(x=>`<li><button type="button" data-id="${x.id}">${x.title}</button> : ${why(x)}</li>`).join(""):"<li>Aucune proposition avec ces filtres.</li>";
  $("#reco").querySelectorAll("button").forEach(b=>b.onclick=()=>openDrawer(b.dataset.id));
}
// ---- fiche détaillée ----
function openDrawer(id){
  const x=LAST.find(v=>v.id===id)||filtered().find(v=>v.id===id);if(!x)return;S.hl=id;
  const dr=$("#drawer");
  const portals=PORTALS.slice(0,3).map(p=>`<a href="${p[1]}" target="_blank" rel="noopener">${p[0]} ↗</a>`).join("");
  dr.innerHTML=`<button class="dclose" type="button" id="dclose" aria-label="Fermer">×</button>
   <div class="thumb" id="dmain">${media(x)}<span class="badge ${x.kind==="real"?"real":""}">${x.kind==="real"?"Annonce réelle":"Repère de prix"}</span></div>
   ${(PHOTOS[x.id]||[]).length>1?`<div class="gallery">${PHOTOS[x.id].map((p,i)=>`<button type="button" data-p="${p}" aria-current="${i===0}" aria-label="Photo ${i+1}"><img src="/_blob/${p}" alt=""></button>`).join("")}</div>`:""}
   <div class="dbody">
    <div class="cloc"><span>${x.quartier} · ${x.zone}</span><span>Collecté le ${COLLECT}</span></div>
    <h2 id="dTitle">${x.title}</h2>
    <div class="dprice">${priceHTML(x)}</div>
    ${x.daily?`<div class="cmeta">Tarif affiché : ${fmt(x.daily)} F la nuit. Le montant mensuel ci-dessus correspond à 30 nuits ; un bail au mois se négocie souvent plus bas.</div>`:""}
    ${x.kind==="ref"?`<div class="cmeta">Estimation de marché, pas une annonce : utilisez-la pour juger un prix ou choisir un quartier.</div>`:""}
    <div class="forcible"><b>POUR LA CIBLE</b>${why(x)} Note d'adéquation : <span class="num">${x.score}/100</span>.</div>
    <div class="facts">
      <div class="fact"><span>Standing</span><b>${STL[x.st]}</b></div>
      <div class="fact"><span>Disponibilité</span><b>${x.avt}</b></div>
      <div class="fact"><span>Configuration</span><b>${x.rooms}</b></div>
      <div class="fact"><span>Ameublement</span><b>${x.furn}</b></div>
    </div>
    <div>${x.feat}.</div>
    ${x.note?`<div class="warnbox">À vérifier : ${x.note}</div>`:""}
    <div class="cta"><a class="gm" href="${gmPoint(x.lat,x.lon)}" target="_blank" rel="noopener">Voir sur Google Maps ↗</a><a class="gm" href="${gmRoute(S.cible,x)}" target="_blank" rel="noopener">Itinéraire depuis la CIBLE ↗</a></div>
    <div class="cta">${x.kind==="real"?`<a class="primary" href="${x.url}" target="_blank" rel="noopener">Voir l'annonce d'origine ↗</a>`:`<a class="primary" href="${x.url}" target="_blank" rel="noopener">Voir la source du prix ↗</a>`}</div>
    ${x.kind==="ref"?`<div><div class="cmeta" style="margin-bottom:6px">Chercher des annonces actives à ${x.quartier} :</div><div class="cta">${portals}</div></div>`:""}
    <div class="dsrc">Source : ${x.srcName}. Prix et disponibilité à confirmer auprès de l'annonceur. Position approximative (centre du quartier).</div>
    ${ADMIN.on?adminPanel(x):""}
   </div>`;
  dr.hidden=false;$("#backdrop").hidden=false;dr.scrollTop=0;$("#dclose").focus();
  $("#dclose").onclick=closeDrawer;hlCard(id,true);
  dr.querySelectorAll(".gallery button").forEach(b=>b.onclick=()=>{const img=$("#dmain img");if(img)img.src="/_blob/"+b.dataset.p;dr.querySelectorAll(".gallery button").forEach(o=>o.setAttribute("aria-current",o===b));});
  if(ADMIN.on)bindAdmin(x);
}
function closeDrawer(){$("#drawer").hidden=true;$("#backdrop").hidden=true;const c=document.querySelector(`.card[data-id="${S.hl}"]`);c&&c.focus({preventScroll:true});}
$("#backdrop").onclick=closeDrawer;document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#drawer").hidden)closeDrawer();});
const PORTALS=[
 ["Expat-Dakar","https://www.expat-dakar.com","Petites annonces généralistes, la plus grosse offre à Dakar"],
 ["CoinAfrique Sénégal","https://sn.coinafrique.com","Annonces de particuliers et d'agences, tout le pays"],
 ["Keur-Immo","https://www.keur-immo.com","Portail immobilier spécialisé"],
 ["Loger-Dakar","https://www.loger-dakar.com","Locations à Dakar, cité par Expat.com"],
 ["Expat.com Sénégal","https://www.expat.com/en/housing/africa/senegal/","Annonces de particuliers, souvent meublées"],
 ["Ndar Info (Saint-Louis)","https://www.ndarinfo.com","Annonces locales à Saint-Louis"]
];

$("#srcgrid").innerHTML=PORTALS.map(p=>`<div class="src"><a href="${p[1]}" target="_blank" rel="noopener">${p[0]} ↗</a><span>${p[2]}</span></div>`).join("")+
  Object.values(SRC).map(s=>`<div class="src"><a href="${s.url}" target="_blank" rel="noopener">${s.name} ↗</a><span>Source des repères de prix</span></div>`).join("");

// ---- carte SVG schématique ----
const NS="http://www.w3.org/2000/svg", svg=$("#map");
const LAT0=15.2, KX=Math.cos(LAT0*Math.PI/180)*111, KY=111; // km
const P=(lat,lon)=>[(lon+17.6)*KX,(16.2-lat)*KY];
const COAST=[[16.30,-16.48],[16.07,-16.50],[16.0,-16.515],[15.8,-16.56],[15.5,-16.74],[15.2,-16.95],[14.95,-17.14],[14.86,-17.24],[14.80,-17.33],[14.775,-17.39],[14.775,-17.44],[14.765,-17.47],[14.755,-17.50],[14.75,-17.52],[14.735,-17.535],[14.72,-17.525],[14.712,-17.50],[14.70,-17.482],[14.688,-17.476],[14.672,-17.452],[14.66,-17.433],[14.668,-17.42],[14.69,-17.405],[14.70,-17.37],[14.715,-17.32],[14.712,-17.27],[14.695,-17.22],[14.665,-17.20],[14.635,-17.18],[14.605,-17.15],[14.575,-17.125],[14.54,-17.11],[14.49,-17.09],[14.46,-17.04],[14.43,-16.99],[14.40,-16.96],[14.34,-16.925],[14.20,-16.86],[13.9,-16.78]];
const VIEWS={"Tout":[16.25,13.95,-17.65,-16.25],"Dakar":[14.80,14.64,-17.56,-17.38],"Dakar → Diamniadio":[14.82,14.58,-17.56,-17.10],"Petite Côte":[14.66,14.34,-17.22,-16.88],"Thiès":[14.86,14.72,-17.02,-16.84],"Saint-Louis":[16.07,15.93,-16.56,-16.40]};
let VB=[0,0,100,100];
let CURVIEW="Dakar";
function setView(name){CURVIEW=name;window.LM&&window.LM.fit(name);const [n,s,w,e]=VIEWS[name];const a=P(n,w),b=P(s,e);fitBox(a[0],a[1],b[0]-a[0],b[1]-a[1]);document.querySelectorAll("#views button").forEach(c=>c.setAttribute("aria-pressed",c.textContent===name));}
function fitBox(x,y,w,h){const sz=Math.max(w,h);VB=[x+(w-sz)/2,y+(h-sz)/2,sz,sz];applyVB();}
function applyVB(){svg.setAttribute("viewBox",VB.join(" "));const k=VB[2]/100;svg.style.setProperty("--k",k);drawScale();
  svg.querySelectorAll("[data-r]").forEach(c=>c.setAttribute("r",c.dataset.r*k));
  svg.querySelectorAll("[data-sw]").forEach(c=>c.setAttribute("stroke-width",c.dataset.sw*k));
  svg.querySelectorAll("text[data-fs]").forEach(t=>{t.setAttribute("font-size",t.dataset.fs*k);if(t.dataset.dx)t.setAttribute("x",+t.dataset.x+ +t.dataset.dx*k);if(t.dataset.dy)t.setAttribute("y",+t.dataset.y+ +t.dataset.dy*k);});
  const rect=svg.querySelector("#cibleSq"); if(rect){const s=4.2*k;const [x,y]=P(S.cible.lat,S.cible.lon);rect.setAttribute("x",x-s/2);rect.setAttribute("y",y-s/2);rect.setAttribute("width",s);rect.setAttribute("height",s);rect.setAttribute("transform",`rotate(45 ${x} ${y})`);}
  labelsVisibility();
}
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);(parent||svg).appendChild(e);return e;}
const gBase=el("g",{}),gRings=el("g",{}),gLab=el("g",{}),gPins=el("g",{}),gC=el("g",{}),gScale=el("g",{});
(function base(){
  // terre = polygone côtier fermé vers l'est
  const pts=COAST.map(c=>P(...c));const far=P(13.5,-15.5),farN=P(16.8,-15.5),nw=P(16.8,-16.48);
  const d="M"+[nw,...pts,P(13.5,-16.78),far,farN].map(p=>p.join(",")).join("L")+"Z";
  el("path",{d,fill:"var(--land)",stroke:"var(--coast)","data-sw":".6","stroke-linejoin":"round"},gBase);
  // fleuve Sénégal schématique
  el("path",{d:"M"+[P(16.35,-16.2),P(16.1,-16.46),P(16.03,-16.50),P(15.88,-16.52)].map(p=>p.join(",")).join("L"),fill:"none",stroke:"var(--ocean)","data-sw":"1.2"},gBase);
  const towns=[["Dakar",14.70,-17.45,1],["Thiès",14.79,-16.93,1],["Saint-Louis",16.02,-16.50,1],["Mbour",14.42,-16.97,1],["Saly",14.447,-17.012,2],["Somone",14.487,-17.086,2],["Diamniadio",14.718,-17.183,2],["Rufisque",14.716,-17.273,2]];
  Object.entries(Q).forEach(([q,z])=>{const [x,y]=P(...z.ll);const t=el("text",{x,y,"data-x":x,"data-y":y,"data-dy":"-2.2","data-fs":"2.1","text-anchor":"middle",fill:"var(--muted)","font-family":"Manrope, sans-serif","class":"qlab"},gLab);t.textContent=q;});
  towns.forEach(([n,la,lo,lv])=>{const [x,y]=P(la,lo);const t=el("text",{x,y,"data-x":x,"data-y":y,"data-dx":"0","data-dy":"5","data-fs":lv===1?"3.6":"2.6","text-anchor":"middle",fill:"var(--fg)","font-weight":"800","font-family":"Bricolage Grotesque, sans-serif","class":"town lv"+lv,opacity:".55"},gLab);t.textContent=n;});
  const [ox,oy]=P(15.2,-17.45);const o=el("text",{x:ox,y:oy,"data-x":ox,"data-y":oy,"data-fs":"3.4",fill:"var(--coast)","font-style":"italic","text-anchor":"middle","font-family":"Manrope, sans-serif"},gBase);o.textContent="Océan Atlantique";
})();
function labelsVisibility(){const k=VB[2];gLab.querySelectorAll(".qlab").forEach(t=>t.style.display=k<40?"":"none");gLab.querySelectorAll(".lv2").forEach(t=>t.style.display=k<120?"":"none");gLab.querySelectorAll(".lv1").forEach(t=>t.style.display=k<25?"none":"");}
function drawScale(){gScale.innerHTML="";const k=VB[2]/100;const opts=[1,2,5,10,20,50,100];const L0=opts.find(v=>v>=VB[2]*.18)||100;const x=VB[0]+4*k,y=VB[1]+VB[3]-5*k;
  el("line",{x1:x,y1:y,x2:x+L0,y2:y,stroke:"var(--fg)","stroke-width":.7*k},gScale);const t=el("text",{x:x,y:y-1.5*k,"font-size":2.6*k,fill:"var(--fg)","font-family":"JetBrains Mono, monospace"},gScale);t.textContent=L0+" km";}
function drawPins(r){
  gPins.innerHTML="";
  r.slice().reverse().forEach(x=>{const [cx,cy]=P(x.lat,x.lon);
    const real=x.kind==="real";
    const c=el("circle",{cx,cy,"data-r":real?1.7:1.5,fill:real?STC[x.st]:"var(--surface)",stroke:STC[x.st],"data-sw":real?.5:.7,"data-id":x.id,style:"cursor:pointer"},gPins);
    c.onmouseenter=ev=>{showTip(ev,x);hlCard(x.id,true)};c.onmouseleave=()=>{$("#tip").hidden=true;hlCard(x.id,false)};
    c.onclick=ev=>{ev.stopPropagation();openDrawer(x.id);};
  });
  drawCible(); applyVB(); window.LM&&window.LM.draw(r);
}
function drawCible(){
  gRings.innerHTML="";gC.innerHTML="";const [x,y]=P(S.cible.lat,S.cible.lon);
  [2,5,10,25,50].forEach(rk=>{el("circle",{cx:x,cy:y,r:rk,fill:"none",stroke:"var(--sun)","data-sw":".35","stroke-dasharray":"1 1",opacity:.8},gRings);
    const t=el("text",{x,y:y-rk,"data-x":x,"data-y":y-rk,"data-dy":"-.6","data-fs":"1.9","text-anchor":"middle",fill:"var(--sun)","font-family":"JetBrains Mono, monospace"},gRings);t.textContent=rk+" km";});
  if(S.dist<300) el("circle",{cx:x,cy:y,r:S.dist,fill:"var(--sun)","fill-opacity":".08",stroke:"var(--sun)","data-sw":".5"},gRings);
  el("rect",{id:"cibleSq",fill:"var(--sun)",stroke:"var(--fg)","data-sw":".5"},gC);
  const t=el("text",{x,y,"data-x":x,"data-y":y,"data-dy":"-3.6","data-fs":"2.8","text-anchor":"middle",fill:"var(--fg)","font-weight":"800","font-family":"Bricolage Grotesque, sans-serif",stroke:"var(--bg)","stroke-width":".25","paint-order":"stroke"},gC);t.textContent="CIBLE";
}
function hlPin(id,on){const c=gPins.querySelector(`[data-id="${id}"]`);if(c)c.setAttribute("r",(on?3:+c.dataset.r)*VB[2]/100);}
function hlCard(id,on){const c=document.querySelector(`.card[data-id="${id}"]`);c&&c.classList.toggle("hl",on||S.hl===id);}
function showTip(ev,x){const tip=$("#tip"),box=$("#mapbox").getBoundingClientRect();tip.innerHTML=`<b>${x.title}</b><br>${x.kind==="ref"?fmt(x.lo)+" – "+fmt(x.hi):(x.price==null?"Prix sur demande":fmt(x.price))} F · ${x.d.toFixed(1).replace(".",",")} km`;tip.hidden=false;
  let l=ev.clientX-box.left+12,t=ev.clientY-box.top+12;if(l>box.width-230)l-=240;tip.style.left=l+"px";tip.style.top=t+"px";}

// pan / zoom
const toSvg=(cx,cy)=>{const b=svg.getBoundingClientRect();return [VB[0]+(cx-b.left)/b.width*VB[2],VB[1]+(cy-b.top)/b.height*VB[3]];};
function zoom(f,cx,cy){const b=svg.getBoundingClientRect();const [px,py]=cx==null?[VB[0]+VB[2]/2,VB[1]+VB[3]/2]:toSvg(cx,cy);const w=Math.min(400,Math.max(3,VB[2]*f));VB=[px-(px-VB[0])*w/VB[2],py-(py-VB[1])*w/VB[3],w,w];applyVB();}
svg.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY>0?1.2:1/1.2,e.clientX,e.clientY);},{passive:false});
$("#zin").onclick=()=>zoom(1/1.5);$("#zout").onclick=()=>zoom(1.5);
let drag=null,moved=false;
svg.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,vb:[...VB]};moved=false;svg.setPointerCapture(e.pointerId);});
svg.addEventListener("pointermove",e=>{if(!drag)return;const b=svg.getBoundingClientRect();const dx=(e.clientX-drag.x)/b.width*VB[2],dy=(e.clientY-drag.y)/b.height*VB[3];if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4){moved=true;svg.classList.add("drag");}VB=[drag.vb[0]-dx,drag.vb[1]-dy,VB[2],VB[3]];applyVB();});
svg.addEventListener("pointerup",e=>{svg.classList.remove("drag");const wasDrag=moved;drag=null;
  if(!wasDrag&&S.placing){const [x,y]=toSvg(e.clientX,e.clientY);const lon=x/KX-17.6,lat=16.2-y/KY;
    const near=PLACES.map(p=>[p,km(lat,lon,p[1],p[2])]).sort((a,b)=>a[1]-b[1])[0];
    setCible({name:near[1]<1.5?`près de ${near[0][0]}`:`point ${lat.toFixed(4)}, ${lon.toFixed(4)}`,lat,lon},false);S.placing=false;svg.classList.remove("placing");$("#placeBtn").setAttribute("aria-pressed","false");$("#placeBtn").textContent="Placer la CIBLE sur la carte";}});
$("#views").innerHTML=Object.keys(VIEWS).map(v=>`<button type="button">${v}</button>`).join("");
$("#views").querySelectorAll("button").forEach(b=>b.onclick=()=>setView(b.textContent));

// CIBLE
function regionOf(lat,lon){let best=null,bd=1e9;Object.values(Q).forEach(z=>{const d=km(lat,lon,...z.ll);if(d<bd){bd=d;best=z.r}});return best;}
function setCible(c,recenter=true){S.cible=c;$("#cibleInput").value=c.name;
  const reg=regionOf(c.lat,c.lon);$("#cibleStatus").textContent=`CIBLE : ${c.name} · ${c.lat.toFixed(4)}, ${c.lon.toFixed(4)}`;$("#cibleGm").href=gmPoint(c.lat,c.lon);
  render(); if(recenter){const v={"Dakar":"Dakar","Thiès":"Thiès","Petite Côte":"Petite Côte","Saint-Louis":"Saint-Louis"}[reg];if(c.lon>-17.3&&c.lon<-17.05&&c.lat>14.6)setView("Dakar → Diamniadio");else setView(v||"Tout");}}
const norm=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const inp=$("#cibleInput"),ul=$("#suggList");let sugIdx=-1,sugItems=[];
inp.addEventListener("input",()=>{const q=norm(inp.value.trim());if(!q){ul.hidden=true;return;}
  sugItems=PLACES.filter(p=>norm(p[0]).includes(q)).slice(0,8);sugIdx=-1;
  ul.innerHTML=sugItems.map((p,i)=>`<li data-i="${i}">${p[0]}<span>${regionOf(p[1],p[2])}</span></li>`).join("")||`<li>Aucun lieu connu. Essayez des coordonnées GPS ou cliquez sur la carte.</li>`;ul.hidden=false;
  ul.querySelectorAll("li[data-i]").forEach(li=>li.onmousedown=e=>{e.preventDefault();pick(sugItems[+li.dataset.i]);});});
inp.addEventListener("keydown",e=>{if(ul.hidden)return;const lis=ul.querySelectorAll("li[data-i]");if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sugIdx=(sugIdx+(e.key==="ArrowDown"?1:-1)+lis.length)%lis.length;lis.forEach((l,i)=>l.classList.toggle("on",i===sugIdx));}});
inp.addEventListener("blur",()=>setTimeout(()=>ul.hidden=true,150));
// "14.69, -17.45", "14,69 ; -17,45" ou "14.69 -17.45" -> [lat, lon] (sans regex à backtracking)
function parseLatLon(v){
  const num=/^-?\d+(?:[.,]\d+)?$/;
  let parts=v.trim().split(/[;\s]+/).map(t=>t.replace(/,$/,"")).filter(Boolean);
  if(parts.length===1){const t=parts[0].split(",");if(t.length===2)parts=t;else if(t.length===4)parts=[t[0]+"."+t[1],t[2]+"."+t[3]];}
  if(parts.length!==2||!parts.every(t=>num.test(t)))return null;
  return parts.map(t=>Number.parseFloat(t.replace(",",".")));
}
function pick(p){ul.hidden=true;setCible({name:p[0],lat:p[1],lon:p[2]});}
$("#cibleForm").addEventListener("submit",e=>{e.preventDefault();const v=inp.value.trim();
  const m=parseLatLon(v);
  if(m){const [lat,lon]=m;if(lat>12&&lat<17&&lon>-18&&lon<-11){setCible({name:`point ${lat}, ${lon}`,lat,lon});return;}}
  const p=sugIdx>=0?sugItems[sugIdx]:PLACES.find(p=>norm(p[0]).includes(norm(v)));
  if(p)pick(p);else $("#cibleStatus").textContent="Lieu non reconnu. Choisissez dans la liste, saisissez des coordonnées (ex. 14.69, -17.45) ou cliquez sur la carte.";});
$("#placeBtn").onclick=()=>{S.placing=!S.placing;svg.classList.toggle("placing",S.placing);$("#placeBtn").setAttribute("aria-pressed",S.placing);$("#placeBtn").textContent=S.placing?"Cliquez maintenant sur la carte":"Placer la CIBLE sur la carte";if(S.placing)$("#mapbox").scrollIntoView({behavior:"smooth",block:"center"});};

setCible(S.cible,false); setView("Dakar");
// ---- carte détaillée (Leaflet + fonds de carte en ligne), repli sur le schéma si les tuiles ne chargent pas ----
$("#cibleGm").href=gmPoint(S.cible.lat,S.cible.lon);
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()||"#888";
function setNote(html){$("#mapnote").innerHTML=html;}
function schemaMode(reason){
  $("#lmap").hidden=true;$("#map").style.visibility="";document.querySelector(".zoombtns").hidden=false;
  document.querySelectorAll("#mapmodes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m==="schema"));
  setNote(reason==="blocked"?`Carte détaillée indisponible dans cet aperçu (les fonds de carte externes y sont bloqués) : elle s'affiche quand le site est hébergé. En attendant, chaque fiche a un lien <b>Google Maps</b> et un itinéraire depuis la CIBLE.`:`Schéma : positions des quartiers approximatives. Ouvrez une fiche pour voir le lieu sur Google Maps.`);
}
window.LM=null;
(function initLeaflet(){
  const LF=window.L;if(!LF||!LF.map){schemaMode("blocked");return;}
  const el=$("#lmap");el.hidden=false;
  const box=el.closest(".mapbox");
  const map=LF.map(el,{zoomControl:false,attributionControl:true,maxZoom:20,worldCopyJump:false}).setView([14.71,-17.46],13);
  map.attributionControl.setPrefix(false);
  // Fonds de carte haute définition : tuiles @2x sur écrans Retina, sur-zoom au-delà de la résolution native
  const plan=LF.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",{maxZoom:20,maxNativeZoom:20,subdomains:"abcd",attribution:"© OpenStreetMap · © CARTO",crossOrigin:true,className:"kf-base"});
  const esri=p=>`https://server.arcgisonline.com/ArcGIS/rest/services/${p}/MapServer/tile/{z}/{y}/{x}`;
  const sat=LF.layerGroup([
    LF.tileLayer(esri("World_Imagery"),{maxZoom:20,maxNativeZoom:19,className:"kf-base",attribution:"Imagerie © Esri, Maxar, Earthstar Geographics"}),
    LF.tileLayer(esri("Reference/World_Transportation"),{maxZoom:20,maxNativeZoom:19,opacity:.85}),
    LF.tileLayer(esri("Reference/World_Boundaries_and_Places"),{maxZoom:20,maxNativeZoom:19})
  ]);
  const tileLayers=[plan,...sat.getLayers()];
  let ok=false,errs=0,dead=false;
  const fail=()=>{if(ok||dead)return;dead=true;window.LM=null;tileLayers.forEach(t=>t.off());schemaMode("blocked");};
  tileLayers.forEach(t=>{t.on("tileload",()=>{if(!ok){ok=true;setNote("Plan : © OpenStreetMap, CARTO. Satellite : © Esri. Positions des quartiers approximatives ; ouvrez une fiche pour l'itinéraire Google Maps.");}});t.on("tileerror",()=>{if(++errs>=3)fail();});});
  plan.addTo(map);setTimeout(fail,8000);
  $("#map").style.visibility="hidden";document.querySelector(".zoombtns").hidden=true;

  // Contrôles : zoom, plein écran, recentrer sur la CIBLE, échelle
  LF.control.zoom({position:"topright",zoomInTitle:"Zoomer",zoomOutTitle:"Dézoomer"}).addTo(map);
  const Btns=LF.Control.extend({options:{position:"topright"},onAdd(){
    const c=LF.DomUtil.create("div","leaflet-bar kf-ctrl");
    const mk=(html,title,fn)=>{const a=LF.DomUtil.create("a","",c);a.href="#";a.role="button";a.title=title;a.setAttribute("aria-label",title);a.innerHTML=html;
      LF.DomEvent.on(a,"click",e=>{LF.DomEvent.preventDefault(e);fn(a);});return a;};
    const fsIn='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    const fsOut='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
    const fs=mk(fsIn,"Plein écran",()=>toggleFull());
    mk('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',"Centrer sur la CIBLE",()=>map.flyTo([S.cible.lat,S.cible.lon],Math.max(map.getZoom(),14),{duration:.6}));
    LF.DomEvent.disableClickPropagation(c);
    toggleFull.sync=on=>{fs.innerHTML=on?fsOut:fsIn;fs.title=on?"Quitter le plein écran":"Plein écran";fs.setAttribute("aria-label",fs.title);};
    return c;}});
  // Plein écran natif quand le navigateur le permet (sort des contextes d'empilement), sinon plein écran CSS (iPhone)
  function toggleFull(force){
    const on=typeof force==="boolean"?force:!box.classList.contains("is-full");
    if(force===undefined&&box.requestFullscreen){
      if(on)box.requestFullscreen().catch(()=>applyFull(true));else if(document.fullscreenElement)document.exitFullscreen().catch(()=>applyFull(false));else applyFull(false);
      return;}
    applyFull(on);
  }
  document.addEventListener("fullscreenchange",()=>applyFull(document.fullscreenElement===box));
  function applyFull(on){
    box.classList.toggle("is-full",on);document.documentElement.classList.toggle("kf-noscroll",on);
    for(let a=box.parentElement;a&&a!==document.body;a=a.parentElement)a.classList.toggle("kf-full-anc",on);
    const modes=$("#mapmodes");if(on)box.appendChild(modes);else box.before(modes);
    toggleFull.sync&&toggleFull.sync(on);
    setTimeout(()=>map.invalidateSize({pan:false}),60);
  }
  new Btns().addTo(map);
  LF.control.scale({imperial:false,position:"bottomleft"}).addTo(map);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.fullscreenElement&&box.classList.contains("is-full"))toggleFull(false);});
  // La carte se recalcule quand son conteneur change de taille (colonne collante, mobile, plein écran)
  if("ResizeObserver" in window)new ResizeObserver(()=>map.invalidateSize({pan:false})).observe(el);

  // Marqueurs : étiquettes de prix façon « pin », couleur = standing, regroupés quand ils se chevauchent
  const short=v=>v==null?"?":v>=1e6?(Math.round(v/1e5)/10).toString().replace(".",",")+" M":Math.round(v/1e3)+" k";
  const pins=LF.markerClusterGroup?LF.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:60,spiderfyOnMaxZoom:true,disableClusteringAtZoom:16,
    iconCreateFunction:cl=>{const n=cl.getChildCount();const ps=cl.getAllChildMarkers().map(m=>m.options.kfPrice).filter(v=>v!=null);
      const title=`${n} logements${ps.length?` · dès ${fmt(Math.min(...ps))} F/mois`:""} · cliquez pour zoomer`;
      return LF.divIcon({className:"",html:`<div class="kf-cluster" title="${title}"><b>${n}</b></div>`,iconSize:[40,40],iconAnchor:[20,20]});}}).addTo(map):LF.layerGroup().addTo(map);
  const rings=LF.layerGroup().addTo(map);let cm=null,cur="plan";const byId=new Map();
  const icon=LF.divIcon({className:"",html:'<div class="kf-cible" title="CIBLE"><span></span></div>',iconSize:[30,30],iconAnchor:[15,15]});
  map.on("click",e=>{if(!S.placing)return;const {lat,lng}=e.latlng;const near=PLACES.map(p=>[p,km(lat,lng,p[1],p[2])]).sort((a,b)=>a[1]-b[1])[0];
    setCible({name:near[1]<1.5?`près de ${near[0][0]}`:`point ${lat.toFixed(4)}, ${lng.toFixed(4)}`,lat,lon:lng},false);S.placing=false;$("#placeBtn").setAttribute("aria-pressed","false");$("#placeBtn").textContent="Placer la CIBLE sur la carte";el.style.cursor="";});
  $("#placeBtn").addEventListener("click",()=>{if(window.LM)el.style.cursor=S.placing?"crosshair":"";});
  // Survol d'une fiche de la liste : on met son marqueur en avant
  const list=$("#list");
  list.addEventListener("mouseover",e=>{const c=e.target.closest(".card[data-id]");if(c&&window.LM)window.LM.hl(c.dataset.id,true);});
  list.addEventListener("mouseout",e=>{const c=e.target.closest(".card[data-id]");if(c&&!c.contains(e.relatedTarget)&&window.LM)window.LM.hl(c.dataset.id,false);});
  window.LM={
    // Cadrage : sur la CIBLE et les logements de la zone choisie (et non sur toute la zone, souvent de l'océan)
    fit(name){const [n,s,w,e]=VIEWS[name];const inBox=p=>p[0]<=n&&p[0]>=s&&p[1]>=w&&p[1]<=e;
      const pts=(LAST.length?LAST:filtered()).map(x=>[x.lat,x.lon]).filter(inBox);const c=[S.cible.lat,S.cible.lon];if(inBox(c))pts.push(c);
      const near=inBox(c)?pts.filter(p=>km(c[0],c[1],p[0],p[1])<=Math.max(8,S.dist<300?S.dist:0)):pts;
      const use=near.length>=4?near:pts;
      if(use.length>=2)map.fitBounds(LF.latLngBounds(use),{padding:[48,48],maxZoom:15});
      else map.fitBounds([[s,w],[n,e]],{padding:[24,24]});},
    draw(r){if(dead)return;pins.clearLayers();rings.clearLayers();byId.clear();
      r.slice().reverse().forEach(x=>{const real=x.kind==="real";
        const label=x.kind==="ref"?"≈ "+short(Math.round((x.lo+x.hi)/2)):(x.price==null?"Prix ?":short(x.price));
        const ic=LF.divIcon({className:"",html:`<div class="kf-pin st-${x.st}${real?" real":""}${FAV.has(x.id)?" fav":""}">${label}</div>`,iconSize:null});
        const m=LF.marker([x.lat,x.lon],{icon:ic,riseOnHover:true,keyboard:true,title:x.title,alt:x.title,kfPrice:x.kind==="ref"?x.lo:x.price});
        const t=document.createElement("div");t.className="kf-tip";const b=document.createElement("b");b.textContent=x.title;
        t.append(b,document.createElement("br"),`${x.kind==="ref"?fmt(x.lo)+" – "+fmt(x.hi):(x.price==null?"Prix sur demande":fmt(x.price))} F/mois · ${x.d.toFixed(1).replace(".",",")} km de la CIBLE`);
        m.bindTooltip(t,{direction:"top",offset:[0,-34],opacity:1});m.on("click",()=>openDrawer(x.id));
        pins.addLayer(m);byId.set(x.id,m);});
      const c=[S.cible.lat,S.cible.lon],sun=tok("--sun");
      [2,5,10,25].forEach(k=>LF.circle(c,{radius:k*1000,color:sun,weight:1.2,opacity:.7,dashArray:"3 7",fill:false,interactive:false}).addTo(rings));
      if(S.dist<300)LF.circle(c,{radius:S.dist*1000,color:sun,weight:2,fillColor:sun,fillOpacity:.07,interactive:false}).addTo(rings);
      if(cm)cm.setLatLng(c);else{cm=LF.marker(c,{icon,draggable:true,zIndexOffset:2000,title:"CIBLE (déplaçable)"}).addTo(map);
        cm.on("dragend",()=>{const p=cm.getLatLng();setCible({name:`point ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`,lat:p.lat,lon:p.lng},false);});}
    },
    hl(id,on){const m=byId.get(id);if(!m)return;
      const vis=pins.getVisibleParent?pins.getVisibleParent(m):m;const elx=vis&&vis.getElement&&vis.getElement();
      if(elx){elx.classList.toggle("kf-hl",on);elx.style.zIndex=on?"9999":"";}},
    mode(mde){map.invalidateSize();if(mde===cur)return;map.removeLayer(cur==="sat"?sat:plan);(mde==="sat"?sat:plan).addTo(map);cur=mde;box.classList.toggle("is-sat",mde==="sat");}
  };
  window.LM.fit(CURVIEW);window.LM.draw(LAST.length?LAST:filtered());
})();
document.querySelectorAll("#mapmodes button").forEach(b=>b.onclick=()=>{
  const m=b.dataset.m;
  if(m==="schema"){if(window.LM){$("#lmap").hidden=true;}schemaMode();return;}
  if(!window.LM){schemaMode("blocked");return;}
  const fromSchema=$("#lmap").hidden;
  $("#lmap").hidden=false;$("#map").style.visibility="hidden";document.querySelector(".zoombtns").hidden=true;window.LM.mode(m);
  document.querySelectorAll("#mapmodes button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  if(fromSchema)setTimeout(()=>{window.LM&&window.LM.fit(CURVIEW)},0);
});
// ---- photos (db + assets) et espace administrateur ----
function adminPanel(x){
  const ph=PHOTOS[x.id]||[];
  return `<div class="admin"><h3>Administration : photos du bien</h3>
    <div class="row" id="adPhotos">${ph.length?ph.map((p,i)=>`<div class="ph"><img src="/_blob/${p}" alt=""><div>${i?`<button type="button" data-cover="${p}">Couverture</button>`:`<button type="button" disabled>Couverture ✓</button>`}<button type="button" data-del="${p}" aria-label="Supprimer la photo">✕</button></div></div>`).join(""):'<span class="cmeta">Aucune photo pour ce bien.</span>'}</div>
    <div class="row"><input type="file" id="adFile" accept="image/jpeg,image/png,image/webp" multiple hidden><button class="upl" type="button" id="adAdd">Ajouter des photos</button><span class="cmeta" id="adMsg">JPEG, PNG ou WebP. Les images sont réduites à 1 600 px avant l'envoi.</span></div>
    <div class="row" id="adConfirm" hidden><span>Supprimer définitivement cette photo ?</span><button class="upl" type="button" id="adYes">Supprimer</button><button class="pillbtn" type="button" id="adNo">Annuler</button></div>
  </div>`;
}
async function shrink(file){
  try{const bmp=await createImageBitmap(file);const k=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(b=>r(b||file),"image/jpeg",.85));}catch(e){return file;}
}
const ERRS={too_large:"Image trop lourde (20 Mo max).",unsupported_type:"Format non accepté : utilisez JPEG, PNG ou WebP.",quota_or_state:"Espace de stockage plein : supprimez des photos inutiles.",rate_limited:"Trop d'envois d'un coup : réessayez dans un instant.",not_granted:"Vous n'avez pas les droits d'ajout de photos."};
async function savePhotos(x,ids){await ADMIN.db.doc("photos/"+docId(x.id)).set({lid:x.id,ids,updatedAt:new Date().toISOString()});}
function bindAdmin(x){
  const msg=$("#adMsg"),file=$("#adFile");
  $("#adAdd").onclick=()=>file.click();
  file.onchange=async()=>{const fs=[...file.files];if(!fs.length)return;const ids=[...(PHOTOS[x.id]||[])];
    for(let i=0;i<fs.length;i++){msg.textContent=`Envoi ${i+1} sur ${fs.length}…`;
      try{const r=await ADMIN.assets.upload(await shrink(fs[i]),{type:"image/jpeg"});ids.push(r.id);}
      catch(e){msg.textContent=ERRS[e&&e.code]||"Envoi impossible pour le moment. Réessayez.";break;}}
    try{await savePhotos(x,ids);PHOTOS[x.id]=ids;msg.textContent="Photos enregistrées.";render();openDrawer(x.id);}catch(e){msg.textContent="Photos envoyées mais non rattachées au bien. Réessayez.";}
  };
  document.querySelectorAll("#adPhotos [data-cover]").forEach(b=>b.onclick=async()=>{const p=b.dataset.cover;const ids=[p,...PHOTOS[x.id].filter(v=>v!==p)];try{await savePhotos(x,ids);PHOTOS[x.id]=ids;render();openDrawer(x.id);}catch(e){msg.textContent="Modification impossible. Réessayez.";}});
  let pending=null;
  document.querySelectorAll("#adPhotos [data-del]").forEach(b=>b.onclick=()=>{pending=b.dataset.del;$("#adConfirm").hidden=false;});
  $("#adNo").onclick=()=>{pending=null;$("#adConfirm").hidden=true;};
  $("#adYes").onclick=async()=>{if(!pending)return;const ids=PHOTOS[x.id].filter(v=>v!==pending);
    try{await savePhotos(x,ids);PHOTOS[x.id]=ids;try{await ADMIN.assets.delete(pending);}catch(e){}render();openDrawer(x.id);}catch(e){msg.textContent="Suppression impossible. Réessayez.";}};
}
(async function boot(){
  if(!window.claude||!window.claude.use)return;
  const db=await claude.use("db");
  if(db){ADMIN.db=db;
    db.collection("photos").onSnapshot(snap=>{const next={};snap.docs.forEach(d=>{const v=d.data()||{};if(typeof v.lid==="string"&&Array.isArray(v.ids))next[v.lid]=v.ids.filter(okId);});
      PHOTOS=next;const open=!$("#drawer").hidden;render();if(open&&S.hl)openDrawer(S.hl);},()=>{});}
  const [assets,user]=await Promise.all([claude.use("assets"),claude.use("user")]);
  const can=!!(assets&&db&&user&&await user.canEdit());
  if(can){ADMIN.assets=assets;ADMIN.can=true;const b=$("#adminBtn");b.hidden=false;
    b.onclick=()=>{ADMIN.on=!ADMIN.on;b.setAttribute("aria-pressed",ADMIN.on);b.textContent=ADMIN.on?"Mode administrateur : activé":"Mode administrateur";if(!$("#drawer").hidden&&S.hl)openDrawer(S.hl);};}
})().catch(e=>console.warn("Fonctions photos indisponibles :",e));
