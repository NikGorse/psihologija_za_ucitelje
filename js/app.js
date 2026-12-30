{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const G=$('#glavno'),KLJUC='psi-ucitelj-v1',DAN=864e5;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mesaj=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const barva=i=>['rumena','modra','rdeca'][i%3];
// slovensko štetje: 1, 2, 3–4, 5+
const st=(n,a,b,c,d)=>n+' '+(n%100==1?a:n%100==2?b:n%100==3||n%100==4?c:d);

// ---------- shranjeni napredek ----------
let S={k:{},q:{},o:{},izpit:'',rez:[],t:null,trez:[]};
try{S={...S,...JSON.parse(localStorage.getItem(KLJUC)||'{}')}}catch(e){}
const shrani=()=>{try{localStorage.setItem(KLJUC,JSON.stringify(S))}catch(e){}};
const danesD=()=>{const d=new Date;d.setHours(0,0,0,0);return d.getTime()};
const cezDni=n=>{const d=new Date(danesD());d.setDate(d.getDate()+n);return d.getTime()};

const KART=[],VPR=[];
for(const p of POGLAVJA){
  for(const [a,b] of KARTICE[p.id])KART.push({id:p.id+'-'+hash(a),p,a,b});
  for(const [v,o,r] of KVIZ[p.id])VPR.push({id:p.id+'-'+hash(v),p,v,o,r});
}
const RAZMIK=[0,1,3,7,14,30];
const znana=k=>(S.k[k.id]?.b||0)>=2;
const naVrsti=k=>S.k[k.id]&&S.k[k.id].d<=danesD();
const napredek=id=>{const k=KART.filter(x=>x.p.id==id),q=VPR.filter(x=>x.p.id==id);
  return Math.round(100*(k.filter(znana).length+q.filter(x=>S.q[x.id]===1).length)/(k.length+q.length))};
const doIzpita=()=>{if(!S.izpit)return null;const [l,m,d]=S.izpit.split('-').map(Number);const n=Math.round((new Date(l,m-1,d)-danesD())/DAN);return isNaN(n)?null:n};
const noveNaDan=()=>{const n=KART.filter(k=>!S.k[k.id]).length,d=doIzpita();
  // zadnjih pet dni pred izpitom pustimo za ponavljanje
  return Math.min(n,d>0?Math.max(5,Math.ceil(n/Math.max(1,d-5))):12)};
const danesNovih=()=>Object.values(S.k).filter(x=>x.z===danesD()).length;
const vrstaDanes=()=>[...mesaj(KART.filter(naVrsti)),...KART.filter(k=>!S.k[k.id]).slice(0,Math.max(0,noveNaDan()-danesNovih()))];

// ---------- lik poglavja, ki se polni ----------
let lik_n=0;
function lik(o,i,pct){
  const b=`var(--${barva(i)})`,id='c'+(++lik_n),f={krog:'<circle cx="50" cy="50" r="46"/>',kvadrat:'<rect x="6" y="6" width="88" height="88" rx="4"/>',trikotnik:'<path d="M50 6L96 92H4z"/>'}[o];
  if(pct==null)return`<svg viewBox="0 0 100 100" aria-hidden="true" fill="${b}">${f}</svg>`;
  const y=94-88*pct/100;
  return`<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}">${f}</clipPath><g fill="${b}" opacity=".25">${f}</g><rect clip-path="url(#${id})" x="0" y="${y}" width="100" height="${100-y}" fill="${b}"/><g fill="none" stroke="${b}" stroke-width="4">${f}</g></svg>`}

const pogHtml=p=>{const i=POGLAVJA.indexOf(p),n=napredek(p.id);return`<a class="pog" href="#p-${p.id}">${lik(p.o,i,n)}<b>${p.t}</b><span>${p.s}</span><i>${n?n+' % osvojeno':'Še ni začeto'}</i></a>`};
const vajaHtml=v=>{const p=POGLAVJA.find(x=>x.id==v.ch);return`<a href="#v-${v.id}">${lik(p.o,POGLAVJA.indexOf(p))}<div><b>${v.t}</b><span>${v.s}</span></div></a>`};
const izbPog=(id,x='')=>`<select id="${id}"><option value="">Vsa poglavja</option>${POGLAVJA.map(p=>`<option value="${p.id}"${p.id==x?' selected':''}>${p.t}</option>`).join('')}</select>`;

// ---------- domov ----------
function domov(){
  const v=vrstaDanes(),d=doIzpita(),sk=Math.round(POGLAVJA.reduce((a,p)=>a+napredek(p.id),0)/POGLAVJA.length);
  G.innerHTML=`<section class="pas junak"><div><h1>Psihologija za učitelje</h1><p style="margin-top:14px">Začni s Piagetovim poskusom. V kozarcih A in B je enako vode. Prelij vodo iz B v ozki kozarec C.</p>
  <div id="pos" class="vrsta"><button class="gumb" id="prelij">Prelij vodo</button></div><div class="odziv" id="odziv" aria-live="polite"></div></div>
  <svg viewBox="0 0 560 400" role="img" aria-label="Trije kozarci: široka A in B ter visok ozek C">
  <rect y="330" width="560" height="10" fill="#15161d"/><path d="M0 340h560v60H0z" fill="#ee3f2c"/>
  <g fill="#1d3fd0"><rect x="42" y="230" width="132" height="98"/><rect class="voda" id="vB" x="212" y="230" width="132" height="98"/><rect class="voda" id="vC" x="412" y="328" width="66" height="0"/></g>
  <g fill="#fff" opacity=".28"><rect x="54" y="180" width="12" height="136" rx="6"/><rect x="224" y="180" width="12" height="136" rx="6"/><rect x="420" y="70" width="9" height="246" rx="4"/></g>
  <g fill="none" stroke="#15161d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M38 164v166h140V164"/><path d="M208 164v166h140V164"/><path d="M408 52v278h74V52"/></g>
  <g style="fill:#fff"><text x="108" y="378" style="fill:#fff">A</text><text x="278" y="378" style="fill:#fff">B</text><text x="445" y="378" style="fill:#fff">C</text></g></svg></section>
  <section class="pas danes"><div><span class="st">${v.length}</span><p>${v.length?'kartic čaka danes. Ponovi jih, preden začneš z novo snovjo.':'kartic čaka. Za danes je ponavljanje končano.'}</p><a class="gumb" href="#kartice">${v.length?'Začni ponavljati':'Odpri kartice'}</a></div>
  <div><span class="st">${sk} %</span><p>snovi je osvojene. Lik poglavja se napolni, ko znaš kartice in odgovoriš na kviz.</p><a class="gumb" href="#kviz">Preveri se v kvizu</a></div>
  <div><span class="st">${d==null?'?':d<0?'0':d}</span><p id="izp">${d==null?'Vpiši datum izpita in stran razporedi nove kartice po dnevih.':d<0?'Datum izpita je mimo. Vpiši novega, če greš še enkrat.':d==0?'Izpit je danes. Vso srečo!':(d==1?'dan':d==2?'dneva':d==3||d==4?'dnevi':'dni')+' do izpita. Načrt: '+st(noveNaDan(),'nova kartica','novi kartici','nove kartice','novih kartic')+' na dan.'}</p><label for="datum">Datum izpita</label><input type="date" id="datum" value="${esc(S.izpit)}"></div></section>
  <section class="pas pasica"><div><h2>Testni izpit</h2><p>12 nalog, 36 točk. Drži ali ne drži, obkroževanje, pojmi, atribucije in daljši odgovori.</p></div><a class="gumb" href="#izpit">Izberi izpit</a></section>
  <section class="pas"><div class="glava"><h2>Poglavja</h2><a href="#poglavja">Išči po snovi</a></div><div class="mreza">${POGLAVJA.map(pogHtml).join('')}</div></section>
  <section class="pas sklep"><div class="glava"><h2>Poskusi na sebi</h2><a href="#vaje">Vse vaje</a></div><div class="seznamv">${['razlozi','seznam','razpon','atribucije','kohlberg','podkrepitev'].map(i=>vajaHtml(VAJE.find(v=>v.id==i))).join('')}</div></section>`;
  $('#datum').onchange=e=>{S.izpit=e.target.value;shrani();domov();$('#datum').focus()};
  const od=$('#odziv');
  $('#prelij').onclick=()=>{
    const B=$('#vB'),C=$('#vC');B.style.y='328px';B.style.height='0px';C.style.y='132px';C.style.height='196px';
    $('#pos').innerHTML='';od.innerHTML='<p><b>Kje je zdaj več vode?</b></p><div class="vrsta"><button class="gumb s" data-o="A">V kozarcu A</button><button class="gumb s" data-o="C">V kozarcu C</button><button class="gumb s" data-o="=">Enako je</button></div>';
    od.onclick=e=>{const o=e.target.dataset.o;if(!o)return;
      od.innerHTML=`<p>${o=='='?'<b>Enako. To je konzervacija.</b> Nič nismo dodali in nič odvzeli, zato količina ostane ista. Otroci to razumejo na stopnji konkretnih operacij, približno od 7. leta.':o=='C'?'<b>Tako bi odgovoril otrok med 2. in 7. letom.</b> Osredotoči se le na višino, prezre pa širino. To je centracija. V resnici je vode enako.':'<b>V resnici je enako.</b> Kozarec A je širši, C pa višji. Ker nismo ničesar dodali ali odvzeli, se količina ohrani. To je konzervacija.'}</p><div class="vrsta"><a class="gumb" href="#p-misljenje">Preberi o Piagetu</a><button class="gumb s" id="znova">Ponovi poskus</button></div>`;
      $('#znova').onclick=ev=>{ev.stopPropagation();domov()}}};
}

// ---------- razlage po domače (zvezdice) ----------
// Zadnjo besedo in zvezdico držimo skupaj, da zvezdica ne pade sama v novo vrstico.
const zZvezdicami=(id,j,h)=>{(DOMACE[id]||[]).forEach(([r,a,t],n)=>{if(r!=j)return;
  const z=`<button class="zv" type="button" data-z="${n}" aria-expanded="false" aria-label="Po domače: ${esc(t)}" title="Po domače">*</button>`;
  h=h.replace(a,()=>a.replace(/([^\s<>]+)(<\/\w+>\)?)?$/,(_,b,k='')=>`<span class="nw">${b}${z}</span>${k}`))});return h};
