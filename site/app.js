(async()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CAT={sauna:'Sauna',bath:'Bathhouse',pool:'Pool',beach:'Beach',hotel:'Hotel day pass',boat:'Hot tub or sauna boat',gym:'Gym or YMCA'};
const WHO={all:'All genders',women:'Women only',men:'Men only',sep:'Separate wet areas for women and men',private:'Private booking, your own group'};
const g=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON={sauna:g('<path d="M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 4 1-2 2-5 1-9z"/>'),bath:g('<path d="M3 13h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM8 9c-2-2 2-3 0-6M13 9c-2-2 2-3 0-6"/>'),pool:g('<path d="M2 14c3-3 5 3 8 0s5 3 8 0l4 0M2 20c3-3 5 3 8 0s5 3 8 0l4 0M8 10V5a2 2 0 0 1 4 0M16 10V5"/>'),hotel:g('<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7 11.5h.01"/>'),boat:g('<path d="M3 14h18l-3 6H6zM8 10c-2-2 2-3 0-6M13 10c-2-2 2-3 0-6"/>'),gym:g('<path d="M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11"/>'),beach:g('<path d="M3 12a9 9 0 0 1 18 0zM12 12v9M7 21h10"/>')};
// Turns a record from data/places.json into the compact shape used below.
const DAYS=['sun','mon','tue','wed','thu','fri','sat'];
const CATEGORY={sauna:'sauna',bathhouse:'bath',pool:'pool',beach:'beach',hotel:'hotel',boat:'boat',gym:'gym'};
const ACCESS={'all-genders':'all','women-only':'women','men-only':'men','separate-areas':'sep',private:'private',unknown:''};
const toHour=s=>{const[h,m]=s.split(':').map(Number);return h+m/60};
const fromRecord=r=>{
 const d={id:r.id,n:r.name,c:CATEGORY[r.category],z:r.area,ad:r.address,la:r.lat,lo:r.lng,dr:r.driveMinutes,ferry:r.ferry,
  p:r.price,pt:r.priceText,ps:r.priceLabel,from:r.priceFrom,
  h:r.hours?DAYS.map(k=>r.hours[k]?r.hours[k].map(toHour):null):null,hrs:r.hoursText,gl:r.hoursSource==='google',
  w:ACCESS[r.access],wt:r.accessNote,wo:r.womenOnlyTimes,suit:r.swimwear,age:r.ageRule,
  heat:r.sauna,cold:r.coldPlunge,cw:r.coldPlungeNote,season:r.season,u:r.url,lk:r.urlLabel,note:r.notes,
  off:r.status!=='open',shut:r.status==='closed',soon:r.status==='coming-soon'};
 d.t=new Set(r.tags);if(d.heat)d.t.add('heat');if(d.cold)d.t.add('cold');if(d.age&&d.age.startsWith('18'))d.t.add('adult');
 return d;
};
const res=await fetch('data/places.json');
if(!res.ok)throw new Error('Could not load places.json: '+res.status);
const D=(await res.json()).map(fromRecord);
const day=d=>!d.off&&d.h?d.h[now()[0]]:null,has=v=>d=>d.t.has(v);
// and:1 means a place must match every ticked box; otherwise any ticked box in the group will do.
const F=[
{k:'type',n:'Type of place',o:[['floating','Floating sauna',,'sauna'],['shoresauna','Beach, lakeside or outdoor sauna',,'sauna'],['suite','Private sauna suite',,'sauna'],['studio','Sauna and plunge studio',,'sauna'],['korean','Korean spa',,'bath'],['banya','Russian banya',,'bath'],['dayspa','Soaking spa',,'bath'],['club','Gay men’s bathhouse',,'bath'],['inpool','Indoor pool',,'pool'],['outpool','Outdoor pool',,'pool'],['hpass','Hotel pool day pass',,'hotel'],['ymca','YMCA with a pool',,'gym'],['gym','Gym with a sauna',,'gym'],['tubboat','Hot tub or sauna boat',,'boat'],['lake','Lake beach',,'beach'],['salt','Saltwater beach',,'beach']]},
{k:'has',n:'Must have',and:1,s:'Places must match every box you tick',o:[['heat','Sauna'],['wood','Wood-fired sauna'],['steam','Steam room'],['cold','Cold plunge or open-water dip'],['hot','Hot tub or warm soaking pool'],['float','Float tank'],['laps','Lap swimming'],['slide','Water slide'],['lazy','Lazy river'],['dive','Diving board or swim platform'],['guard','Summer lifeguards'],['play','Playground'],['food','Food on site'],['towels','Towels included'],['social','Shared social sessions'],['adult','Adults only (18+)']]},
{k:'drive',n:'Drive from downtown Seattle',s:'Rough estimates in light traffic',o:[['20','20 minutes or less',d=>d.dr<=20],['40','21 to 40 minutes',d=>d.dr>20&&d.dr<=40],['60','41 to 60 minutes',d=>d.dr>40]]},
{k:'who',n:'Who it’s for',o:[['all','All genders together',d=>d.w=='all'],['women','Women-only venue',d=>d.w=='women'],['wtimes','Women-only swim times',d=>d.wo],['men','Men-only venue',d=>d.w=='men'],['sep','Separate pools for women and men',d=>d.w=='sep'],['private','Private booking for your group',d=>d.w=='private']]},
{k:'suit',n:'Swimwear',o:[['req','Swimsuit required or expected',d=>/^(Required|Swimwear|Swimsuit)/.test(d.suit)],['opt','Clothing optional',d=>/^Clothing optional/.test(d.suit)],['nude','No swimsuits in the pools',d=>/^(No swimsuits|Nude)/.test(d.suit)],['ask','Private, towel or ask first',d=>/^(Private|Towel|Ask)/.test(d.suit)]]},
{k:'price',n:'Price for one adult',s:'Uses the lowest listed price',o:[['0','Free',d=>d.p===0],['10','Under $10',d=>d.p>0&&d.p<10],['30','$10 to $30',d=>d.p>=10&&d.p<=30],['50','$31 to $50',d=>d.p>30&&d.p<=50],['75','$51 to $75',d=>d.p>50&&d.p<=75],['99','Over $75',d=>d.p>75],['na','Price not listed',d=>d.p==null]]},
{k:'when',n:'Open times',and:1,s:'Leaves out places whose hours vary by session',o:[['open','Open now',d=>!d.off&&isOpen(d)],['today','Open today',d=>!!day(d)],['early','Opens by 8am today',d=>{const x=day(d);return!!x&&x[0]<=8}],['late','Open past 9pm today',d=>{const x=day(d);return!!x&&x[1]>21}]]},
{k:'season',n:'Season',o:[['in','In season now',d=>!d.off],['off','Off season or closed for now',d=>!!d.off&&!d.soon],['soon','Opening soon',d=>!!d.soon]]},
{k:'zone',n:'Neighborhood or city',o:['Ballard','Green Lake','North and northeast Seattle','Fremont, Wallingford and Lake Union','Queen Anne and Magnolia','Downtown, Capitol Hill and Central District','Madison Park and Madrona','Southeast Seattle','West Seattle','White Center','Kirkland','Redmond','Bellevue','Mercer Island','Newcastle','Issaquah','North Bend','Renton','Tukwila','SeaTac','Des Moines','Lynnwood','Mountlake Terrace','Shoreline','Edmonds','Everett and Snohomish','Federal Way','Tacoma, Lakewood and Fife','Bainbridge Island','Olalla'].map(z=>[z,z,d=>d.z==z])},
{k:'mine',n:'My list',o:[['fav','Saved places',d=>fav.includes(d.id)]]}];
F.forEach(g=>g.o.forEach(o=>o[2]=o[2]||has(o[0])));
const KEY='soakmap1';let S={sel:{},q:'',sort:'name'},fav=[];
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');fav=Array.isArray(o.fav)?o.fav:[]}catch(e){}
const hd=window.claude?.hot?.data;if(hd?.S)S={sel:hd.S.sel||{},q:hd.S.q||'',sort:hd.S.sort||'name'};
try{window.claude?.hot?.snapshot?.(()=>({S}))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({fav}))}catch(e){}};
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),+p.hour+p.minute/60]};
const t=v=>{if(v==24||v==0)return'midnight';if(v==12)return'noon';const h=Math.floor(v),m=Math.round((v-h)*60);return(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?'am':'pm')};
const all24=d=>d.h&&d.h.every(x=>x&&x[0]==0&&x[1]==24);
const isOpen=d=>{if(!d.h)return null;const[w,h]=now(),x=d.h[w];return!!x&&h>=x[0]&&h<x[1]};
const stat=d=>{if(d.soon)return'<span class="no">Opening early 2027</span>';if(d.shut)return'<span class="no">Closed for repairs</span>';if(d.off)return`<span class="no">${d.c=='beach'?'No lifeguards now':'Closed for the season'}</span>`;if(!d.h)return'Hours vary';if(all24(d))return'<span class="yes">Open 24 hours</span>';const[w,h]=now(),x=d.h[w];if(isOpen(d))return`<span class="yes">Open until ${t(x[1])}</span>`;if(x&&h<x[0])return`<span class="no">Opens ${t(x[0])}</span>`;return`<span class="no">Closed ${x?'now':'today'}</span>`};
const week=d=>{if(!d.h)return esc(d.hrs);if(all24(d))return'Open 24 hours';const N=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],o=[1,2,3,4,5,6,0],r=[];for(const i of o){const s=d.h[i]?t(d.h[i][0])+'–'+t(d.h[i][1]):'Closed',l=r.at(-1);if(l&&l.s==s)l.b=N[i];else r.push({a:N[i],b:N[i],s})}return r.map(x=>(r.length==1?'Daily':x.a==x.b?x.a:x.a+'–'+x.b)+' '+x.s).join('<br>')+(d.gl?'<br><span class="src">Google listing</span>':'')};
const short=d=>d.ps?d.ps:d.p==null?'Ask':d.p==0?'Free':(d.pt.startsWith('About')?'~':'')+'$'+(d.p%1?d.p.toFixed(2):d.p)+(d.from?'+':'');
const whoS=d=>d.wo?'All genders + women-only times':d.w=='sep'?'Separate pools':d.w=='private'?'Private':WHO[d.w]||'Ask who is welcome';
const sel=k=>S.sel[k]||[];
const inG=(d,g,v)=>!v.length||(g.and?v.every(x=>g.o.find(o=>o[0]==x)?.[2](d)):v.some(x=>g.o.find(o=>o[0]==x)?.[2](d)));
const inQ=d=>{const q=S.q.trim().toLowerCase();return!q||(d.n+' '+d.ad+' '+d.z+' '+d.note+' '+CAT[d.c]).toLowerCase().includes(q)};
const hit=d=>inQ(d)&&F.every(g=>inG(d,g,sel(g.k)));
const active=()=>F.flatMap(g=>sel(g.k).map(v=>[g.k,v,g.o.find(o=>o[0]==v)?.[1]]));

