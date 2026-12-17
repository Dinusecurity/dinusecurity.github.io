{
/* nav */
const navw=document.getElementById('navw'),menu=document.getElementById('menu'),links=document.getElementById('links');
const onScroll=()=>navw.classList.toggle('stuck',scrollY>8);addEventListener('scroll',onScroll,{passive:true});onScroll();
const setMenu=o=>{menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Tutup menu':'Buka menu');links.classList.toggle('open',o)};
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
links.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){setMenu(false);menu.focus()}});
const navA=[...links.querySelectorAll('a')];
const spy=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)navA.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
['top','tentang','roadmap','program','lab','riset','konten','tim','faq','gabung'].forEach(id=>spy.observe(document.getElementById(id)));

/* program */
const IC={grup:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="21" r="9"/><path d="M17 54C17 44 24 38 32 38C40 38 47 44 47 54"/><circle cx="13" cy="27" r="6"/><circle cx="51" cy="27" r="6"/><path d="M6 47C6 41 9 37 14 37M58 47C58 41 55 37 50 37"/></g></svg>',lokasi:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 58C32 58 13 40 13 26A19 19 0 0 1 51 26C51 40 32 58 32 58Z"/><circle cx="32" cy="26" r="7" fill="currentColor"/></g></svg>',terminal:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="52" height="44" rx="7"/><path d="M16 26L24 32L16 38"/><path d="M30 40H45" stroke="currentColor"/></g></svg>',berita:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 10H45V51A5 5 0 0 0 50 56H14A5 5 0 0 1 9 51Z"/><path d="M45 22H55V51A5 5 0 0 1 50 56"/><rect x="16" y="27" width="11" height="11" rx="2" fill="currentColor" stroke="none"/><path d="M17 18H37M33 29H37M33 37H37M17 46H37"/></g></svg>',piala:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9H44V26A12 12 0 0 1 20 26Z"/><path d="M20 14H11V19A9 9 0 0 0 20 28M44 14H53V19A9 9 0 0 1 44 28"/><path d="M32 38V48M25 48H39M21 56H43"/><path d="M32 15.5 L33.65 19.73 L38.18 19.99 L34.66 22.87 L35.82 27.26 L32 24.8 L28.18 27.26 L29.34 22.87 L25.82 19.99 L30.35 19.73Z" fill="currentColor" stroke="none"/></g></svg>',medali:'<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 6L28 24M43 6L36 24"/><circle cx="32" cy="40" r="17"/><path d="M32 32 L34.17 37.51 L40.08 37.87 L35.52 41.64 L37 47.38 L32 44.2 L27 47.38 L28.48 41.64 L23.92 37.87 L29.83 37.51Z" fill="currentColor" stroke="none"/></g></svg>'};
const steps=[
 {n:'Sharing session',d:'Diskusi rutin bersama praktisi.',a:['Lihat kabarnya','#konten'],c:[
  ['grup','Semarang Cyber Security','Komunitas mitra','Kolaborasi'],
  ['grup','Jogja Cyber Security','Komunitas mitra','Kolaborasi'],
  ['lokasi','Moment Coffee & Space','11 Desember 2026, 20+ peserta','Sesi terakhir']]},
 {n:'Latihan CTF',d:'Asah skill lewat tantangan nyata.',a:['Buka GitHub','https://github.com/Dinusecurity'],c:[
  ['terminal','Final-Wreck-IT-7.0','Attack & Defense','Repo'],
  ['terminal','polriCTF-2026','github.com/Dinusecurity','Repo'],
  ['terminal','WMS-CTF','github.com/Dinusecurity','Repo']]},
 {n:'Konten edukasi',d:'Tips keamanan siber di feed kami.',a:['Buka Instagram','https://instagram.com/dinusec'],c:[
  ['berita','Kenali DINUSEC','Profil komunitas','Feed'],
  ['berita','Program kami','Program komunitas','Feed'],
  ['berita','Learn. Research. Secure.','Nilai kami','Feed']]},
 {n:'Tim kompetisi',d:'Bertanding di lomba keamanan siber.',a:['Lihat prestasi','#konten'],c:[
  ['piala','Lomba bug bounty BMKG','HMKG ke-79, Agustus 2026','Juara III'],
  ['medali','GEMASTIK XIX','Oktober 2026, BINUS University','Finalis'],
  ['medali','PORSIMAPTAR XXVI','Oktober 2026, Akpol Semarang','Finalis'],
  ['medali','CTF WRECK-IT 7.0','Agustus 2026, Poltek SSN','6 besar']]}
];
const pad2=n=>String(n).padStart(2,'0');
const copies=document.getElementById('progCopies'),stops=document.getElementById('steps'),strip=document.getElementById('progStrip');
const bk=document.getElementById('bk'),nx=document.getElementById('nx');
copies.innerHTML=steps.map((s,i)=>`<div class="prog-copy" id="pc${i}"><span class="cnt">${pad2(i+1)}/${pad2(steps.length)}</span><h3>${s.n}</h3><p>${s.d}</p><a class="btn o" href="${s.a[1]}"${s.a[1][0]==='#'?'':' rel="noopener"'}>${s.a[0]}</a></div>`).join('');
stops.innerHTML=steps.map((s,i)=>`<button role="tab" id="st${i}" aria-controls="pc${i}" aria-label="${s.n}"></button>`).join('');
strip.innerHTML=steps.map((s,i)=>`<div class="prog-panel" data-i="${i}"><svg class="wires" aria-hidden="true"></svg><div class="cards">${s.c.map(([ic,t,sub,tag])=>`<div class="pcard"><span class="tile">${IC[ic]}</span><span class="tx"><b>${t}</b><small>${sub}</small></span><span class="tag">${tag}</span><i class="node"></i></div>`).join('')}</div></div>`).join('');
const btns=[...stops.children],cps=[...copies.children],panels=[...strip.children];let cur=0,pinOn=false;
function pick(i,focus){
 cur=i;
 btns.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});
 cps.forEach((c,j)=>c.classList.toggle('on',j===i));
 panels.forEach((p,j)=>{p.toggleAttribute('inert',j!==i);p.classList.toggle('live',j<=i)});
 bk.disabled=i===0;nx.disabled=i===steps.length-1;
 if(!pinOn)strip.style.setProperty('--x',i);
 if(focus)btns[i].focus();
}
/* garis kartu ke rel */
function wires(){
 panels.forEach((p,i)=>{
  const svg=p.querySelector('.wires'),r=p.getBoundingClientRect(),W=p.offsetWidth,H=p.offsetHeight,yc=H/2;
  const sc=r.width/W||1,cards=[...p.querySelectorAll('.pcard')];
  if(!W||!cards.length||getComputedStyle(svg).display==='none'){svg.innerHTML='';return}
  const x0=(cards[0].getBoundingClientRect().right-r.left)/sc,xm=Math.min(x0+W*.3,W-24),dx=xm-x0;
  const line=(d,delay)=>`<path d="${d}"/><path class="pulse" pathLength="100" style="animation-delay:${delay}s" d="${d}"/>`;
  let h=i?line(`M0 ${yc}H${x0-8}`,-1.2):'';
  cards.forEach((c,k)=>{const cr=c.getBoundingClientRect(),y=(cr.top+cr.height/2-r.top)/sc;
   h+=line(`M${x0} ${y}C${x0+dx*.55} ${y} ${xm-dx*.55} ${yc} ${xm} ${yc}`,-k*.45)});
  h+=line(`M${xm} ${yc}H${W+2}`,-.6)+`<circle cx="${xm}" cy="${yc}" r="5"/>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=h;
 });
}
new ResizeObserver(wires).observe(strip);document.fonts.ready.then(wires);
/* pindah program */
const goStep=(i,focus)=>{i=Math.max(0,Math.min(steps.length-1,i));if(pinOn){scrollToY(stopY(i));if(focus)btns[i].focus()}else pick(i,focus)};
bk.addEventListener('click',()=>goStep(cur-1));nx.addEventListener('click',()=>goStep(cur+1));
btns.forEach((b,i)=>b.addEventListener('click',()=>goStep(i)));
stops.addEventListener('keydown',e=>{const i=btns.indexOf(document.activeElement);if(i<0)return;
 const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
 if(k){e.preventDefault();goStep((i+k+steps.length)%steps.length,true)}
 else if(e.key==='Home'){e.preventDefault();goStep(0,true)}else if(e.key==='End'){e.preventDefault();goStep(steps.length-1,true)}});
pick(0);

/* bagian menempel: hero dan program */
const mq=matchMedia('(min-width: 900px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
const root=document.documentElement,heroS=document.getElementById('heroScroller'),heroP=document.getElementById('heroPin');
const pathS=document.getElementById('program'),pathP=pathS.querySelector('.path-pin');
let raf=0,hp=0,pp=0,snapT=0,tween=0;
const navH=()=>navw.offsetHeight;
const prog=(s,p)=>{const r=s.getBoundingClientRect(),tot=r.height-p.offsetHeight;return tot>0?Math.min(1,Math.max(0,(navH()-r.top)/tot)):0};

const HERO_N=3;
const stopAt=(s,p,i,n)=>s.getBoundingClientRect().top+scrollY-navH()+(s.offsetHeight-p.offsetHeight)*i/n;
function stopY(i){return stopAt(pathS,pathP,i,steps.length-1)}
function scrollToY(y){
 cancelAnimationFrame(tween);const y0=scrollY,d=y-y0,t0=performance.now();
 const st=t=>{const k=Math.min(1,(t-t0)/460);scrollTo({top:y0+d*(1-(1-k)**3),behavior:'instant'});tween=k<1?requestAnimationFrame(st):0};
 tween=requestAnimationFrame(st);
}
const stopTween=()=>{if(tween){cancelAnimationFrame(tween);tween=0}};
['wheel','touchstart'].forEach(ev=>addEventListener(ev,stopTween,{passive:true}));
function tick(){
 raf=0;if(!pinOn)return;
 const ht=prog(heroS,heroP),pt=prog(pathS,pathP);
 hp+=(ht-hp)*.25;if(Math.abs(ht-hp)<5e-4)hp=ht;
 pp+=(pt-pp)*.22;if(Math.abs(pt-pp)<5e-4)pp=pt;
 heroP.style.setProperty('--p',hp.toFixed(4));heroP.dataset.stage=Math.round(hp*HERO_N);
 strip.style.setProperty('--x',(pp*(steps.length-1)).toFixed(4));
 const a=Math.round(pp*(steps.length-1));if(a!==cur)pick(a);
 if(hp!==ht||pp!==pt)raf=requestAnimationFrame(tick);
}
const kick=()=>{raf||=requestAnimationFrame(tick)};
function snap(){
 if(!pinOn||tween)return;
 for(const [s,p,n] of [[heroS,heroP,HERO_N],[pathS,pathP,steps.length-1]]){
  const v=prog(s,p);if(v<=0||v>=1)continue;
  const y=stopAt(s,p,Math.round(v*n),n);if(Math.abs(y-scrollY)>2)scrollToY(y);return;
 }
}
addEventListener('scroll',()=>{kick();clearTimeout(snapT);if(!tween)snapT=setTimeout(snap,280)},{passive:true});
function setPin(){
 root.style.setProperty('--nav-h',navH()+'px');
 pinOn=mq.matches;root.classList.toggle('pin',pinOn);
 if(!pinOn){heroP.style.removeProperty('--p');heroP.dataset.stage=0;pick(cur)}
 hp=prog(heroS,heroP);pp=prog(pathS,pathP);kick();
}
mq.addEventListener('change',setPin);addEventListener('resize',()=>{root.style.setProperty('--nav-h',navH()+'px');kick()});setPin();

/* konten */
const mark='assets/img/logo-horizontal-putih.webp';
/* sumber: Instagram @dinusec */
const cv=[
 {k:'Juara III',h:'Juara III lomba bug bounty BMKG',m:'HMKG ke-79, Agustus 2026\nBMKG, Jakarta',p:'Anggota DINUSEC meraih Juara III pada Lomba Cyber Security (Bug Bounty) yang diselenggarakan BMKG dalam rangka HMKG ke-79.'},
 {k:'Internasional',h:'Positive Hack Camp 2026',m:'Dua minggu\nMoskow, Rusia',p:'Anggota DINUSEC mengikuti kamp keamanan siber internasional dari Positive Technologies dan Positive Education: bug bounty, network attack, binary exploit, hingga attack-defense.'},
 {k:'SMT Program',h:'Onsite training di Korea',m:'Security Manpower Training\nKorea Selatan',p:'Anggota DINUSEC lolos SMT Program Indonesia, pelatihan keamanan siber yang didukung KISIA dan NSHC, dengan praktik langsung dan kunjungan perusahaan di Korea.'},
 {k:'Kolaborasi',h:'Sharing session',m:'11 Desember 2026\nMoment Coffee & Space, 20+ peserta',p:'Belajar bareng Semarang Cyber Security dan Jogja Cyber Security, membedah Bypassing Air-Gap Network using USB Rubber Ducky.'},
 {k:'Finalis nasional',h:'Finalis PORSIMAPTAR XXVI',m:'30 Oktober 2026\nAkpol, Semarang',p:'Terpilih sebagai salah satu tim finalis nasional cabang Cyber Security Competition pada PORSIMAPTAR XXVI yang diselenggarakan Akademi Kepolisian.'},
 {k:'Finalis nasional',h:'Tim DOSCOM Zero Day Scholars',m:'GEMASTIK XIX, 10-13 Oktober 2026\nBINUS University',p:'Melangkah ke babak final GEMASTIK XIX kategori Keamanan Siber, bersaing dengan tim terbaik dari perguruan tinggi di seluruh Indonesia.'},
 {k:'Top 6 final',h:'Tim REQ NAMA TEAM',m:'CTF WRECK-IT 7.0, 5 Agustus 2026\nPoltek SSN',p:'Menembus babak final CTF WRECK-IT 7.0 di Politeknik Siber dan Sandi Negara dan menempati posisi 6 besar. Finalnya berformat Attack & Defense.'}
];
const rail=document.getElementById('covers'),prev=document.getElementById('prev'),next=document.getElementById('next');
rail.innerHTML=cv.map(c=>`<article><div class="cv"><span class="k">${c.k}</span><img src="${mark}" alt=""><h3>${c.h}</h3><div class="m">${c.m}</div></div><p>${c.p}</p></article>`).join('');
const items=[...rail.children];
const idx=()=>{const l=rail.getBoundingClientRect().left;let b=0,d=1e9;items.forEach((a,i)=>{const x=Math.abs(a.getBoundingClientRect().left-l-parseFloat(getComputedStyle(rail).scrollPaddingInlineStart||0));if(x<d){d=x;b=i}});return b};
const go=d=>{const i=Math.max(0,Math.min(items.length-1,idx()+d));items[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest',inline:'start'})};
const upd=()=>{prev.disabled=rail.scrollLeft<4;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4};
prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
rail.addEventListener('scroll',upd,{passive:true});
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
const ro=new ResizeObserver(upd);ro.observe(rail);upd();

/* efek scroll (.fx) */
if(matchMedia('(prefers-reduced-motion: no-preference)').matches){
 root.classList.add('fx');
 const clamp01=v=>Math.min(1,Math.max(0,v));
 /* masuk sekali */
 const seen=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;el.classList.add('seen');seen.unobserve(el);
  if(el.classList.contains('g3'))setTimeout(()=>el.classList.add('ready'),1500)}),{rootMargin:'0px 0px -10% 0px',threshold:.06});
 document.querySelectorAll('.head,.prog-head,.rail-head,.about,.g3,.rows,.faq,.covers').forEach(el=>{[...el.children].forEach((c,i)=>c.style.setProperty('--i',i));seen.observe(el)});

 /* progres scroll per elemen */
 const at=(el,a,b)=>clamp01((innerHeight*a-el.getBoundingClientRect().top)/(innerHeight*(a-b)));
 const visi=document.querySelector('.card.hi p'),road=document.querySelector('.road'),cta=document.querySelector('.cta-box');
 let words=[];
 if(visi){visi.innerHTML=visi.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(' ');words=[...visi.children]}
 const steps4=road?[...road.children]:[];
 /* tim: zig-zag */
 const zw=document.querySelector('.zigwrap'),ppl=zw?[...zw.querySelectorAll('.people li')]:[];
 let zig=null;
 function zigBuild(){
  if(!ppl.length)return;
  let svg=zw.querySelector('svg.zig');
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','zig');svg.setAttribute('aria-hidden','true');zw.prepend(svg)}
  const W=zw.offsetWidth,H=zw.offsetHeight;
  const pts=ppl.map(li=>[li.offsetLeft+li.offsetWidth/2<W/2?li.offsetLeft+li.offsetWidth:li.offsetLeft,li.offsetTop+li.offsetHeight/2]);
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),L=cum[cum.length-1];
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<path class="base" d="${d}"/><path class="live" d="${d}" style="stroke-dasharray:${L};stroke-dashoffset:${L}"/>`+pts.map(p=>`<circle class="nd" cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('')+'<circle class="hd" r="7" style="opacity:0"/>';
  zig={pts,cum,L,live:svg.querySelector('.live'),hd:svg.querySelector('.hd'),nds:[...svg.querySelectorAll('.nd')]};
 }
 const timS=document.getElementById('tim'),timP=timS&&timS.querySelector('.tim-pin');
 if(timS)timS.style.setProperty('--tim-n',ppl.length);
 function zigScrub(){
  if(!zig)return;
  const {pts,cum,L}=zig,n=pts.length,pinned=pinOn&&timP;
  let len=0,y=0;
  if(pinned)len=clamp01(prog(timS,timP)/.9)*L; 
  else{y=innerHeight*.78-zw.getBoundingClientRect().top; 
   if(y>=pts[n-1][1])len=L;
   else if(y>pts[0][1])for(let i=0;i<n-1;i++)if(y<pts[i+1][1]){len=cum[i]+(y-pts[i][1])/(pts[i+1][1]-pts[i][1])*(cum[i+1]-cum[i]);break}}
  let i=0;while(i<n-2&&cum[i+1]<len)i++;
  const f=cum[i+1]>cum[i]?Math.min(1,(len-cum[i])/(cum[i+1]-cum[i])):0;
  zig.live.style.strokeDashoffset=L-len;
  zig.hd.setAttribute('cx',pts[i][0]+f*(pts[i+1][0]-pts[i][0]));zig.hd.setAttribute('cy',pts[i][1]+f*(pts[i+1][1]-pts[i][1]));
  zig.hd.style.opacity=len>0&&len<L?1:0;
  ppl.forEach((li,k)=>{li.classList.toggle('on',pinned?len>=cum[k]-1:y>=pts[k][1]-li.offsetHeight*.4);zig.nds[k].classList.toggle('on',len>=cum[k]-1&&(pinned||y>=pts[k][1]))});
 }
 if(zw){zigBuild();new ResizeObserver(()=>{zigBuild();zigScrub()}).observe(zw)}
 function scrub(){
  if(visi){const n=at(visi,.88,.38)*words.length;words.forEach((w,i)=>w.classList.toggle('on',i<n))}
  if(road){const v=at(road,.82,.4);road.style.setProperty('--sp',v.toFixed(4));steps4.forEach((li,i)=>li.classList.toggle('lit',v>=(i+.12)/steps4.length))}
  if(cta)cta.style.setProperty('--sp',at(cta,1,.5).toFixed(4));
  zigScrub();
 }
 let sraf=0;const kickFx=()=>{sraf||=requestAnimationFrame(()=>{sraf=0;scrub()})};
 addEventListener('scroll',kickFx,{passive:true});addEventListener('resize',kickFx);scrub();

 /* lab: tilt */
 if(matchMedia('(hover: hover) and (pointer: fine)').matches)document.querySelectorAll('.g3 .card').forEach(c=>{
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   c.style.setProperty('--ry',((x-.5)*13).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y)*11).toFixed(2)+'deg');
   c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%')});
  c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
 });

 /* riset: scramble */
 const GL='<>/\\[]{}#$%&*+=_-';
 document.querySelectorAll('.rows li').forEach(li=>{const b=li.querySelector('b'),txt=b.textContent;let id=0;
  li.addEventListener('mouseenter',()=>{cancelAnimationFrame(id);const t0=performance.now();
   const run=t=>{const k=Math.min(1,(t-t0)/520),n=Math.floor(k*txt.length);
    b.textContent=txt.slice(0,n)+[...txt.slice(n)].map(ch=>ch===' '?' ':GL[Math.random()*GL.length|0]).join('');
    if(k<1)id=requestAnimationFrame(run);else b.textContent=txt};
   id=requestAnimationFrame(run)});
  li.addEventListener('mouseleave',()=>{cancelAnimationFrame(id);b.textContent=txt});
 });
}
}