function zvezdica(b,id,odpri){
  const n=b.dataset.z,D=DOMACE[id][n],obst=$(`[data-dom="${n}"]`,G);
  odpri??=!obst;if(odpri==!!obst)return;
  b.setAttribute('aria-expanded',odpri);
  if(!odpri){obst.remove();return}
  const d=document.createElement('div');d.className='domace';d.dataset.dom=n;d.setAttribute('role','note');
  d.innerHTML=`<b class="dn">${esc(D[2])}</b><p>${esc(D[3])}</p><p><b>Primer:</b> ${esc(D[4])}</p>`;
  const sir=b.closest('.primerjava,.scroll'),dt=b.closest('dt'),v=b.closest('li,dd');
  if(sir)sir.after(d);else if(dt)dt.nextElementSibling.append(d);else if(v){const g=$(':scope>.nt',v);g?g.after(d):v.append(d)}else b.closest('p').after(d);
}

// ---------- poglavja ----------
function poglavja(){
  G.innerHTML=`<section class="pas"><div class="glava"><h1>Poglavja</h1><label><span class="op">Išči pojem ali avtorja</span><br><input class="isci" id="isci" type="search" placeholder="npr. Bandura" autocomplete="off"></label></div><div id="zad" class="zad" aria-live="polite"></div><div class="mreza" id="mr">${POGLAVJA.map(pogHtml).join('')}</div></section>`;
  const golo=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const IDX=[];POGLAVJA.forEach(p=>{p.r.forEach(([t,h],i)=>IDX.push({u:`#p-${p.id}`,i,t,b:golo(h),p:p.t}));(DOMACE[p.id]||[]).forEach(([i,,t,r,e])=>IDX.push({u:`#p-${p.id}`,i,t:t+', po domače',b:r+' Primer: '+e,p:p.t}));KARTICE[p.id].forEach(([a,b])=>IDX.push({u:`#p-${p.id}`,t:a,b,p:p.t,k:1}))});
  $('#isci').oninput=e=>{const q=n(e.target.value.trim());$('#mr').hidden=q.length>1;$('#mr').style.display=q.length>1?'none':'';
    if(q.length<2){$('#zad').innerHTML='';return}
    const z=IDX.filter(x=>n(x.t+' '+x.b).includes(q)).sort((a,b)=>n(b.t).includes(q)-n(a.t).includes(q)).slice(0,20);
    $('#zad').innerHTML=z.length?z.map(x=>{const j=Math.max(0,n(x.b).indexOf(q)-60);return`<a href="${x.u}"${x.k?'':` data-r="${x.i}"`}><b>${esc(x.t)}</b><span>${j?'… ':''}${esc(x.b.slice(j,j+170))}${x.b.length>j+170?' …':''}</span><span class="op">${esc(x.p)}</span></a>`}).join(''):'<p>Ni zadetkov. Poskusi s krajšim delom besede, npr. »podkrep«.</p>'};
  $('#zad').onclick=e=>{const a=e.target.closest('[data-r]');if(a)skok=+a.dataset.r};
}
let skok=null;
function poglavje(id){
  const i=POGLAVJA.findIndex(p=>p.id==id),p=POGLAVJA[i];if(!p)return poglavja();
  const nx=POGLAVJA[i+1],b=barva(i),vv=p.vaje.map(x=>VAJE.find(v=>v.id==x));
  // lik v nasprotni barvi, da se loči od ozadja
  G.innerHTML=`<section class="pas pglava ${b}"><div><h1>${p.t}</h1><p>${p.s}. Vir: ${p.vir}.</p></div>${lik(p.o,i+1)}</section>
  <section class="pas besedilo"><div class="kazalo">${p.r.map(([t],j)=>`<a href="#p-${id}" data-j="${j}">${t}</a>`).join('')}</div><div id="bes"><div class="namig"><p><span class="zv" aria-hidden="true">*</span> Klikni zvezdico in odpre se razlaga po domače s primerom.</p><button class="gumb s" id="vsez" aria-pressed="false">Odpri vse razlage</button></div>${p.r.map(([t,h],j)=>`<div class="raz" id="r${j}"><h2>${t}</h2>${zZvezdicami(id,j,h)}</div>`).join('')}</div></section>
  ${vv.length?`<section class="pas sklep"><h2 style="margin-bottom:22px">Vaje k poglavju</h2><div class="seznamv">${vv.map(vajaHtml).join('')}</div></section>`:''}
  <section class="pas"><h2 style="margin-bottom:16px">Preveri, kaj znaš</h2><div class="vrsta"><button class="gumb" id="gk">Kartice (${KARTICE[id].length})</button><button class="gumb" id="gq">Kviz (${KVIZ[id].length})</button>${nx?`<a class="gumb s" href="#p-${nx.id}">Naslednje: ${nx.t}</a>`:'<a class="gumb s" href="#izpit">Na testni izpit</a>'}</div></section>`;
  const pojdi=j=>$('#r'+j).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  $('.kazalo').onclick=e=>{const j=e.target.dataset.j;if(j!=null){e.preventDefault();pojdi(j)}};
  $('#bes').onclick=e=>{const b=e.target.closest('button.zv');if(b)zvezdica(b,id)};
  $('#vsez').onclick=e=>{const g=e.currentTarget,o=g.getAttribute('aria-pressed')!='true';$$('button.zv',G).forEach(b=>zvezdica(b,id,o));g.setAttribute('aria-pressed',o);g.textContent=o?'Zapri vse razlage':'Odpri vse razlage'};
  $('#gk').onclick=()=>{izbK=id;location.hash='kartice'};
  $('#gq').onclick=()=>{zacetni={v:mesaj(VPR.filter(q=>q.p.id==id))};location.hash='kviz'};
  if(skok!=null){const j=skok;skok=null;requestAnimationFrame(()=>$('#r'+j)?.scrollIntoView())}
}