let map,marks={},cur=null;
if(window.L){
 map=L.map('map',{renderer:L.svg({padding:.6}),zoomControl:false,attributionControl:false,minZoom:8,maxZoom:16,zoomSnap:.25,maxBounds:[[46.9,-123.1],[48.3,-121.4]],maxBoundsViscosity:.8});
 L.control.zoom({position:'topright'}).addTo(map);
 const col=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
 const base=[['rd','--rd',1],['hwy','--rd',2.2],['fwy','--fwy',2.6],['water','--water',0]].map(([k,v,w])=>[L.geoJSON(GEO[k],{interactive:false,style:{color:col(v),weight:w,fill:!w,fillColor:col(v),fillOpacity:1,stroke:!!w}}).addTo(map),v]);
 // Bridges: freeways are drawn again, thinner, over the water.
 base.push([L.geoJSON(GEO.fwy,{interactive:false,style:{color:col('--fwy'),weight:1.8}}).addTo(map),'--fwy']);
 const paint=()=>base.forEach(([l,v])=>l.setStyle({color:col(v),fillColor:col(v)}));
 const themeObs=new MutationObserver(paint);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paint);
 const T=[['Seattle',47.6062,-122.335,7],['Bellevue',47.6101,-122.18,9],['Kirkland',47.69,-122.19,11],['Redmond',47.674,-122.121,10.5],['Renton',47.48,-122.215,10.5],['Tacoma',47.245,-122.45,8],['Everett',47.979,-122.17,8.5],['Bremerton',47.565,-122.64,9],['Issaquah',47.53,-122.03,10.5],['SeaTac',47.45,-122.32,11],['Lynnwood',47.833,-122.315,10],['Federal Way',47.325,-122.335,10],['Shoreline',47.756,-122.342,11],['Ballard',47.672,-122.386,12],['West Seattle',47.56,-122.386,11],['Capitol Hill',47.623,-122.318,13],['Green Lake',47.6775,-122.3385,12],['Mercer Island',47.565,-122.23,11.5],['Burien',47.47,-122.347,11],['Kent',47.381,-122.235,10],['Fremont',47.653,-122.352,13],['Magnolia',47.65,-122.401,13],['Vashon',47.43,-122.465,10.5],['Puget Sound',47.66,-122.45,9.5,1],['Lake Washington',47.645,-122.255,11,1],['Lake Sammamish',47.605,-122.092,11.5,1],['Lake Union',47.6385,-122.3335,13.5,1]].map(([n,a,o,z,w])=>({z,m:L.marker([a,o],{interactive:false,keyboard:false,zIndexOffset:-1000,icon:L.divIcon({className:'lbl'+(w?' w':''),html:`<span>${n}</span>`})})}));
 const lab=()=>T.forEach(x=>map.getZoom()>=x.z?x.m.addTo(map):x.m.remove());const far=()=>$('#map').classList.toggle('far',map.getZoom()<9.5);map.on('zoomend',lab);map.on('zoomend',far);
 D.forEach(d=>{const m=marks[d.id]=L.marker([d.la,d.lo],{title:d.n,alt:d.n,riseOnHover:true,icon:L.divIcon({className:'pin'+(d.off?' off':''),html:ICON[d.c]})});m.on('add',()=>{const e=m.getElement();e.style.setProperty('--c',`var(--${d.c})`);e.classList.toggle('on',cur==d.id)});m.on('click',()=>show(d.id))});
 map.fitBounds([[47.50,-122.43],[47.725,-122.16]]);lab();far();
 const zb=$('#zoomto');L.DomEvent.disableClickPropagation(zb);const wide=()=>map.getZoom()<9.5;const zl=()=>zb.textContent=wide()?'Seattle area':'Whole region';map.on('zoomend',zl);zl();zb.onclick=()=>map.fitBounds(wide()?[[47.50,-122.43],[47.725,-122.16]]:[[47.13,-122.62],[48.06,-122.0]],{animate:false});
 const sizeObs=new ResizeObserver(()=>map.invalidateSize({pan:false}));sizeObs.observe($('#map'));
}else $('#map').textContent='The map could not load. The list still works.';

