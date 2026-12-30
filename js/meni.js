// Lasten spustni meni za izbiro poglavja. Gumb ima id in value kot navaden select in ob izbiri sproži change.
const izbPog=(id,x='',vsa='Vsa poglavja')=>{const M=[['',vsa],...POGLAVJA.map(p=>[p.id,p.t])],t=M.find(m=>m[0]==x)||M[0];
  return`<div class="meni"><button type="button" id="${id}" class="mg" value="${t[0]}" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-l"><span>${t[1]}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button><ul id="${id}-l" role="listbox" aria-label="Poglavja" hidden>${M.map((m,i)=>`<li role="option" id="${id}-${i}" data-v="${m[0]}" aria-selected="${m==t}">${m[1]}</li>`).join('')}</ul></div>`};
{
let crke='',cas=0;
const seznam=b=>b.nextElementSibling,moz=b=>[...seznam(b).children],odprt=b=>b.getAttribute('aria-expanded')=='true';
const oznaci=(b,i)=>{const L=moz(b);i=Math.max(0,Math.min(L.length-1,i));L.forEach((x,j)=>x.classList.toggle('akt',j==i));b.setAttribute('aria-activedescendant',L[i].id);
  // premaknemo samo seznam, ne cele strani
  const u=seznam(b),o=L[i];if(o.offsetTop<u.scrollTop)u.scrollTop=o.offsetTop-8;else if(o.offsetTop+o.offsetHeight>u.scrollTop+u.clientHeight)u.scrollTop=o.offsetTop+o.offsetHeight-u.clientHeight+8};
const zapri=b=>{b.setAttribute('aria-expanded',false);b.removeAttribute('aria-activedescendant');seznam(b).hidden=true};
const odpri=b=>{const u=seznam(b),r=b.getBoundingClientRect(),pod=innerHeight-r.bottom-(innerWidth<=760?70:12),nad=r.top-12,gor=pod<260&&nad>pod;
  u.hidden=false;u.classList.toggle('gor',gor);u.style.maxHeight=Math.min(420,Math.max(150,(gor?nad:pod)-8))+'px';b.setAttribute('aria-expanded',true);oznaci(b,moz(b).findIndex(x=>x.getAttribute('aria-selected')=='true'))};
const izberi=(b,li)=>{const nov=b.value!=li.dataset.v;b.value=li.dataset.v;b.querySelector('span').textContent=li.textContent;moz(b).forEach(x=>x.setAttribute('aria-selected',x==li));zapri(b);b.focus({preventScroll:true});
  if(nov){const id=b.id;b.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById(id)?.focus({preventScroll:true})}};
addEventListener('click',e=>{const m=e.target.closest?.('.meni');document.querySelectorAll('.mg[aria-expanded=true]').forEach(b=>{if(b.parentElement!=m)zapri(b)});if(!m)return;
  const b=m.querySelector('.mg'),li=e.target.closest('li');if(li)izberi(b,li);else if(e.target.closest('.mg'))odprt(b)?zapri(b):odpri(b)});
addEventListener('pointermove',e=>{const li=e.target.closest?.('.meni li');if(!li||e.pointerType!='mouse'||li.classList.contains('akt'))return;
  const b=li.closest('.meni').querySelector('.mg');moz(b).forEach(x=>x.classList.toggle('akt',x==li));b.setAttribute('aria-activedescendant',li.id)});
// klik na seznam ne sme vzeti fokusa gumbu, sicer bi se meni zaprl pred izbiro
addEventListener('mousedown',e=>{if(e.target.closest?.('.meni ul'))e.preventDefault()});
addEventListener('focusout',e=>{const m=e.target.closest?.('.meni');if(m&&e.relatedTarget&&!m.contains(e.relatedTarget))zapri(m.querySelector('.mg'))});
addEventListener('keydown',e=>{const b=e.target.closest?.('.mg'),k=e.key;if(!b||e.ctrlKey||e.metaKey||e.altKey||k=='Tab')return;
  // bližnjice kartic in kviza med izbiranjem ne delujejo
  e.stopImmediatePropagation();const L=moz(b),i=L.findIndex(x=>x.classList.contains('akt'));
  if(!odprt(b)){if(['ArrowDown','ArrowUp','Enter',' '].includes(k)){e.preventDefault();odpri(b)}return}
  if(k=='Escape'){e.preventDefault();zapri(b)}
  else if(k=='Enter'||k==' '){e.preventDefault();izberi(b,L[i])}
  else if(k=='ArrowDown'||k=='ArrowUp'||k=='Home'||k=='End'){e.preventDefault();oznaci(b,k=='Home'?0:k=='End'?L.length-1:i+(k=='ArrowDown'?1:-1))}
  else if(k.length==1){const n=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');crke=Date.now()-cas>700?k:crke+k;cas=Date.now();const j=L.findIndex(x=>n(x.textContent).startsWith(n(crke)));if(j>=0)oznaci(b,j)}});
}