// ---------- kartice ----------
let izbK='',tipke=null;
function kartice(){
  let vrsta=izbK?mesaj(KART.filter(k=>k.p.id==izbK)):vrstaDanes(),skupaj=vrsta.length,narejenih=0,znam=0,odprta=false;
  G.innerHTML=`<section class="pas"><div class="oder"><h1>Kartice</h1><div class="izbira" style="margin:0"><label for="kp">Kaj ponavljaš${izbPog('kp',izbK).replace('Vsa poglavja','Današnji načrt')}</label></div><div id="ko" style="display:grid;gap:18px"></div></div></section>`;
  $('#kp').onchange=e=>{izbK=e.target.value;kartice()};
  const O=$('#ko');
  const risi=()=>{odprta=false;const k=vrsta[0];
    if(!k){O.innerHTML=`<div class="sredina" style="padding:30px 0"><h2>${skupaj?'Opravljeno':'Za danes ni več kartic'}</h2><p style="margin-top:12px">${skupaj?`V prvem poskusu pravilnih kartic: ${znam} od ${skupaj}. Ostale se vrnejo jutri.`:'Naslednje pridejo na vrsto, ko jih začneš pozabljati. Takrat je ponavljanje najbolj učinkovito.'}</p><div class="vrsta"><button class="gumb" id="vse">Vadi vse kartice</button><a class="gumb s" href="#kviz">Pojdi na kviz</a></div></div>`;
      $('#vse').onclick=()=>{vrsta=mesaj(KART);skupaj=vrsta.length;narejenih=znam=0;risi()};return}
    const b=S.k[k.id]?.b||0,dni=RAZMIK[Math.min(5,b+1)];
    O.innerHTML=`<div class="meta"><span>${k.p.t}</span><span>${narejenih+1} od ${skupaj}</span></div><div class="trak"><i style="width:${100*narejenih/skupaj}%"></i></div>
    <button class="kartica" id="kar" aria-live="polite"><span class="kn"><span class="str"><b>${esc(k.a)}</b><small>Najprej odgovori na glas, nato obrni</small></span><span class="str z" aria-hidden="true"><b>${esc(k.b)}</b></span></span></button>
    <div class="ocena" id="oc" style="visibility:hidden"><button class="gumb n" data-g="0">Ne znam<small>še danes</small></button><button class="gumb m" data-g="1">Skoraj<small>jutri</small></button><button class="gumb" data-g="2">Znam<small>${dni==1?'jutri':'čez '+dni+' dni'}</small></button></div><p class="op sredina">Tipkovnica: preslednica obrne, 1, 2 in 3 ocenijo.</p>`;
    $('#kar').onclick=obrni;$('#oc').onclick=e=>{const g=e.target.closest('[data-g]');if(g)oceni(+g.dataset.g)}};
  const obrni=()=>{odprta=!odprta;const c=$('#kar');c.classList.toggle('o',odprta);$('.str',c).setAttribute('aria-hidden',odprta);$('.str.z',c).setAttribute('aria-hidden',!odprta);$('#oc').style.visibility='visible'};
  const oceni=g=>{const k=vrsta.shift(),s=S.k[k.id]||{b:0,z:danesD()},prvic=!k.pon;
    if(g==0){s.b=0;s.d=danesD();k.pon=1;vrsta.splice(Math.min(4,vrsta.length),0,k)}
    else{if(g==2&&prvic){s.b=Math.min(5,s.b+1);znam++}else if(g==1)s.b=Math.max(1,Math.min(s.b,2));
      // kartica, ki je bila v tej vadbi že zgrešena, se vedno vrne jutri
      s.d=cezDni(g==2&&prvic?RAZMIK[s.b]:1);delete k.pon;narejenih++}
    S.k[k.id]=s;shrani();risi();$('#kar')?.focus({preventScroll:true})};
  tipke=e=>{if(!vrsta[0]||/SELECT|INPUT/.test(e.target.tagName))return;
    if(e.key==' '){if(e.target.closest?.('button,a')&&e.target.id!='kar')return;e.preventDefault();if(!e.repeat)obrni()}
    else if($('#oc')?.style.visibility=='visible'&&'123'.includes(e.key)){oceni(+e.key-1)}};
  KART.forEach(k=>delete k.pon);risi();
}