function draw(fit){
 const r=D.filter(hit).sort((a,b)=>S.sort=='price'?(a.p??1e4)-(b.p??1e4)||a.n.localeCompare(b.n):a.n.localeCompare(b.n));
 $('#ul').innerHTML=r.map(d=>`<li><button data-id="${d.id}" style="--c:var(--${d.c})"><span class="d">${ICON[d.c]}</span><b>${esc(d.n)}</b><span class="p">${short(d)}</span><small>${stat(d)} · ${whoS(d)}</small></button></li>`).join('');
 $('#count').textContent=r.length+(r.length==1?' place':' places');$('#empty').hidden=!!r.length;
 const A=active();$('#reset').hidden=!(A.length||S.q);
 $('#fopen').textContent='Filters'+(A.length?` (${A.length})`:'');$('#pdone').textContent='Show '+r.length+(r.length==1?' place':' places');
 $('#chips').innerHTML=A.filter(a=>a[1]!='open'&&a[1]!='fav').map(a=>`<button data-g="${a[0]}" data-v="${esc(a[1])}" aria-label="Remove ${esc(a[2])}">${esc(a[2])} <span aria-hidden="true">×</span></button>`).join('');
 $$('input[data-g]').forEach(i=>i.checked=sel(i.dataset.g).includes(i.dataset.v));
 F.forEach(g=>{const base=D.filter(d=>inQ(d)&&F.every(x=>x==g||inG(d,x,sel(x.k))));g.o.forEach((o,i)=>{const n=base.filter(d=>g.and?inG(d,g,[...sel(g.k),o[0]]):o[2](d)).length,l=$(`#l-${g.k}-${i}`);l.querySelector('em').textContent=n;l.classList.toggle('zero',!n)})});
 $('#sort').value=S.sort;if($('#q').value!==S.q)$('#q').value=S.q;
 if(map){const ids=new Set(r.map(d=>d.id));D.forEach(d=>ids.has(d.id)?marks[d.id].addTo(map):marks[d.id].remove());if(fit&&r.length)map.fitBounds(r.map(d=>[d.la,d.lo]),{padding:[36,36],maxZoom:13,animate:false})}
}
let back=0;
function show(id){
 if(!cur)back=$('main').scrollTop;
 const d=D.find(x=>x.id==id);cur=id;for(const[p,b]of[['#more','#mopen'],['#panel','#fopen']]){$(p).hidden=true;$(b).setAttribute('aria-expanded',false)}Object.entries(marks).forEach(([k,m])=>m.getElement()?.classList.toggle('on',k==id));
 const row=(a,b)=>b?`<dt>${a}</dt><dd>${b}</dd>`:'',sv=fav.includes(id);
 $('#card').innerHTML=`<div class="top"><button class="btn" id="close">Back to list</button><button class="btn" id="save" aria-pressed="${sv}">${sv?'Saved':'Save'}</button></div>
 <h2 tabindex="-1" style="margin-top:14px">${esc(d.n)}</h2><div>${CAT[d.c]} · ${stat(d)}</div>
 <dl>${row('Price',esc(d.pt))}${row('Hours',week(d))}${row('Who',esc(d.wt||WHO[d.w]))}${row('Age',d.age)}${row('Swimwear',esc(d.suit))}${row('Sauna',d.heat?'Yes':d.c=='pool'?'None listed':'')}${row('Cold plunge',esc(d.cw||''))}${row('Drive','About '+(d.dr<60?d.dr+' min':(Math.floor(d.dr/60)+' hr '+(d.dr%60?d.dr%60+' min':'')).trim())+' from downtown Seattle'+(d.ferry?', including a ferry':''))}${row('Hike and road',esc(d.gt||''))}${row('Season',esc(d.season||''))}${row('Address',esc(d.ad))}</dl>
 <p>${esc(d.note)}</p><div class="acts"><a class="btn go" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.n+', '+d.ad)}" target="_blank" rel="noopener">Directions</a>${d.u?`<a class="btn" href="${d.u}" target="_blank" rel="noopener">${d.lk||'Official site'}</a>`:''}</div>`;
 $('#card').hidden=false;$('#list').hidden=true;$('main').scrollTop=0;$('#card h2').focus({preventScroll:true});
 if(map)map.setView([d.la,d.lo],Math.max(map.getZoom(),12.5),{animate:false});
 $('#close').onclick=()=>{cur=null;$('#card').hidden=true;$('#list').hidden=false;$$('.pin.on').forEach(e=>e.classList.remove('on'));draw();$('main').scrollTop=back};
 $('#save').onclick=e=>{fav=fav.includes(id)?fav.filter(x=>x!=id):[...fav,id];save();const s=fav.includes(id);e.target.textContent=s?'Saved':'Save';e.target.setAttribute('aria-pressed',s)};
}
const list=()=>{if(cur)$('#close').click()};
const tog=(k,v)=>{S.sel={...S.sel,[k]:sel(k).includes(v)?sel(k).filter(x=>x!=v):[...sel(k),v]};list();draw(1)};
$('#groups').innerHTML=F.map(g=>`<fieldset><legend>${g.n}${g.s?`<small>${g.s}</small>`:''}</legend><div class="opts">${g.o.map((o,i)=>`<label id="l-${g.k}-${i}"><input type="checkbox" id="f-${g.k}-${i}" data-g="${g.k}" data-v="${esc(o[0])}">${o[3]?`<i style="--c:var(--${o[3]})"></i>`:''}<span>${o[1]}</span><em></em></label>`).join('')}</div></fieldset>`).join('');
$$('input[data-g]').forEach(i=>i.onchange=()=>tog(i.dataset.g,i.dataset.v));
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b)tog(b.dataset.g,b.dataset.v)};
const mpane=o=>{$('#more').hidden=!o;$('#mopen').setAttribute('aria-expanded',o);if(o){$('#panel').hidden=true;$('#fopen').setAttribute('aria-expanded',false);$('#more').scrollTop=0}};
$('#mopen').onclick=()=>mpane($('#more').hidden);$('#mdone').onclick=()=>{mpane(false);$('#mopen').focus()};
const pane=o=>{if(o)mpane(false);$('#panel').hidden=!o;$('#fopen').setAttribute('aria-expanded',o);$('#fopen').focus()};
$('#fopen').onclick=()=>pane($('#panel').hidden);$('#pdone').onclick=()=>{pane(false);draw(1)};
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('#panel').hidden)pane(false);else mpane(false)}});
$('#pclear').onclick=()=>{S={...S,sel:{},q:''};draw(1)};
$('#sort').onchange=e=>{S.sort=e.target.value;draw()};
$('#q').oninput=e=>{list();S.q=e.target.value;draw(1)};
$('#reset').onclick=$('#pclear').onclick;
$('#ul').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.id)};
draw();
})().catch(e=>{console.error(e);document.querySelector('#count').textContent='The places could not load. Reload to try again.'});