// ---------- kviz in poskusni izpit ----------
let zacetni=null,ura=null;
function kviz(){
  if(zacetni){const z=zacetni;zacetni=null;return igraj(z.v,z.izpit)}
  const nar=VPR.filter(q=>S.q[q.id]===0);
  G.innerHTML=`<section class="pas"><div class="glava"><h1>Kviz</h1></div><div class="tri">
  <div><h2>Vadba</h2><p>Po vsakem odgovoru dobiš razlago.</p><label for="qp">Poglavje</label>${izbPog('qp')}<button class="gumb" id="vad">Začni vadbo</button></div>
  <div><h2>Hitri preizkus</h2><p>30 vprašanj z enim pravilnim odgovorom, 40 minut, razlage na koncu. Za pravo zgradbo izpita pojdi na <a href="#izpit" style="color:inherit">Izpit</a>.</p><button class="gumb" id="izp">Začni preizkus</button></div>
  <div><h2>Moje napake</h2><p>${nar.length?st(nar.length,'vprašanje čaka','vprašanji čakata','vprašanja čakajo','vprašanj čaka')+' na popravek.':'Trenutno nimaš napačnih odgovorov.'}</p><button class="gumb" id="nap"${nar.length?'':' disabled'}>Popravi napake</button></div></div>
  ${S.rez.length?`<p>Zadnji hitri preizkusi: <b>${S.rez.slice(-5).map(r=>r+' %').join(', ')}</b></p>`:''}
  <h2 style="margin:36px 0 10px">Odprta vprašanja</h2><p>Izpit je pisni, zato vadi tudi daljše odgovore. Napiši odgovor, nato ga primerjaj z opornimi točkami.</p>
  <div>${ODPRTA.map((o,i)=>`<details data-i="${i}"><summary>${esc(o[1])}</summary><div style="padding:8px 0 18px;max-width:760px"><label class="op" for="o${i}">Tvoj odgovor</label><textarea id="o${i}">${esc(S.o[hash(o[1])]||'')}</textarea><p style="margin-top:12px"><button class="gumb" data-t="${i}">Pokaži oporne točke</button></p><div class="tocke" hidden><p><b>Odkljukaj, kar je v tvojem odgovoru.</b></p>${o[2].map((t,j)=>`<label><input type="checkbox" id="t${i}-${j}">${esc(t)}</label>`).join('')}<p class="op"><a href="#p-${o[0]}">Ponovi poglavje ${POGLAVJA.find(p=>p.id==o[0]).t}</a></p></div></div></details>`).join('')}</div></section>`;
  $('#vad').onclick=()=>{const p=$('#qp').value;igraj(mesaj(VPR.filter(q=>!p||q.p.id==p)).slice(0,p?99:15))};
  $('#izp').onclick=()=>igraj(mesaj(VPR).slice(0,30),true);
  $('#nap').onclick=()=>igraj(mesaj(nar));
  G.oninput=e=>{if(e.target.tagName=='TEXTAREA'&&/^o\d/.test(e.target.id)){S.o[hash(ODPRTA[+e.target.id.slice(1)][1])]=e.target.value;shrani()}};
  G.onclick=e=>{const b=e.target.closest('[data-t]');if(b){const t=$('.tocke',b.closest('details'));t.hidden=!t.hidden;b.textContent=t.hidden?'Pokaži oporne točke':'Skrij oporne točke'}};
}
function igraj(v,izpit){
  G.onclick=G.oninput=null;clearInterval(ura);scrollTo(0,0);
  let i=0,konec=izpit?Date.now()+40*6e4:0;const Q=v.map(q=>({q,o:mesaj(q.o),a:null}));
  const zapisi=(q,a)=>{S.q[q.id]=a===q.o[0]?1:0;shrani()};
  const izid=()=>{clearInterval(ura);tipke=null;const p=Q.filter(x=>x.a===x.q.o[0]).length,pct=Math.round(100*p/Q.length);
    if(izpit){Q.forEach(x=>zapisi(x.q,x.a));S.rez=[...S.rez,pct].slice(-20);shrani()}
    const nap=Q.filter(x=>x.a!==x.q.o[0]);
    G.innerHTML=`<section class="pas"><div class="oder"><h1>${izpit?(100*p/Q.length>=55?'Nad mejo 55 %':'Tokrat še pod mejo 55 %'):'Rezultat'}</h1><p class="velika">${pct} %</p><p>Pravilnih odgovorov: ${p} od ${Q.length}.</p><div class="vrsta">${nap.length?'<button class="gumb" id="pop">Ponovi napačne</button>':''}<button class="gumb s" id="naz">Nazaj na kviz</button></div>
    ${nap.length?`<h2 style="margin-top:20px">Kaj ponoviti</h2><div>${nap.map(x=>`<details><summary>${esc(x.q.v)}</summary><p>${x.a?`Tvoj odgovor: ${esc(x.a)}. `:'Brez odgovora. '}<b>Pravilno: ${esc(x.q.o[0])}.</b></p><p>${esc(x.q.r)} <a href="#p-${x.q.p.id}">${x.q.p.t}</a></p></details>`).join('')}</div>`:'<p>Brez napake.</p>'}</div></section>`;
    if($('#pop'))$('#pop').onclick=()=>igraj(mesaj(nap.map(x=>x.q)));$('#naz').onclick=kviz;scrollTo(0,0)};
  const risi=()=>{const x=Q[i],z=!izpit&&x.a!=null;
    G.innerHTML=`<section class="pas"><div class="oder"><div class="meta"><span>${izpit?'Hitri preizkus':x.q.p.t}</span><span>${i+1} od ${Q.length}${izpit?' <b id="ura"></b>':''}</span></div><div class="trak"><i style="width:${100*(i+(z?1:0))/Q.length}%"></i></div><h1 class="vpr" id="vp" tabindex="-1">${esc(x.q.v)}</h1>
    <div class="odg">${x.o.map((o,j)=>`<button data-j="${j}" class="${z?(o===x.q.o[0]?'prav':o===x.a?'nar':''):x.a===o?'izb':''}"${z?' disabled':''}${izpit?` aria-pressed="${x.a===o}"`:''}><span>${esc(o)}</span>${z?`<span>${o===x.q.o[0]?'Pravilno':o===x.a?'Tvoj odgovor':''}</span>`:''}</button>`).join('')}</div>
    <div aria-live="polite">${z?`<div class="razlaga"><p><b>${x.a===x.q.o[0]?'Tako je.':'Ne še.'}</b> ${esc(x.q.r)}</p></div>`:''}</div>
    <div class="vrsta">${izpit&&i?'<button class="gumb s" id="pr">Prejšnje</button>':''}${z||izpit?`<button class="gumb" id="na">${i<Q.length-1?'Naprej':izpit?'Oddaj preizkus':'Pokaži rezultat'}</button>`:''}</div><p class="op" id="opo" aria-live="polite"></p></div></section>`;
    let potrjeno=false;
    const naprej=()=>{if(i<Q.length-1){i++;risi();$('#vp').focus({preventScroll:true});scrollTo(0,0)}else{const m=Q.filter(y=>y.a==null).length;if(izpit&&m&&!potrjeno){potrjeno=true;$('#opo').textContent=`Neodgovorjenih vprašanj: ${m}. Za oddajo pritisni še enkrat.`}else izid()}};
    $('.odg').onclick=e=>{const b=e.target.closest('button');if(!b||z)return;x.a=x.o[+b.dataset.j];if(!izpit)zapisi(x.q,x.a);risi();$('#na').focus({preventScroll:true})};
    if($('#na'))$('#na').onclick=naprej;if($('#pr'))$('#pr').onclick=()=>{i--;risi()};
    tipke=e=>{if('1234'.includes(e.key))$$('.odg button')[+e.key-1]?.click()};if(izpit)tik()};
  const tik=()=>{const s=Math.max(0,Math.round((konec-Date.now())/1e3)),u=$('#ura');if(u)u.textContent=` ${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)izid()};
  risi();if(izpit)ura=setInterval(tik,1000);
}

// ---------- testni izpiti po zgradbi preverjanja ----------
// S.t je zadnji izpit: sl = iz katerega izpita je posamezna naloga, dr = trditve, o = odgovori, m = odkljukana merila
const TOCK=36,MEJA=20,dec=x=>String(Math.round(x*100)/100).replace('.',','),tock=n=>st(n,'točka','točki','točke','točk');
const naloge=t=>[{v:'drzi',t:6,p:t.dr.map(([i,j])=>IZPITI[i].d[j])},...t.sl.map((i,j)=>IZPITI[i].n[j]),{v:'lastno',t:5}];
const norm=s=>cist(s||'').replace(/[.!]$/,'').replace(/\s+/g,' ');
// [dosežene točke, ali jih je izračunala stran]
function oceniN(t,n,i){const o=t.o[i]||{},m=t.m[i]||{},k=a=>a.filter((_,j)=>m[j]).length;
  if(n.v=='drzi')return n.p.filter((x,j)=>o[j]===x[1]).length*.5;
  if(n.v=='vec'){const P=n.o.filter(x=>x[1]).length,d=n.o.reduce((a,x,j)=>a+(o[j]?(x[1]?1:-1):0),0);return Math.max(0,n.t*d/P)}
  if(n.v=='vpis')return n.p.filter((x,j)=>new RegExp(x[2]).test(norm(o[j]))).length;
  return Object.values(m).filter(Boolean).length}
const vseT=t=>naloge(t).reduce((a,n,i)=>a+oceniN(t,n,i),0);
const prazna=(t,n,i)=>{const o=t.o[i]||{};return n.v=='drzi'?n.p.some((_,j)=>o[j]==null):n.v=='vec'?!Object.values(o).some(Boolean):n.v=='odprto'?!(o[0]||'').trim():(n.v=='lastno'?[0,1]:n.p).some((_,j)=>!(o[j]||'').trim())};
function izpiti(){
  G.onclick=G.oninput=G.onchange=null;const n=S.t&&!S.t.kon;
  G.innerHTML=`<section class="pas"><div class="glava"><h1>Testni izpit</h1></div>
  ${S.t?`<div class="razlaga nad"><p><b>${n?`Izpit ${S.t.ime} še ni oddan.`:`Zadnji izpit: ${S.t.ime}, ${dec(vseT(S.t))} od ${TOCK} točk.`}</b></p><button class="gumb" id="nad">${n?'Nadaljuj':'Poglej popravljen izpit'}</button></div>`:''}
  <p>Vsak izpit ima 12 nalog in 36 točk. Vprašanja so nova. Za 55 % potrebuješ 20 točk.</p>
  <div class="izpiti">${IZPITI.map((x,i)=>`<button data-i="${i}" class="b${i}"><b>${x.ime}</b><span>Izpit ${x.ime}</span></button>`).join('')}<button data-i="m" class="b4"><b>?</b><span>Mešani izpit</span></button></div><p id="opoz" class="op" aria-live="polite"></p>
  ${S.trez.length?`<h2 style="margin:30px 0 10px">Tvoji rezultati</h2><ul>${S.trez.slice(-8).reverse().map(r=>`<li>Izpit ${r.i}, ${new Date(r.d).toLocaleDateString('sl-SI')}: <b>${dec(r.p)} od ${TOCK}</b> (${Math.round(100*r.p/TOCK)} %)</li>`).join('')}</ul>`:''}
  <h2 style="margin:30px 0 10px">Kako se točkuje</h2><ul><li><b>Drži ali ne drži:</b> pol točke za vsako trditev.</li><li><b>Obkroži vse pravilne:</b> napačno obkrožen odgovor odvzame toliko, kot prinese pravilen, a nikoli pod nič. To pravilo je moja predpostavka.</li><li><b>Daljši odgovori:</b> po oddaji vidiš vzorčni odgovor in merila ter si točke določiš po njih.</li></ul></section>`;
  if($('#nad'))$('#nad').onclick=()=>list();
  let potrdi=null;
  $('.izpiti').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i;
    if(n&&Object.keys(S.t.o).length&&potrdi!==i){potrdi=i;$('#opoz').textContent=`Izpit ${S.t.ime} še ni oddan. Če klikneš še enkrat, se njegovi odgovori izbrišejo.`;return}
    const r=()=>Math.random()*IZPITI.length|0;
    S.t=i=='m'?{ime:'mešani',sl:IZPITI[0].n.map(r),dr:mesaj(IZPITI.flatMap((x,a)=>x.d.map((_,c)=>[a,c]))).slice(0,12)}:{ime:IZPITI[i].ime,sl:IZPITI[i].n.map(()=>+i),dr:IZPITI[i].d.map((_,c)=>[+i,c])};
    S.t.o={};S.t.m={};S.t.kon=false;shrani();list()};
}
function list(){
  const t=S.t,N=naloge(t),K=t.kon,crke='abcd';
  const polje=(i,j,vr=5,opis='Tvoj odgovor')=>{const v=t.o[i]?.[j]||'';return K?`<p class="moj">${v.trim()?esc(v):'<i>Brez odgovora</i>'}</p>`:vr==1?`<input class="pis" data-o="${i}-${j}" value="${esc(v)}" autocomplete="off" aria-label="${esc(opis)}">`:`<textarea data-o="${i}-${j}" style="min-height:${vr*30}px" aria-label="${esc(opis)}">${esc(v)}</textarea>`};
  const vzor=m=>K?`<div class="vzor"><b>Vzorčni odgovor</b><p>${esc(m)}</p></div>`:'';
  const merila=(i,k,od=0)=>K?`<div class="tocke">${k.map((x,j)=>`<label><input type="checkbox" data-m="${i}-${od+j}"${t.m[i]?.[od+j]?' checked':''}>${esc(x)} (1 točka)</label>`).join('')}</div>`:'';
  const telo=(n,i)=>({
    drzi:()=>`<h2>Označi, ali trditev drži.</h2><div class="trd">${n.p.map((x,j)=>{const o=t.o[i]?.[j];return`<div class="${K?(o===x[1]?'ok':'ne'):''}"><p>${esc(x[0])}${K&&o!==x[1]?`<small>${esc(x[2])}</small>`:''}</p><div role="group" aria-label="Trditev ${j+1}">${[1,0].map(z=>`<button data-d="${j}-${z}" aria-pressed="${o===z}"${K?' disabled':''} class="${K&&x[1]===z?'res':''}">${z?'drži':'ne drži'}</button>`).join('')}</div></div>`}).join('')}</div>`,
    odprto:()=>`<h2>${esc(n.q)}</h2>${polje(i,0,n.t+2)}${vzor(n.m)}${merila(i,n.k)}`,
    vec:()=>`<h2>${esc(n.q)} Obkroži vse pravilne trditve.</h2><div class="obk">${n.o.map((x,j)=>`<button data-v="${i}-${j}" aria-pressed="${!!t.o[i]?.[j]}"${K?' disabled':''} class="${K?(x[1]?'res':t.o[i]?.[j]?'nar':''):''}"><b>${crke[j]}</b><span>${esc(x[0])}</span></button>`).join('')}</div>${K?`<div class="vzor"><p>${esc(n.r)}</p></div>`:''}`,
    vpis:()=>`<h2>${esc(n.q)}</h2>${n.p.map((x,j)=>`<div class="vpis"><span>${esc(x[0])}</span>${polje(i,j,1,x[0])}<span>${esc(x[1])}</span></div>${K?`<p class="${new RegExp(x[2]).test(norm(t.o[i]?.[j]))?'dob':'sla'}">Pravilno: <b>${esc(x[3])}</b></p>`:''}`).join('')}`,
    pojma:()=>`<h2>Opredeli pojem.</h2>${n.p.map((x,j)=>`<div class="pojem"><h3>${esc(x[0])}</h3>${polje(i,j,4,x[0])}${vzor(x[1])}${merila(i,x[2],j*2)}</div>`).join('')}`,
    atr:()=>`<h2>${esc(n.q)}</h2>${n.p.map((x,j)=>`<div class="pojem"><p style="margin-bottom:8px">${esc(x[0])} … <b>(${esc(x[1])})</b></p>${polje(i,j,1,x[0])}${vzor(x[2])}${merila(i,['Moj primer ustreza zahtevani atribuciji.'],j)}</div>`).join('')}`,
    lastno:()=>`<h2>Zastavi si vprašanje iz snovi, ki jo najbolje poznaš, in nanj odgovori.</h2><p>Pazi na višjo raven vprašanja in dovolj poglobljen odgovor. Vprašanje naj ne bo podobno prejšnjim.</p><h3>Vprašanje</h3>${polje(i,0,2,'Tvoje vprašanje')}<h3 style="margin-top:14px">Odgovor</h3>${polje(i,1,6)}${K?'<div class="vzor"><b>Primer dobrega vprašanja</b><p>Zakaj lahko pohvala »Kako si pameten!« škodi motivaciji? Pojasni s pojmovanji inteligentnosti in atribucijami ter predlagaj boljšo povratno informacijo.</p></div>':''}${merila(i,LASTNO)}`
  })[n.v]();
  const noga=()=>{const p=vseT(t);return`<p class="velika">${dec(p)}</p><p>od ${TOCK} točk, to je ${Math.round(100*p/TOCK)} %. ${p>=MEJA?'Meja 55 % je dosežena.':'Do meje 55 % (20 točk) še manjka: '+dec(20-p)+'.'}</p>`};
  G.innerHTML=`<section class="pas"><div class="pola"><div class="polag"><h1>Izpit ${t.ime}</h1>${K?`<div id="skup" aria-live="polite">${noga()}</div><p><b>Zdaj preglej daljše odgovore</b> in pri vsakem odkljukaj merila, ki jih izpolnjuje. Točke se sproti seštejejo.</p>`:'<p>12 nalog, 36 točk. Odgovori se sproti shranjujejo, zato lahko izpit nadaljuješ kasneje.</p>'}</div>
  ${N.map((n,i)=>`<article class="nal" id="nal${i}"><div class="nst"><b>${i+1}</b><span data-t="${i}">${K?dec(oceniN(t,n,i))+' / ':''}${tock(n.t)}</span></div><div>${telo(n,i)}</div></article>`).join('')}
  <div class="vrsta" style="padding-top:24px">${K?'<button class="gumb" id="nov">Izberi drug izpit</button>':'<button class="gumb" id="odd">Oddaj izpit</button><button class="gumb s" id="nov">Shrani in nadaljuj kasneje</button>'}</div><p class="op" id="opo" aria-live="polite" style="margin-top:12px"></p></div></section>`;
  scrollTo(0,0);G.focus({preventScroll:true});
  const daj=(i,j,v)=>{(t.o[i]??={})[j]=v;shrani()};
  let potrdi=false;
  G.oninput=e=>{const o=e.target.dataset.o;if(o){const [i,j]=o.split('-');daj(i,j,e.target.value)}};
  G.onchange=e=>{const m=e.target.dataset.m;if(!m)return;const [i,j]=m.split('-');(t.m[i]??={})[j]=e.target.checked;
    const z=S.trez.find(r=>r.id===t.id);if(z)z.p=vseT(t);shrani();$('#skup').innerHTML=noga();$(`[data-t="${i}"]`).textContent=dec(oceniN(t,N[i],i))+' / '+tock(N[i].t)};
  G.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.d){const [j,z]=b.dataset.d.split('-').map(Number);daj(0,j,z);$$('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x==b))}
    else if(b.dataset.v){const [i,j]=b.dataset.v.split('-'),v=!t.o[i]?.[j];daj(i,j,v);b.setAttribute('aria-pressed',v)}
    else if(b.id=='nov'){izpiti();scrollTo(0,0)}
    else if(b.id=='odd'){const pr=N.map((n,i)=>prazna(t,n,i)?i+1:0).filter(Boolean);
      if(pr.length&&!potrdi){potrdi=true;$('#opo').textContent=`Nedokončane naloge: ${pr.join(', ')}. Za oddajo klikni še enkrat.`;return}
      t.kon=true;t.id=Date.now();S.trez=[...S.trez,{id:t.id,i:t.ime,d:danesD(),p:vseT(t)}].slice(-20);shrani();list()}};
}

// ---------- vaje ----------
function vaje(){
  const sk=[['razlozi','Vadi pisni odgovor'],['poskus','Poskusi na sebi'],['diagram','Diagrami za raziskovanje'],['pogovor','Vadi pogovor'],['prepoznaj','Prepoznaj pojem v primeru'],['vrstni','Uredi po vrsti']];
  G.innerHTML=`<section class="pas"><div class="glava"><h1>Vaje</h1></div>${sk.map(([k,t])=>`<h2 style="margin:0 0 18px">${t}</h2><div class="seznamv" style="margin-bottom:44px">${VAJE.filter(v=>v.v==k).map(vajaHtml).join('')}</div>`).join('')}</section>`;
}
function vaja(id){
  const v=VAJE.find(x=>x.id==id);if(!v)return vaje();const p=POGLAVJA.find(x=>x.id==v.ch);
  G.innerHTML=`<section class="pas"><div class="${v.v=='diagram'?'':'oder'}"><p class="op" style="margin:0"><a href="#p-${p.id}">${p.t}</a></p><h1>${v.t}</h1><p>${v.s}</p><div id="ig" style="margin-top:12px"></div></div></section>`;
  const I=$('#ig');({prepoznaj,vrstni,diagram,pogovor,razlozi,poskus:()=>POSKUSI[id](I)})[v.v](I,v);
}
function prepoznaj(I,v){
  const P=mesaj(v.p);let i=0,t=0;
  const risi=()=>{const [b,k,r]=P[i];
    // pri veliko kategorijah ponudimo pravilno in tri druge
    const m=v.k.length>6?mesaj([k,...mesaj(v.k.map((_,j)=>j).filter(j=>j!=k)).slice(0,3)]).sort((a,c)=>a-c):v.k.map((_,j)=>j);
    I.innerHTML=`<div class="meta"><span>Primer ${i+1} od ${P.length}</span><span>Pravilnih: ${t}</span></div><p class="vpr" style="margin:16px 0 20px;max-width:none">${b}</p><div class="odg dva">${m.map(j=>`<button data-j="${j}">${v.k[j]}</button>`).join('')}</div><div id="rz" aria-live="polite" style="margin-top:16px"></div>`;
    $('.odg',I).onclick=e=>{const j=e.target.closest('button')?.dataset.j;if(j==null||$('.prav',I))return;const ok=+j==k;t+=ok;
      $$('.odg button',I).forEach(x=>{x.disabled=true;if(+x.dataset.j==k)x.classList.add('prav');else if(x.dataset.j==j)x.classList.add('nar')});
      $('#rz').innerHTML=`<div class="razlaga"><p><b>${ok?'Tako je.':'Pravilno: '+v.k[k]+'.'}</b> ${r}</p></div><p style="margin-top:16px"><button class="gumb" id="n">${i<P.length-1?'Naslednji primer':'Zaključi'}</button></p>`;
      $('#n').onclick=()=>{if(++i<P.length)risi();else konecV(I,v,`${t} od ${P.length}`)};$('#n').focus({preventScroll:true})}};
  risi();
}
function razlozi(I,v){
  const Q=mesaj(NACELA.map((_,i)=>i));let i=0,sk=0;
  const risi=()=>{const j=Q[i],n=NACELA[j],D=DOMACE.nacela.find(x=>x[2]==`${j+1}. načelo po domače`);
    I.innerHTML=`<div class="meta"><span>Načelo ${i+1} od ${Q.length}</span><span>Tvoje točke: ${sk} od ${i*2}</span></div><p class="vpr" style="margin:16px 0 20px;max-width:none">Razloži načelo »${n.t}«</p><label class="op" for="ra">Tvoj odgovor</label><textarea id="ra"></textarea><div class="vrsta" style="margin-top:14px"><button class="gumb" id="pk">Pokaži razlago</button></div><div id="rz" aria-live="polite"></div>`;
    $('#pk').onclick=()=>{$('#pk').parentElement.remove();
      $('#rz').innerHTML=`<div class="vzor"><b>${j+1}. načelo</b><p>${n.z}</p><p><b>Primer:</b> ${esc(D[4])}</p></div><p style="margin-top:16px"><b>Odkljukaj, kar je v tvojem odgovoru.</b></p><div class="tocke"><label><input type="checkbox">${n.k} (1 točka)</label><label><input type="checkbox">Navedeš primer ali ravnanje učitelja, ki načelu ustreza. (1 točka)</label></div><details><summary>Kaj naredi učitelj</summary><ul>${n.u.map(x=>`<li>${x}</li>`).join('')}</ul></details><p class="op" style="margin-top:12px">Ponovi: ${n.pov.map(p=>`<a href="#p-${p}">${POGLAVJA.find(x=>x.id==p).t}</a>`).join(', ')}</p><div class="vrsta" style="margin-top:16px"><button class="gumb" id="n">${i<Q.length-1?'Naslednje načelo':'Zaključi'}</button><button class="gumb s" id="kon">Končaj vajo</button></div>`;
      const vpisi=()=>sk+=$$('.tocke input:checked',I).length,konec=()=>konecV(I,v,`${sk} od ${(i+1)*2}`);
      $('#n').onclick=()=>{vpisi();if(i<Q.length-1){i++;risi();$('#ra').focus({preventScroll:true});scrollTo(0,0)}else konec()};$('#kon').onclick=()=>{vpisi();konec()}}};
  risi();
}
function pogovor(I,v){
  const SLOG=['Pasivno','Agresivno','Manipulativno','Asertivno'];let i=0,t=0;
  const risi=()=>{const [opis,O]=v.p[i],o=mesaj(O);
    I.innerHTML=`<div class="meta"><span>Pogovor ${i+1} od ${v.p.length}</span><span>Asertivnih: ${t}</span></div><p class="vpr" style="margin:16px 0 20px;max-width:none">${opis}</p><div class="odg slogi">${o.map((x,j)=>`<button data-j="${j}"><span>${x[0]}</span></button>`).join('')}</div><div id="rz" aria-live="polite" style="margin-top:16px"></div>`;
    $('.odg',I).onclick=e=>{const j=e.target.closest('button')?.dataset.j;if(j==null||$('.prav',I))return;const x=o[j];t+=x[1]==3;
      $$('.odg button',I).forEach((b,n)=>{b.disabled=true;b.classList.add(o[n][1]==3?'prav':n==j?'nar':'_');b.insertAdjacentHTML('beforeend',`<span>${SLOG[o[n][1]]}</span>`)});
      $('#rz').innerHTML=`<div class="razlaga"><p><b>${SLOG[x[1]]}.</b> ${x[2]}</p>${x[1]!=3?`<p style="margin-top:8px"><b>Asertivno:</b> ${O.find(y=>y[1]==3)[2]}</p>`:''}</div><p style="margin-top:16px"><button class="gumb" id="n">${i<v.p.length-1?'Naslednji pogovor':'Zaključi'}</button></p>`;
      $('#n').onclick=()=>{if(++i<v.p.length)risi();else konecV(I,v,`${t} od ${v.p.length}`)};$('#n').focus({preventScroll:true})}};
  risi();
}
function konecV(I,v,r){const j=VAJE.filter(x=>x.ch==v.ch),n=j[(j.indexOf(v)+1)%j.length];
  I.innerHTML=`<p class="velika">${r}</p><div class="vrsta"><button class="gumb" id="z">Ponovi vajo</button>${n!=v?`<a class="gumb s" href="#v-${n.id}">${n.t}</a>`:'<a class="gumb s" href="#vaje">Vse vaje</a>'}</div>`;$('#z').onclick=()=>vaja(v.id)}
function vrstni(I,v){
  let n=0,nap=0;const m=mesaj(v.p);
  I.innerHTML=`<p>Dotikaj se jih v pravilnem vrstnem redu.</p><ol id="ur"></ol><div class="odg dva">${m.map(x=>`<button>${x}</button>`).join('')}</div><p id="rz" aria-live="polite" style="margin-top:14px;min-height:28px"></p>`;
  $('.odg',I).onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.textContent==v.p[n]){n++;b.remove();$('#ur').insertAdjacentHTML('beforeend',`<li><b>${v.p[n-1]}</b></li>`);$('#rz').textContent='';if(n==v.p.length)I.insertAdjacentHTML('beforeend',`<p>${nap?'Napačnih poskusov: '+nap+'.':'Brez napake.'}</p><button class="gumb" id="z">Ponovi vajo</button>`),$('#z').onclick=()=>vaja(v.id)}
    else{nap++;$('#rz').textContent=`»${b.textContent}« pride pozneje.`}};
}
function diagram(I,v){
  const D=v.d,c=i=>`var(--${barva(i)})`,tc=i=>['#15161d','var(--namodri)','light-dark(#fff,#15161d)'][i%3];let g='';
  const del=(i,s)=>`<g data-i="${i}" tabindex="0" role="button" aria-label="${D[i][0]}">${s}</g>`;
  if(v.kind=='steps')g=`<div class="stop" style="--k:1">${D.map((d,i)=>`<button data-i="${i}" style="--n:${v.id=='kohlberg'?i:0}">${d[0]}</button>`).join('')}</div>`;
  if(v.kind=='rings')g=`<svg viewBox="0 0 500 500">${[4,3,2,1,0].map(i=>{const r=80+i*42;return del(i,`<circle cx="250" cy="${496-r}" r="${r}" fill="${c(i)}" stroke="var(--bg)" stroke-width="4"/><text x="250" y="${i?496-2*r+22:416}" fill="${tc(i)}">${D[i][0]}</text>`)}).join('')}</svg>`;
  if(v.kind=='pyramid')g=`<svg viewBox="0 0 500 440">${D.map((d,i)=>{const y=436-i*86,w=n=>(n)*250/430,h=y-80,a=w(y-6),b=w(h-6);return del(i,i==4?`<path d="M250 6L${250+a} ${y}H${250-a}z" fill="${c(i)}"/>`:`<path d="M${250-a} ${y}H${250+a}L${250+b} ${h}H${250-b}z" fill="${c(i)}"/><text x="250" y="${y-39}" fill="${tc(i)}">${d[0]}</text>`)+(i==4?`<text x="385" y="50" fill="var(--ink)">${d[0]}</text>`:'')}).join('')}</svg>`;
  if(v.kind=='octagon'){const P=(a,r)=>[270+r*Math.sin(a*Math.PI/180),260-r*Math.cos(a*Math.PI/180)];
    g=`<svg viewBox="-20 0 580 520">${D.map((d,i)=>{const a=P(i*45,220),b=P(i*45+45,220),m=P(i*45+22.5,142),w=d[0].split(' ');return del(i,`<path d="M270 260L${a}L${b}z" fill="${c(i==7?1:i==6?0:i)}" stroke="var(--bg)" stroke-width="4"/>${w.map((x,j)=>`<text x="${m[0]}" y="${m[1]+(j-(w.length-1)/2)*20}" fill="${tc(i==7?1:i==6?0:i)}" style="font-size:16px">${x}</text>`).join('')}`)}).join('')}<g fill="var(--ink)"><text x="270" y="18">Dominantnost</text><text x="270" y="504">Podredljivost</text><text transform="translate(516 260) rotate(90)">Sodelovanje</text><text transform="translate(24 260) rotate(-90)">Nasprotovanje</text></g></svg>`}
  I.innerHTML=`<div class="diag"><div>${g}</div><div class="opis" aria-live="polite"></div></div>`;
  const pok=i=>{$('.opis',I).innerHTML=`<h2>${D[i][0]}</h2><p class="op">${D[i][1]}</p><p>${D[i][2]}</p>`;$$('[data-i]',I).forEach(x=>{const y=x.dataset.i==i;x.setAttribute('aria-pressed',y);if(x.tagName=='g')x.classList.toggle('izbran',y)})};
  $('.diag',I).onclick=e=>{const x=e.target.closest('[data-i]');if(x)pok(+x.dataset.i)};
  $('.diag',I).onkeydown=e=>{const x=e.target.closest('g[data-i]');if(x&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pok(+x.dataset.i)}};pok(0);
}
let casi=[];const pocakaj=ms=>new Promise(r=>casi.push(setTimeout(r,ms)));
const cist=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const POSKUSI={
seznam(I){
  const B='jabolko okno pes reka knjiga stol sonce vlak roža ključ morje žoga kruh ura gozd'.split(' ');
  I.innerHTML='<p>Prikazalo se bo 15 besed, vsaka za sekundo in pol. Nato zapiši vse, ki se jih spomniš, v poljubnem vrstnem redu.</p><button class="gumb" id="z">Začni</button>';
  $('#z').onclick=async()=>{const L=mesaj(B);for(let i=0;i<15;i++){I.innerHTML=`<p class="beseda">${L[i]}</p>`;await pocakaj(1500)}
    I.innerHTML='<label for="pr">Besede, ločene s presledkom ali vejico</label><textarea id="pr" autocomplete="off" spellcheck="false"></textarea><p style="margin-top:12px"><button class="gumb" id="k">Preveri</button></p>';$('#pr').focus();
    $('#k').onclick=()=>{const m=new Set($('#pr').value.split(/[\s,;.]+/).map(cist)),je=L.map(w=>m.has(cist(w))),s=(a,b)=>je.slice(a,b).filter(Boolean).length;
      I.innerHTML=`<p class="velika">${s(0,15)} od 15</p><div class="stolp" role="img" aria-label="Priklic po položaju besede">${L.map((w,i)=>`<span class="${je[i]?'je':''}" title="${w}">${i+1}</span>`).join('')}</div><p>Visoki modri stolpci so priklicane besede po vrstnem redu prikaza. Začetek: ${s(0,5)} od 5. Sredina: ${s(5,10)} od 5. Konec: ${s(10,15)} od 5.</p><p>${s(0,5)+s(10,15)>2*s(5,10)?'Sredina je šla slabše. To je':'Pri tebi se učinek tokrat ni izrazil. Večinoma se pokaže'} <b>učinek začetka in konca</b>: prve besede imamo čas ponoviti, zadnje pa so še v delovnem spominu.</p><p><b>Za pouk:</b> najpomembnejše povej na začetku in povzemi na koncu ure.</p><p class="op">Besede: ${L.join(', ')}.</p><button class="gumb" id="z">Ponovi poskus</button>`;$('#z').onclick=()=>POSKUSI.seznam(I)}};
},
razpon(I){
  let n=4,naj=0,nap=0;
  I.innerHTML='<p>Zapomni si zaporedje števk in ga zapiši. Vsako pravilno zaporedje se podaljša za eno števko, po dveh napakah se poskus konča.</p><button class="gumb" id="z">Začni</button>';
  const krog=async()=>{const s=Array.from({length:n},()=>Math.random()*10|0);
    for(const c of s){I.innerHTML=`<p class="beseda">${c}</p>`;await pocakaj(750);I.innerHTML='<p class="beseda">&nbsp;</p>';await pocakaj(200)}
    I.innerHTML=`<form><label for="st">Zapiši ${n} števk</label><input class="pis" id="st" inputmode="numeric" autocomplete="off"><p style="margin-top:12px"><button class="gumb">Preveri</button></p></form>`;$('#st').focus();
    $('form',I).onsubmit=e=>{e.preventDefault();const ok=$('#st').value.replace(/\D/g,'')==s.join('');if(ok){naj=n;n++;nap=0}else nap++;
      if(nap>1||n>12){I.innerHTML=`<p class="velika">${naj||'manj kot 4'}</p><p>${naj>=5&&naj<=9?'Tvoj obseg je znotraj 7 ± 2.':naj>9?'Več kot 9. Verjetno združuješ števke v skupine.':'Tokrat pod 5. Vplivajo tudi utrujenost in motnje.'} Delovni spomin poveča učinkovitost, če enote <b>združimo v smiselne skupine</b>: 1 9 9 1 je lahko ena sama letnica.</p><p><b>Za pouk:</b> navodila v več korakih zapiši na tablo.</p><button class="gumb" id="z">Ponovi poskus</button>`;$('#z').onclick=()=>POSKUSI.razpon(I);return}
      I.innerHTML=`<p class="vpr">${ok?'Pravilno. Zdaj ena števka več.':'Bilo je '+s.join(' ')+'. Še en poskus.'}</p><p style="margin-top:16px"><button class="gumb" id="z">Naprej</button></p>`;$('#z').onclick=krog;$('#z').focus()}};
  $('#z').onclick=krog;
},
atribucije(I){
  const s=[1,0,0],N=[['Mesto (lokus)','zunanji','notranji'],['Stabilnost','spremenljiv','stabilen'],['Nadzor','ne morem vplivati','lahko vplivam']];
  // ključ: notranji, stabilen, nadzor
  const T={'101':['»Premalo in prepozno sem vadil.«','Učenec čuti krivdo, a tudi upanje. Naslednjič lahko ravna drugače, zato motivacija ostane. To je zaželen vzorec.'],'100':['»Tisti dan sem bil bolan.«','Neuspeh ne ogrozi samopodobe, ker je vzrok začasen. Načrta za izboljšanje pa ne ponudi.'],'110':['»Preprosto nisem nadarjen.«','Sram, nizka pričakovanja, opuščanje truda. Če se ponavlja, vodi v naučeno nemoč.'],'111':['»Vedno se učim zadnji večer, taka je moja navada.«','Vzrok je trajen, a obvladljiv. Z učenjem načrtovanja ga lahko spremenimo.'],'000':['»Imel sem smolo z vprašanji.«','Čustva so blažja, truda pa učenec ne poveča, saj izid pripiše naključju.'],'010':['»Ta profesorica daje vedno pretežke teste.«','Jeza in občutek nemoči. Učenec ne vidi smisla v dodatnem delu.'],'001':['»Nisem prosil sošolca za zapiske.«','Pomoč je zunanja, a jo lahko poišče. Naslednjič lahko ravna drugače.'],'011':['»V naši skupini se nikoli ne dogovorimo za delo.«','Okoliščina traja, a jo je mogoče spremeniti z dogovorom ali drugo skupino.']};
  const risi=()=>{const t=T[s.join('')];I.innerHTML=`<p>Učenec je dobil slabo oceno. Kako si jo razlaga?</p><div class="stik">${N.map((n,i)=>`<fieldset><legend>${n[0]}</legend>${[0,1].map(j=>`<button data-i="${i}" data-j="${j}" aria-pressed="${s[i]==j}">${n[j+1]}</button>`).join('')}</fieldset>`).join('')}</div><div class="opis" aria-live="polite"><h2>${t[0]}</h2><p>${t[1]}</p></div><p style="margin-top:18px"><b>Naloga:</b> poišči kombinacijo, ki najbolj podpira nadaljnje učenje, in tisto, ki ga najbolj zavre.</p>`;
    $('.stik',I).onclick=e=>{const b=e.target.closest('button');if(b){s[b.dataset.i]=+b.dataset.j;risi();$(`[data-i="${b.dataset.i}"][data-j="${b.dataset.j}"]`,I).focus()}}};risi();
},
dihanje(I){
  I.innerHTML='<p>Vdih traja 4 sekunde, izdih 6. Ko se krog širi, vdihni skozi nos, ko se krči, počasi izdihni. Če ti postane neprijetno, prekini in dihaj normalno.</p><div class="krogd" id="kr">Pripravi se</div><p class="sredina"><button class="gumb" id="z">Začni</button></p>';
  $('#z').onclick=async()=>{$('#z').disabled=true;const k=$('#kr');for(let i=0;i<6;i++){k.className='krogd v';k.textContent='Vdih';await pocakaj(4000);k.className='krogd i';k.textContent='Izdih';await pocakaj(6000)}k.textContent='Končano';$('#z').disabled=false;$('#z').textContent='Še enkrat'};
},
kamnine(I){
  I.innerHTML='<p>Naloga: <b>Čemu vse lahko služi navadna sponka za papir?</b> V eni minuti zapiši čim več zamisli. Vsako potrdi s tipko Enter.</p><button class="gumb" id="z">Začni minuto</button>';
  $('#z').onclick=()=>{const L=[],kon=Date.now()+6e4;I.innerHTML='<form><label for="id">Zamisel <b id="cs">60 s</b></label><div class="vrsta" style="flex-wrap:nowrap"><input class="pis" id="id" autocomplete="off"><button class="gumb">Dodaj</button></div></form><ul class="ideje" id="li" style="margin-top:16px"></ul>';$('#id').focus();
    const dodaj=()=>{const x=$('#id').value.trim();if(x&&!L.some(y=>cist(y)==cist(x))){L.push(x);$('#li').insertAdjacentHTML('beforeend',`<li>${esc(x)}</li>`)}$('#id').value=''};
    $('form',I).onsubmit=e=>{e.preventDefault();dodaj()};
    ura=setInterval(()=>{const s=Math.ceil((kon-Date.now())/1e3);if(s>0){$('#cs').textContent=s+' s';return}clearInterval(ura);dodaj();
      I.innerHTML=`<p class="velika">${L.length}</p><p><b>Fluentnost</b> je število zamisli, torej ${L.length}. Presodi še:</p><ul><li><b>Fleksibilnost:</b> v koliko različnih skupin sodijo (orodje, nakit, igra, umetnost …)?</li><li><b>Originalnost:</b> katere zamisli ne bi imel skoraj nihče drug?</li><li><b>Primernost:</b> bi zamisel res delovala?</li></ul><ul class="ideje">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button class="gumb" id="z">Poskusi znova</button>`;$('#z').onclick=()=>POSKUSI.kamnine(I)},250)};
}};

// ---------- svetla in temna različica ----------
// Dokler ne izbereš z gumbom, stran sledi nastavitvi naprave.
const sistem=matchMedia('(prefers-color-scheme:dark)'),koren=document.documentElement;
const temna=()=>koren.dataset.theme?koren.dataset.theme=='dark':sistem.matches;
const gumbTema=()=>{const t=temna(),n=t?'Vklopi svetlo različico':'Vklopi temno različico',g=$('#tema');g.classList.toggle('jetemna',t);g.setAttribute('aria-label',n);g.title=n};
$('#tema').onclick=()=>{const t=temna()?'light':'dark';koren.dataset.theme=t;try{localStorage.setItem('psi-tema',t)}catch(e){}gumbTema()};
sistem.addEventListener('change',gumbTema);
new MutationObserver(gumbTema).observe(koren,{attributes:true,attributeFilter:['data-theme']});
gumbTema();

// ---------- usmerjanje ----------
const NAV=[['domov','Domov'],['poglavja','Poglavja'],['kartice','Kartice'],['kviz','Kviz'],['vaje','Vaje'],['izpit','Izpit']];
function pot(prvic){
  clearInterval(ura);casi.forEach(clearTimeout);casi=[];tipke=null;G.onclick=G.oninput=G.onchange=null;
  const h=location.hash.slice(1)||'domov',del=h[0]=='p'&&h[1]=='-'?'poglavja':h[0]=='v'&&h[1]=='-'?'vaje':h;
  $('#nav').innerHTML=NAV.map(([a,t])=>`<a href="#${a}"${a==del?' aria-current="page"':''}>${t}</a>`).join('');
  scrollTo(0,0);
  if(h.startsWith('p-'))poglavje(h.slice(2));else if(h.startsWith('v-'))vaja(h.slice(2));else(({poglavja,kartice,kviz,vaje,izpit:izpiti})[h]||domov)();
  if(prvic!==true)G.focus({preventScroll:true});
}
addEventListener('hashchange',pot);
addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/TEXTAREA|INPUT/.test(e.target.tagName))tipke?.(e)});
pot(true);
}
