/* P10W EVO2 setup — application logic. Needs the data scripts (js/data/*.js, js/i18n/fr.js) loaded first. */
/* ===================================================================== */
const F={}, SEC_OF={};
SECTIONS.forEach(s=>s.fields.forEach(f=>{ if(!f.id) return; f.sec=s; if(BOUNDS[f.id]){if(f.min==null) f.min=BOUNDS[f.id][0]; if(f.max==null&&BOUNDS[f.id][1]!=null) f.max=BOUNDS[f.id][1];} if(FIELD_FIGS[f.id]){f.figs=FIELD_FIGS[f.id];} f.zone=f.zone||s.zone; F[f.id]=f; SEC_OF[f.id]=s;
  if(f.other) F[f.id+'_o']={id:f.id+'_o',l:f.l+' (other)',t:'text',sec:s,zone:f.zone,child:true}; }));

const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let lang=LS.get('p10wevo2.lang',/^fr/i.test(navigator.language||'')?'fr':'en');
const L=(en,fr)=>lang==='fr'?fr:en;
const T=x=>{const r=lang==='fr'&&x!=null&&FR[x]!=null?FR[x]:x; return lang==='fr'&&typeof r==='string'?r.replace(/(\d)\.(\d)/g,'$1,$2'):r;};
/* number shown with the decimal separator of the current language */
const dec=(x,d)=>Number(x).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d});
const lbl=f=>f.child?T(F[f.id.replace(/_o$/,'')].l)+L(' (other)',' (autre)'):T(f.l);
function translateStatic(){
  document.querySelectorAll('[data-fr]').forEach(e=>{if(e._en==null) e._en=e.innerHTML; e.innerHTML=lang==='fr'?e.dataset.fr:e._en;});
  ['header.top','#aside','#dLib','#dSheet'].forEach(sel=>{const root=$(sel); if(!root) return;
    const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n;
    while((n=tw.nextNode())){ if(n.parentElement.closest('[data-fr]')) continue; if(n._en==null) n._en=n.nodeValue; const k=n._en.trim(); if(k) n.nodeValue=n._en.replace(k,T(k)); }
    root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(e=>{e._enA=e._enA||{};
      ['title','placeholder','aria-label'].forEach(a=>{if(!e.hasAttribute(a)) return; if(e._enA[a]==null) e._enA[a]=e.getAttribute(a); e.setAttribute(a,T(e._enA[a]));});});
  });
}
const KEY='p10wevo2.state.v2', LIB='p10wevo2.lib', TH='p10wevo2.theme';
const clone=o=>JSON.parse(JSON.stringify(o||{}));
/* data migration: the Roche sheet listed the front lower arm pivot twice (flap1/flap2) — merged into flap1 */
const mig=o=>{if(!o||typeof o!=='object') return o;
  if('flap2' in o){if(o.flap2==='hard') o.flap1='hard'; delete o.flap2;}
  /* free-text 'ESC setup' replaced by numeric boost / turbo */
  if('esc_setup' in o){const v=String(o.esc_setup||'').trim(); if(/blink/i.test(v)){if(o.esc_boost==null) o.esc_boost='0'; if(o.esc_turbo==null) o.esc_turbo='0';}
    else if(v) o.memo=(o.memo?o.memo+'\n':'')+'ESC setup: '+v; delete o.esc_setup;}
  /* pivot ball spacers: only the front one is kept (manual p.2), synced with the side link position */
  if('pb_rr' in o){const v=String(o.pb_rr==null?'':o.pb_rr).trim(); if(v!=='') o.memo=(o.memo?o.memo+'\n':'')+'Pivot ball spacer RR: '+v+' mm'; delete o.pb_rr;}
  {const n=parseFloat(o.pb_fr); if(o.link_pos&&isNaN(n)) o.pb_fr={up:'0',flat:'1',down:'2'}[o.link_pos]||'';
   else if(!o.link_pos&&!isNaN(n)) o.link_pos=n<1?'up':n===1?'flat':'down';}
  /* total weight is now computed from chassis + battery + body */
  if('weight' in o){const v=String(o.weight==null?'':o.weight).trim(); if(v!=='') o.memo=(o.memo?o.memo+'\n':'')+'Total weight: '+v+' g'; delete o.weight;}
  return o;};
let state=LS.get(KEY,null);
if(!state||!state.cur) state={cur:clone(KIT),base:clone(KIT),baseName:KIT_NAME,baseAt:Date.now()};
mig(state.cur); mig(state.base); LS.set(LIB,LS.get(LIB,[]).map(e=>(mig(e.data),e)));

const $=(s,r=document)=>r.querySelector(s);
const el=(tag,cls,html)=>{const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>{const n=parseFloat(v);return isNaN(n)?null:n};
const fmtN=n=>(Math.round(n*1000)/1000).toString();

/* ---------- value helpers ---------- */
function norm(f,v){
  if(v==null||v==='') return '';
  if(f.t==='num'||f.t==='oil'){const n=num(v);return n==null?'':String(n)}
  if(f.t==='bands'){return Array.isArray(v)&&v.some(Boolean)?v.map(b=>b?1:0).join(''):''}
  if(f.t==='multi'){return Array.isArray(v)&&v.length?v.slice().sort().join(','):''}
  return String(v).trim();
}
function optOf(f,v){return f.opts.find(o=>o.v===v)}
function ordIdx(f,v){const list=f.opts.filter(o=>!o.x);return list.findIndex(o=>o.v===v)}
function cover(v){return Array.isArray(v)?v.filter(Boolean).length/v.length:0}
function fmt(f,v){
  const n=norm(f,v); if(n==='') return '—';
  if(f.t==='opt'){const o=optOf(f,n); if(!o) return n; let s=o.l==='▸'?L('Step ','Cran ')+(f.opts.indexOf(o)+1):T(o.l); if(o.s) s+=' ('+T(o.s)+')'; if(o.v==='other'&&state.cur[f.id+'_o']) s+=': '+state.cur[f.id+'_o']; return s;}
  if(f.t==='num'||f.t==='oil') return Number(n).toLocaleString(lang)+(f.unit?' '+T(f.unit):'');
  if(f.t==='bands') return Math.round(cover(v)*100)+L('% coverage','% de couverture');
  if(f.t==='multi') return v.includes('0')?T('Deck removed'):L('Screws ','Vis ')+v.slice().sort().join('-');
  return n.length>40?n.slice(0,40)+'…':n;
}
const mcount=v=>Array.isArray(v)?(v.includes('0')?0:v.length):0;
const add=(a,b,k=1)=>{for(const m in b) a[m]=(a[m]||0)+b[m]*k; return a;};

/* delta vector + explanation for one field */
function analyse(f,b,c){
  const nb=norm(f,b), nc=norm(f,c);
  let fx=null, text=null;
  if(f.t==='opt'){
    if(f.ord&&f.fx){const ib=ordIdx(f,nb), ic=ordIdx(f,nc);
      if(ib>=0&&ic>=0){fx=add({},f.fx,ic-ib); text=ic>ib?f.more:f.less;}
      else if(ic<0&&nc) text='Custom option — no modelled effect.';
    } else {const ob=optOf(f,nb), oc=optOf(f,nc);
      if(ob&&oc){fx=add(add({},oc.fx||{}),ob.fx||{},-1); text=oc.d||null;}
      else if(oc) text=oc.d||null;
    }
  } else if(f.t==='multi'&&f.fx){
    if(nb!==''&&nc!==''){const d=mcount(c)-mcount(b); fx=add({},f.fx,d); text=d>0?f.more:d<0?f.less:'Same number of screws, different positions — changes where the deck flexes.';}
  } else if((f.t==='num'||f.t==='oil'||f.t==='bands')&&f.fx){
    let d=null;
    if(f.t==='num'){const x=num(nb),y=num(nc); if(x!=null&&y!=null) d=(y-x)/(f.per||1);}
    else if(f.t==='oil'){const x=num(nb),y=num(nc); if(x>0&&y>0) d=Math.log2(y/x);}
    else d=cover(c)-cover(b);
    if(d!=null){fx=add({},f.fx,d); text=d>0?f.more:f.less;}
  }
  if(!text){
    if(nb===''&&nc!=='') text='Value entered — no baseline value to compare against.';
    else if(nc==='') text='Value cleared.';
    else text=f.info||'Recorded change (no modelled handling effect).';
  }
  if(fx) for(const k in fx) if(Math.abs(fx[k])<0.05) delete fx[k];
  return {fx,text};
}

/* ---------- rendering the form ---------- */
const main=$('#main');
/* The page always opens with every section expanded and every diagram shown; folding only lasts
   for the visit. Drop the fold state older versions saved in the browser. */
['p10wevo2.collapsed','p10wevo2.figsOpen'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
let collapsed=new Set();
function setCollapsed(id,on,label=true){const c=$('#sec-'+id); if(!c) return; on?collapsed.add(id):collapsed.delete(id);
  c.classList.toggle('collapsed',on); c.querySelector('header').setAttribute('aria-expanded',String(!on)); relayout();
  if(label) cardsLabel();}
const cardsLabel=()=>{const b=$('#bCards .mt'); if(b) b.textContent=collapsed.size<SECTIONS.length?L('Fold all sections','Replier toutes les sections'):L('Expand all sections','Déplier toutes les sections');};
function renderForm(){ main.innerHTML='';
SECTIONS.forEach(s=>{
  const card=el('section','card'+(s.wide?' wide':'')+(collapsed.has(s.id)?' collapsed':'')); card.id='sec-'+s.id;
  const h=el('header'), hd=el('div','hd'); hd.append(el('h2',null,esc(T(s.title))), Object.assign(el('div','csum'),{id:'cs-'+s.id})); h.append(hd);
  const bd=el('span','badge'); bd.id='bd-'+s.id; h.append(bd);
  h.insertAdjacentHTML('beforeend','<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');
  h.tabIndex=0; h.setAttribute('role','button'); h.setAttribute('aria-expanded',String(!collapsed.has(s.id)));
  h.title=L('Fold / unfold this section','Replier / déplier cette section');
  h.onclick=()=>setCollapsed(s.id,!collapsed.has(s.id));
  h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault(); h.click();}};
  card.append(h);
  const grid=el('div','fields');
  s.fields.forEach(f=>{
    if(f.sub){grid.append(el('div','subhead',esc(T(f.sub))));return;}
    if(f.id==='rollout') return; /* rendered inside the fdr tile */
    if(f.host) return; /* rendered inside its host field */
    if(f.id==='fdr'){const w=el('div','field full gtile'), top=el('div','gtop');
      ['fdr','rollout'].forEach(id=>{const g=F[id], b=el('div','gsub'); b.id='f-'+id; b.dataset.id=id; b.append(el('div','lbl',esc(T(g.l)))); b.append(control(g));
        b.addEventListener('mouseenter',()=>showHelp(id)); top.append(b);});
      const tb=el('div','rotab'); tb.id='ro-tab'; w.append(top,tb); {const t2=el('span','tbtns'); t2.append(sheetBtn('fdr')); w.append(t2);} grid.append(w); return;}
    const w=el('div','field'+(f.cls?' '+f.cls:'')+(f.t==='area'?' full':'')+(f.t==='bands'?' span2':'')+(f.t==='opt'&&(f.opts.length>2||f.opts.some(o=>o.s)||f.other)?' segwide':'')); w.dataset.id=f.id; w.id='f-'+f.id;
    const isDiv=['opt','bands','calc','multi'].includes(f.t);
    const lab=el(isDiv?'div':'label',isDiv?'lbl':null,'<span>'+esc(T(f.l))+(f.unit?' <span class="unit">('+esc(T(f.unit))+')</span>':'')+'</span>');
    if(lab.tagName==='LABEL') lab.htmlFor='i-'+f.id;
    w.append(lab); w.append(control(f)); w.append(el('div','was'));
    if(f.figs){const d=figBlock(f.figs), fb=el('button','figbtn','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18L3 3z"/><path d="M7 17h5l-5-5z"/></svg>p.'+[...new Set(f.figs.map(k=>FIGS[k].ref))].join(','));
      fb.type='button'; fb.title=L('Show diagram from the manual','Afficher le schéma du manuel'); fb.setAttribute('aria-expanded',String(d.open));
      fb.onclick=()=>{d.open=!d.open;}; d.addEventListener('toggle',()=>fb.setAttribute('aria-expanded',String(d.open)));
      w.classList.add('hasfig'); w.append(fb,d);}
    {const has=!!sheetBoxes()[f.id], fb=w.querySelector(':scope>.figbtn'); if(has||fb){const tb=el('span','tbtns'); if(has){tb.append(sheetBtn(f.id)); w.classList.add('hassh');} if(fb) tb.append(fb); w.append(tb);}}
    w.addEventListener('mouseenter',()=>showHelp(f.id)); w.addEventListener('focusin',()=>showHelp(f.id));
    grid.append(w);
  });
  card.append(grid);
  if(s.imgs){const row=el('div','figs'); s.imgs.forEach(g=>{const fig=el('figure','fig'); const im=el('img'); im.src=g.src; im.alt=g.alt; im.loading='lazy'; if(g.w) im.style.maxWidth=g.w+'px'; fig.append(im); if(g.caption) fig.append(el('figcaption',null,esc(g.caption))); row.append(fig);}); card.append(row);}
  main.append(card);
});
masonry();
}

function zoomFig(k){const g=FIGS[k], d=$('#dFig'); $('#figZ').src=figURL(k); $('#figZ').alt=T(g.alt);
  $('#figZC').textContent=T(g.cap)+' · '+L('Manual p.','Manuel p.')+g.ref; d.showModal();}
/* Pinterest-style layout: each card spans as many 1px rows as its height + the gap */
let masonryRO=null, mCols=0, mAssign=new Map(), relayout=()=>{};
/* Stable masonry: each card gets a column once (greedy, on expanded heights) and keeps it;
   folding/unfolding only moves the cards below it in the same column. Columns are reassigned
   only when the number of columns changes or the form is re-rendered. */
function masonry(){if(!('ResizeObserver' in window)) return; main.classList.add('masonry');
  const cards=()=>[...main.querySelectorAll(':scope>.card')];
  /* number of columns worked out like auto-fill does (width + gap) ÷ (min column + gap), from --colmin set next to each
     grid-template-columns rule; reading the computed track list instead would also count the implicit tracks that cards
     still placed in a vanished column create (e.g. after turning a phone back to portrait) */
  const ncols=()=>{const cs=getComputedStyle(main), g=parseFloat(cs.columnGap)||18, m=parseFloat(cs.getPropertyValue('--colmin'))||440;
    return Math.max(1,Math.floor((main.clientWidth+g)/(m+g)));};
  const gap=()=>parseFloat(getComputedStyle(main).columnGap)||18;
  const span=(c,n)=>c.id==='sec-power'&&n>1?{s:1,e:n}:c.id==='sec-mass'&&n>1?{s:n,e:n+1}:c.classList.contains('wide')?{s:1,e:n+1}:null;
  const assign=n=>{mCols=n; mAssign=new Map(); const cs=cards(), g=gap(), fold=cs.filter(c=>c.classList.contains('collapsed'));
    cs.forEach(c=>{const a=span(c,n); c.style.gridColumn=a?a.s+' / '+a.e:'span 1';});
    fold.forEach(c=>c.classList.remove('collapsed'));
    const hs=new Map(cs.map(c=>[c,c.getBoundingClientRect().height]));
    fold.forEach(c=>c.classList.add('collapsed'));
    const H=Array(n).fill(0); let pTop=0;
    cs.forEach(c=>{const h=hs.get(c)+g; let a=span(c,n), top;
      if(!a){let i=0; H.forEach((x,k)=>{if(x<H[i]-1) i=k;}); a={s:i+1,e:i+2}; top=H[i];}
      else if(c.id==='sec-mass'&&n>1) top=pTop; else top=Math.max(...H);
      if(c.id==='sec-power') pTop=top;
      for(let k=a.s-1;k<a.e-1;k++) H[k]=top+h; mAssign.set(c,a);});};
  const layout=()=>{const n=ncols(); if(n!==mCols||cards().some(c=>!mAssign.has(c))) assign(n);
    const g=gap(), cs=cards(), H=Array(mCols).fill(0); let pTop=0;
    cs.forEach(c=>{const a=mAssign.get(c); c.style.gridColumn=a.s+' / '+a.e;});
    cs.forEach(c=>{const a=mAssign.get(c), h=Math.ceil(c.getBoundingClientRect().height+g);
      let top=c.id==='sec-mass'&&mCols>1?pTop:Math.max(...H.slice(a.s-1,a.e-1));
      if(c.id==='sec-power'&&mCols>1) top=Math.max(...H), pTop=top;
      const rs=String(top+1), re='span '+h; if(c.style.gridRowStart!==rs) c.style.gridRowStart=rs; if(c.style.gridRowEnd!==re) c.style.gridRowEnd=re;
      for(let k=a.s-1;k<a.e-1;k++) H[k]=Math.max(H[k],top+h);});};
  if(masonryRO) masonryRO.disconnect(); mCols=0;
  let tm=0; masonryRO=new ResizeObserver(()=>{if(!tm) tm=setTimeout(()=>{tm=0; layout();},0);});
  cards().forEach(c=>masonryRO.observe(c)); masonryRO.observe(main);
  /* explicit triggers too: the resize notification alone is not always delivered */
  relayout=()=>{layout(); if(!tm) tm=setTimeout(()=>{tm=0; layout();},120);};
  layout();}
addEventListener('resize',()=>relayout());
document.addEventListener('toggle',e=>{if(e.target.closest&&e.target.closest('main')) relayout();},true);
document.addEventListener('load',e=>{if(e.target.tagName==='IMG'&&e.target.closest('main')) relayout();},true);
function figBlock(keys){
  const d=el('details','figd'); d.open=figsOpen;
  d.append(el('summary',null,L('Diagram · Manual p.','Schéma · Manuel p.')+[...new Set(keys.map(k=>FIGS[k].ref))].join(', ')));
  const row=el('div','figs');
  keys.forEach(k=>{const g=FIGS[k], fig=el('figure','fig'), im=el('img'); im.src=figURL(k); im.alt=T(g.alt); im.decoding='async'; im.style.maxWidth=g.w+'px';
    im.title=L('Enlarge','Agrandir'); im.onclick=()=>zoomFig(k);
    fig.append(im); fig.append(el('figcaption',null,esc(T(g.cap)))); row.append(fig);});
  d.append(row); return d;
}
function control(f){
  if(f.t==='opt'){
    const wrap=el('div'); const seg=el('div','seg'); seg.setAttribute('role','group'); seg.setAttribute('aria-label',T(f.l));
    f.opts.forEach(o=>{const b=el('button',null,esc(T(o.l))+(o.s?'<small>'+esc(T(o.s))+'</small>':'')); b.type='button'; b.dataset.v=o.v;
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>set(f.id, norm(f,state.cur[f.id])===o.v?'':o.v); seg.append(b);});
    wrap.append(seg);
    Object.values(F).filter(g=>g.host===f.id).forEach(g=>{const r=el('div','hostsub'), lb=el('label',null,esc(T(g.l))+' <span class="unit">('+esc(T(g.unit))+')</span>');
      lb.htmlFor='i-'+g.id; r.append(lb,control(g)); r.addEventListener('mouseenter',()=>showHelp(g.id)); r.addEventListener('focusin',e=>{e.stopPropagation(); showHelp(g.id);}); wrap.append(r);});
    if(f.other){const t=el('input','other'); t.type='text'; t.placeholder=L('Other spec…','Autre réf…'); t.id='i-'+f.id+'_o'; t.oninput=()=>set(f.id+'_o',t.value); wrap.append(t);}
    return wrap;
  }
  if(f.t==='num'||f.t==='oil'){
    const w=el('div','num'); const i=el('input'); i.type='number'; i.id='i-'+f.id; i.step=f.t==='oil'?'any':(f.step||'any'); i.inputMode='decimal';
    const dn=el('button',null,'−'), up=el('button',null,'+'); dn.type=up.type='button'; dn.tabIndex=up.tabIndex=-1;
    dn.setAttribute('aria-label',L('Decrease ','Diminuer ')+T(f.l)); up.setAttribute('aria-label',L('Increase ','Augmenter ')+T(f.l));
    const bump=dir=>{let v=num(state.cur[f.id]);
      if(f.t==='oil'){ if(v==null) v=dir>0?1000:1000; else { const L=OIL_LADDER; v=dir>0?(L.find(x=>x>v+1e-9)??v):([...L].reverse().find(x=>x<v-1e-9)??v);} }
      else { const st=f.step||1; v=v==null?(f.min>0?f.min:0):Math.round((v+dir*st)/st)*st; v=parseFloat(v.toFixed(4)); }
      if(f.min!=null&&v<f.min) v=f.min; if(f.max!=null&&v>f.max) v=f.max;
      set(f.id,String(v)); i.value=v; };
    dn.onclick=()=>bump(-1); up.onclick=()=>bump(1);
    if(f.min!=null) i.min=f.min; if(f.max!=null) i.max=f.max;
    i.oninput=()=>{const n=num(i.value); if(i.value!==''&&n!=null){if(f.min!=null&&n<f.min) i.value=f.min; else if(f.max!=null&&n>f.max) i.value=f.max;} set(f.id,i.value);};
    w.append(dn,i,up); return w;
  }
  if(f.t==='multi'){
    const seg=el('div','seg'); seg.setAttribute('role','group'); seg.setAttribute('aria-label',T(f.l));
    f.opts.forEach(o=>{const b=el('button',null,esc(T(o.l))); b.type='button'; b.dataset.v=o.v; b.setAttribute('aria-pressed','false');
      b.onclick=()=>{let v=Array.isArray(state.cur[f.id])?state.cur[f.id].slice():[];
        if(o.x) v=v.includes(o.v)?[]:[o.v]; else {v=v.filter(x=>x!=='0'); v=v.includes(o.v)?v.filter(x=>x!==o.v):[...v,o.v];}
        set(f.id,v);}; seg.append(b);});
    return seg;
  }
  if(f.t==='bands'){
    const w=el('div','bands');
    ['L','R'].forEach((side,ti)=>{const t=el('div','tire'), tb=el('div','tb');
      for(let k=0;k<4;k++){const b=el('button','band'); b.type='button'; const idx=ti*4+k; b.dataset.i=idx; b.setAttribute('aria-label',T(f.l)+' '+(side==='L'?L('left','gauche'):L('right','droite'))+' '+L('stripe ','bande ')+(k+1));
        b.onclick=()=>{const v=Array.isArray(state.cur[f.id])?state.cur[f.id].slice():Array(8).fill(false); v[idx]=!v[idx]; set(f.id,v);}; tb.append(b);}
      t.append(tb,el('small',null,side==='L'?L('Left','Gauche'):L('Right','Droite'))); w.append(t);});
    return w;
  }
  if(f.t==='calc'){const d=el('div','calc','—'); d.id='i-'+f.id;
    if(f.id==='timing_total'){const w=el('div','ro'); const src=el('div','rosrc'); src.id='tt-src'; w.append(d,src); return w;}
    if(f.id==='w_total'){const w=el('div','ro'); const src=el('div','rosrc'); src.id='wt-src'; w.append(d,src); return w;}
    if(f.id==='rollout'){const w=el('div','ro'); const src=el('div','rosrc'); src.id='ro-src'; w.append(d,src); return w;}
    if(f.id==='fdr'){const w=el('div','ro'); w.append(d); return w;}
    return d;}
  if(f.t==='area'){const t=el('textarea'); t.id='i-'+f.id; t.oninput=()=>set(f.id,t.value); return t;}
  const i=el('input'); i.type=f.t==='date'?'date':'text'; i.id='i-'+f.id; i.oninput=()=>set(f.id,i.value); return i;
}

function syncControls(){
  Object.values(F).forEach(f=>{
    const v=state.cur[f.id];
    if(f.child){const i=$('#i-'+f.id); if(i) i.value=v||''; return;}
    const w=$('#f-'+(f.host||f.id)); if(!w) return;
    if(f.t==='multi') w.querySelectorAll('.seg button').forEach(b=>{const on=Array.isArray(v)&&v.includes(b.dataset.v); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);});
    else if(f.t==='opt') w.querySelectorAll('.seg button').forEach(b=>{const on=b.dataset.v===norm(f,v); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);});
    else if(f.t==='bands') w.querySelectorAll('.band').forEach(b=>b.classList.toggle('on',!!(Array.isArray(v)&&v[+b.dataset.i])));
    else if(f.t!=='calc'){const i=$('#i-'+f.id); if(i&&document.activeElement!==i) i.value=v==null?'':v;}
  });
}

/* ---------- state updates ---------- */
let saveT;
function set(id,v){state.cur[id]=v; const f=F[id];
  if(id==='link_pos'){const c=state.cur; c.pb_fr=v===''?'':v==='down'?(num(c.pb_fr)>1?c.pb_fr:'2'):({up:'0',flat:'1'}[v]??c.pb_fr);}
  if(id==='pb_fr'){const n=num(v); if(n!=null) state.cur.link_pos=n<1?'up':n===1?'flat':'down'; syncControls();}
  if(f&&['opt','bands','multi'].includes(f.t)) syncControls();
  update(); showHelp(f&&f.child?id.replace(/_o$/,''):id);
  clearTimeout(saveT); saveT=setTimeout(()=>LS.set(KEY,state),250);
}

function gearing(s){const p=num(s.pinion), sp=num(s.spur), d=num(s.r_dia);
  const fdr=p&&sp?sp/p:null; const ro=fdr&&d?Math.PI*d/fdr:null; return {fdr,ro};}

function update(){
  const changes=[], total={}, zoneCount={}, secCount={}, secItems={};
  Object.values(F).forEach(f=>{
    if(f.t==='calc') return;
    const b=state.base[f.id], c=state.cur[f.id];
    if(norm(f,b)===norm(f,c)) {const w=$('#f-'+f.id); if(w) w.classList.remove('changed'); return;}
    if(f.host&&norm(F[f.host],state.base[f.host])!==norm(F[f.host],state.cur[f.host])) return;
    const a=analyse(f,b,c);
    changes.push({f,b,c,...a}); if(a.fx) add(total,a.fx);
    if(f.zone) zoneCount[f.zone]=(zoneCount[f.zone]||0)+1;
    secCount[f.sec.id]=(secCount[f.sec.id]||0)+1;
    {const pf=f.child?F[f.id.replace(/_o$/,'')]:f.host?F[f.host]:f, li=(secItems[f.sec.id]=secItems[f.sec.id]||[]); if(!li.includes(pf)) li.push(pf);}
    const w=$('#f-'+(f.host||(f.child?f.id.replace(/_o$/,''):f.id))); if(w){w.classList.add('changed'); w.querySelector('.was').textContent=L('was: ','avant : ')+fmt(f,b);}
  });
  // a changed "_o" child should not unmark its parent's was-text; recompute parents
  Object.values(F).forEach(f=>{if(f.child) return; const w=$('#f-'+f.id); if(!w) return;
    if(norm(f,state.base[f.id])!==norm(f,state.cur[f.id])) w.querySelector('.was').textContent=L('was: ','avant : ')+fmt(f,state.base[f.id]);});

  SECTIONS.forEach(s=>{const bd=$('#bd-'+s.id), n=secCount[s.id]||0; bd.textContent=n; bd.classList.toggle('on',n>0); bd.closest('.card').classList.toggle('mod',n>0);
    const nb=$('#nb-'+s.id); if(nb){nb.textContent=n; nb.classList.toggle('on',n>0);}
    const cs=$('#cs-'+s.id); if(cs){const li=secItems[s.id]||[];
      cs.innerHTML=n?'<b>'+n+(n===1?L(' change',' modif'):L(' changes',' modifs'))+'</b> · '+li.map(f=>esc(T(f.l).replace(/\s*\(.*$/,''))+' '+esc(fmt(f,state.cur[f.id]))).join(' · ')
        :esc(L('Same as baseline','Identique à la référence')); cs.title=cs.textContent;}});
  $('#cnt').textContent=changes.length+(changes.length===1?L(' change',' modif'):L(' changes',' modifs'));

  // metrics
  const mwrap=$('#metrics'); mwrap.innerHTML='';
  METRICS.forEach(m=>{const v=total[m.k]||0, cl=v>0.05?'p':v<-0.05?'n':''; const pct=Math.min(Math.abs(v),4)/4*50;
    const r=el('div','mrow'); r.innerHTML=`<span>${T(m.l)}</span><div class="mtrack"><div class="mfill ${cl}" style="left:${v>=0?50:50-pct}%;width:${pct}%"></div></div><span class="mval ${cl}">${Math.abs(v)<0.05?'0':(v>0?'+':'')+dec(v,1)}</span>`; mwrap.append(r);});

  // balance
  const g=k=>total[k]||0;
  const bal=(0.4*g('E')+0.35*g('M')+0.25*g('X'))-0.6*g('T')-0.35*g('S');
  const pos=50+Math.max(-1,Math.min(1,bal/3))*46;
  $('#mk').style.left=pos+'%'; $('#mk2').style.left=pos+'%';
  const a=Math.abs(bal), mag=a<0.2?null:a<0.8?L('Slight','Léger'):a<1.8?L('Moderate','Net'):L('Strong','Fort');
  $('#balTxt').textContent=!changes.length?L('No changes vs baseline','Aucune modification par rapport à la référence'):!mag?L('Roughly neutral overall','Globalement neutre'):mag+(bal>0?L(' shift toward more steering / freer rear',' glissement vers plus de direction / arrière plus libre'):L(' shift toward more stability / less steering',' glissement vers plus de stabilité / moins de direction'));

  // zones
  document.querySelectorAll('#car .zone').forEach(z=>{const n=zoneCount[z.dataset.zone]||0; z.dataset.heat=n===0?0:n===1?1:n<4?2:3;});
  $('#zlist').innerHTML=Object.entries(ZONES).map(([k,l])=>`<div class="${zoneCount[k]?'on':''}"><span>${T(l)}</span><span>${zoneCount[k]||'·'}</span></div>`).join('');

  // gearing
  const gc=gearing(state.cur), gb=gearing(state.base);
  $('#gF').textContent=gc.fdr?dec(gc.fdr,2):'—'; $('#gR').textContent=gc.ro?dec(gc.ro,1)+' mm':'—';
  $('#gFb').textContent=gb.fdr&&gc.fdr&&Math.abs(gb.fdr-gc.fdr)>1e-6?L(' was ',' avant ')+dec(gb.fdr,2):'';
  $('#gRb').textContent=gb.ro&&gc.ro&&Math.abs(gb.ro-gc.ro)>1e-6?L(' was ',' avant ')+dec(gb.ro,1):'';
  const fd=$('#i-fdr'), ro=$('#i-rollout'); fd.textContent=gc.fdr?dec(gc.fdr,2)+' : 1':'—';
  {const nf=x=>x.toLocaleString(lang,{minimumFractionDigits:1,maximumFractionDigits:1});
   const dpc=gc.ro&&gb.ro&&Math.abs(gc.ro/gb.ro-1)>=0.0005?(gc.ro/gb.ro-1)*100:null;
   ro.innerHTML=gc.ro?nf(gc.ro)+' mm'+(dpc!=null?'<small class="'+(dpc>0?'p':'n')+'">'+(dpc>0?'+':'')+nf(dpc)+' %</small>':''):'—';
   ro.title=gb.ro?L('Baseline: ','Référence : ')+nf(gb.ro)+' mm':'';
   {const db=gb.fdr&&gc.fdr&&Math.abs(gb.fdr-gc.fdr)>1e-6; if(db) fd.insertAdjacentHTML('beforeend','<small class="'+(gc.fdr<gb.fdr?'p':'n')+'">'+L('was ','avant ')+dec(gb.fdr,2)+'</small>');}
   const c=state.cur, it=(id,txt,tt)=>`<button type="button" data-j="${id}" title="${tt}">${txt}</button>`, miss=(id,txt,tt)=>`<button type="button" class="miss" data-j="${id}" title="${tt}">${txt}?</button>`;
   const tP=T('Pinion'), tS=T('Spur'), tD=L('Rear tyre diameter — Tyres section','Diamètre des pneus arrière — section Pneus');
   const parts=[num(c.pinion)?it('pinion',num(c.pinion),tP):miss('pinion',L('Pin.','Pign.'),tP), num(c.spur)?it('spur',num(c.spur),tS):miss('spur',L('Spur','Cour.'),tS),
     num(c.r_dia)?it('r_dia','Ø'+nf(num(c.r_dia)),tD):miss('r_dia','Ø',tD)];
   $('#ro-src').innerHTML='π × '+parts[2]+' × '+parts[0]+' ÷ '+parts[1];
   $('#ro-src').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>jump(b.dataset.j));
   const tb=$('#ro-tab'), p0=num(c.pinion), sp=num(c.spur), dd=num(c.r_dia); tb.innerHTML=''; tb.style.display=p0&&sp&&dd?'':'none';
   if(p0&&sp&&dd){tb.insertAdjacentHTML('beforeend','<div class="cap">'+L('Rollout by pinion (spur ','Rollout selon le pignon (couronne ')+sp+' T)</div>');
     for(let p=p0-3;p<=p0+3;p++){if(p<8) {tb.append(el('span'));continue;} const b=el('button',p===p0?'on':null,p+' T<small>'+nf(Math.PI*dd*p/sp)+'</small>'); b.type='button';
       b.title=L('Set pinion to ','Mettre le pignon à ')+p+' T'; b.onclick=()=>{set('pinion',String(p)); const i=$('#i-pinion'); if(i) i.value=p;}; tb.append(b);}}}
  let gn=L('Enter pinion, spur and rear tyre diameter.','Saisissez le pignon, la couronne et le diamètre des pneus arrière.');
  if(gc.ro&&gb.ro){const d=(gc.ro/gb.ro-1)*100; gn=Math.abs(d)<0.05?L('Rollout unchanged vs baseline.','Développement inchangé par rapport à la référence.'):L('Rollout ','Développement ')+`${d>0?'+':''}${dec(d,1)} % → ${d>0?L('more top speed, less punch, warmer motor','plus de vitesse de pointe, moins de punch, moteur plus chaud'):L('more punch, less top speed, cooler motor','plus de punch, moins de vitesse de pointe, moteur plus frais')}.`;}
  else if(gc.ro) gn=L('Rollout = π × rear diameter ÷ final ratio.','Développement = π × diamètre arrière ÷ rapport final.');
  $('#gNote').textContent=gn;
  {const tot=o=>{const v=[o.timing,o.esc_boost,o.esc_turbo].map(num); return v.every(x=>x==null)?null:v.reduce((a,x)=>a+(x||0),0);};
   const nf=x=>x.toLocaleString(lang,{maximumFractionDigits:1}), tc=tot(state.cur), tb=tot(state.base), c=state.cur;
   const dlt=tc!=null&&tb!=null&&Math.abs(tc-tb)>1e-9?tc-tb:null;
   const ti=$('#i-timing_total'), hot=tc!=null&&tc>90; ti.classList.toggle('hot',hot);
   ti.innerHTML=tc!=null?nf(tc)+' °'+(hot?'<span class="ttw" role="img" aria-label="'+L('Warning','Attention')+'" title="'+L('Total timing above 90° — watch motor temperature','Avance totale au-dessus de 90° — surveillez la température moteur')+'">⚠️</span>':'')+(dlt!=null?'<small class="'+(dlt>0?'p':'n')+'">'+(dlt>0?'+':'')+nf(dlt)+' °</small>':''):'—';
   ti.title=tb!=null?L('Baseline: ','Référence : ')+nf(tb)+' °':'';
   const part=(id,lab)=>num(c[id])!=null?`<button type="button" data-j="${id}" title="${lab}">${nf(num(c[id]))}</button>`:`<button type="button" class="miss" data-j="${id}" title="${lab} — ${L('missing, counts as 0','manquant, compte pour 0')}">?</button>`;
   const ts=$('#tt-src'); ts.innerHTML=part('timing',T('Motor timing'))+' + '+part('esc_boost',T('ESC boost'))+' + '+part('esc_turbo',T('ESC turbo'))+' °';
   ts.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>jump(b.dataset.j));}
  {const ids=['w_chassis','w_batt','w_body'], tot=o=>{const v=ids.map(k=>num(o[k])); return v.every(x=>x==null)?null:v.reduce((a,x)=>a+(x||0),0);};
   const nf=x=>x.toLocaleString(lang,{maximumFractionDigits:1}), wc=tot(state.cur), wb=tot(state.base), c=state.cur;
   const dlt=wc!=null&&wb!=null&&Math.abs(wc-wb)>1e-9?wc-wb:null, wi=$('#i-w_total');
   wi.innerHTML=wc!=null?nf(wc)+' g'+(dlt!=null?'<small>'+(dlt>0?'+':'')+nf(dlt)+' g</small>':''):'—';
   wi.title=wb!=null?L('Baseline: ','Référence : ')+nf(wb)+' g':'';
   const part=id=>{const lab=T(F[id].l); return num(c[id])!=null?`<button type="button" data-j="${id}" title="${lab}">${nf(num(c[id]))}</button>`:`<button type="button" class="miss" data-j="${id}" title="${lab} — ${L('missing, counts as 0','manquant, compte pour 0')}">?</button>`;};
   const ws=$('#wt-src'); ws.innerHTML=ids.map(part).join(' + ')+' g'; ws.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>jump(b.dataset.j));}

  // manual tips
  const tips=manualTips(state.cur), tb=$('#tips');
  tb.parentElement.hidden=!tips.length;
  tb.innerHTML=tips.map(t=>`<li class="${t.ok?'ok':'warn'}" data-id="${t.id}"><span>${t.ok?'✓':'!'}</span>${esc(t.txt)}</li>`).join('');
  tb.querySelectorAll('li').forEach(li=>li.onclick=()=>jump(li.dataset.id));
  // change list
  const ul=$('#chg'); ul.innerHTML='';
  if(!changes.length){ul.innerHTML='<li class="empty" style="cursor:default;border-left-width:1px">'+L('No changes vs baseline. Change any setting to see its effect here.','Aucune modification par rapport à la référence. Modifiez un réglage pour voir son effet ici.')+'</li>';}
  changes.sort((x,y)=>mag2(y.fx)-mag2(x.fx));
  changes.forEach(ch=>{const li=el('li');
    li.innerHTML=`<div class="ct"><b>${esc(lbl(ch.f))}</b>${ch.fx?srcBadge(ch.f):''}<span class="sec">${esc(T(ch.f.sec.title))}</span></div>
      <div class="vals">${esc(fmt(ch.f,ch.b))} → <em>${esc(fmt(ch.f,ch.c))}</em></div>
      <p>${esc(T(ch.text))}</p>${chips(ch.fx)}`;
    li.onclick=()=>jump(ch.f.child?ch.f.id.replace(/_o$/,''):ch.f.id); ul.append(li);});
}
const srcBadge=f=>f.src==='manual'?`<span class="src m" title="${L('From the Roche P10W EVO2 manual','Tiré du manuel Roche P10W EVO2')}">${L('Manual','Manuel')} p.${f.ref}</span>`:f.src==='general'?`<span class="src g" title="${L('Not covered by the manual — general pan-car rule','Non traité par le manuel — règle générale de pan-car')}">${L('General','Général')}</span>`:'';
const mag2=fx=>fx?Object.values(fx).reduce((s,v)=>s+Math.abs(v),0):0;
function chips(fx){if(!fx) return ''; const ks=METRICS.map(m=>m.k).filter(k=>fx[k]); if(!ks.length) return '';
  return '<div class="chips">'+ks.map(k=>`<span class="chip ${fx[k]>0?'p':'n'}">${fx[k]>0?'▲':'▼'} ${T(ML[k])} ${fx[k]>0?'+':''}${dec(fx[k],1)}</span>`).join('')+'</div>';}

function jump(id){const w=$('#f-'+id); if(!w) return; $('#aside').classList.remove('open');
  {const c=w.closest('.card'); if(c&&c.classList.contains('collapsed')) setCollapsed(c.id.slice(4),false);}
  w.scrollIntoView({behavior:'smooth',block:'center'}); w.classList.remove('hl'); void w.offsetWidth; w.classList.add('hl');
  const i=w.querySelector('input,textarea,button'); if(i) setTimeout(()=>i.focus({preventScroll:true}),350);}

/* ---------- field guide ---------- */
let helpId=null;
function showHelp(id){const f=F[id]; if(!f||f.t==='calc'&&id!=='fdr'&&id!=='rollout'&&id!=='timing_total'&&id!=='w_total') return; helpId=id;
  let h=`<div class="ht">${esc(lbl(f))} ${srcBadge(f)}</div>`;
  if(f.info) h+=`<p>${esc(T(f.info))}</p>`;
  const unitTxt=f.t==='multi'?L('per screw added','par vis ajoutée'):f.t==='oil'?L('per doubling of viscosity','par doublement de viscosité'):f.t==='bands'?L('from none to full coverage','de nulle à totale'):f.per?`${L('per','pour')} ${String(f.per).replace('.',L('.',','))} ${T(f.unit)||''}`:L('per step','par cran');
  if(f.more||f.less) h+=`<div class="dir"><i>▲</i><span>${esc(T(f.more)||'')}</span><i>▼</i><span>${esc(T(f.less)||'')}</span></div>`;
  if(f.fx) h+=`<p class="muted" style="margin-top:8px">${L('Modelled effect','Effet modélisé')} ${unitTxt}${L(':',' :')}</p>`+chips(f.fx);
  if(f.t==='opt'&&!f.ord&&f.opts.some(o=>o.d)) h+='<div class="dir">'+f.opts.filter(o=>o.d).map(o=>`<i>•</i><span><b>${esc(T(o.l))}</b> — ${esc(T(o.d).replace(/^[^:]*:\s*/,''))}</span>`).join('')+'</div>';
  if(id==='w_total') h+='<p>'+L('Total weight = chassis + battery + body, computed automatically. Missing parts count as 0.','Poids total = châssis + accu + carrosserie, calculé automatiquement. Une valeur manquante compte pour 0.')+'</p>';
  if(id==='timing_total') h+='<p>'+L('Total timing = motor timing (endbell) + ESC boost + ESC turbo: the maximum advance reached at full throttle on the straight. Watch motor temperature when it goes up.','Avance totale = avance moteur (flasque) + boost variateur + turbo variateur : l\'avance maximale atteinte à plein gaz en ligne droite. Surveillez la température moteur quand elle augmente.')+'</p>';
  if(id==='fdr'||id==='rollout') h+='<p>'+L('Final ratio = spur ÷ pinion. Rollout = π × rear tyre diameter ÷ final ratio — the distance the car travels per motor revolution.','Rapport final = couronne ÷ pignon. Développement = π × diamètre des pneus arrière ÷ rapport final — la distance parcourue par tour de moteur.')+'</p>';
  if(!f.info&&!f.fx&&!f.more&&!(f.t==='opt'&&f.opts.some(o=>o.d))&&id!=='fdr'&&id!=='rollout'&&id!=='timing_total'&&id!=='w_total') h+='<p class="muted">'+L('Recorded for reference — no handling effect modelled.','Noté pour référence — pas d\'effet modélisé sur le comportement.')+'</p>';
  const b=state.base[id]; h+=`<p class="muted" style="margin-top:8px">${L('Baseline:','Référence :')} ${esc(fmt(f,b))}</p>`;
  $('#help').innerHTML=h;
}

/* ---------- actions ---------- */
function toast(t){const e=$('#toast'); e.textContent=t; e.classList.add('on'); clearTimeout(e._t); e._t=setTimeout(()=>e.classList.remove('on'),1800);}
function persist(){LS.set(KEY,state); renderBase(); syncControls(); update(); if(helpId) showHelp(helpId);}
function renderBase(){$('#baseName').textContent=T(state.baseName)||L('Unnamed','Sans nom'); $('#baseAt').textContent=state.baseAt?L('set ','définie le ')+new Date(state.baseAt).toLocaleString(lang):'';}

/* In-page dialog: native prompt/confirm/alert are blocked inside the claude.ai artifact frame */
function ask(o){return new Promise(res=>{const d=$('#dAsk'), inp=$('#askI'), ok=$('#askOk'), alt=$('#askAlt'), no=$('#askNo'), hasIn='input' in o;
  $('#askT').textContent=o.title||''; $('#askM').textContent=o.msg||''; $('#askM').style.display=o.msg?'':'none';
  inp.style.display=hasIn?'':'none'; inp.value=hasIn?(o.input||''):'';
  ok.textContent=o.ok||'OK'; alt.textContent=o.alt||''; alt.style.display=o.alt?'':'none';
  no.textContent=o.cancel||L('Cancel','Annuler'); no.style.display=o.cancel===false?'none':'';
  const done=x=>{res(x); d.close();};
  ok.onclick=()=>done(hasIn?inp.value.trim():true); alt.onclick=()=>done('alt'); no.onclick=()=>done(null);
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault(); ok.click();}};
  d.onclose=()=>res(null); d.showModal(); if(hasIn){inp.focus(); inp.select();} else ok.focus();});}
$('#bSetBase').onclick=async()=>{const nm=await ask({title:L('Set as baseline','Définir comme référence'),
    msg:L('The current setup becomes the reference: change counts and handling effects restart from zero.','Le setup actuel devient la référence : les compteurs de modifications et les effets repartent de zéro.'),
    input:state.cur.track?state.cur.track+(state.cur.date?' '+state.cur.date:''):(state.baseName&&!/^Example/.test(state.baseName)?T(state.baseName):L('My setup','Mon setup')),
    ok:L('Set baseline','Définir')});
  if(nm===null) return; state.base=clone(state.cur); state.baseName=nm||L('My setup','Mon setup'); state.baseAt=Date.now(); persist(); toast(L('Baseline set','Référence définie'));};
$('#bRevert').onclick=async()=>{if(!await ask({title:L('Revert to baseline','Revenir à la référence'),msg:L('Discard all changes and return to the baseline?','Annuler toutes les modifications et revenir à la référence ?'),ok:L('Revert','Revenir')})) return; state.cur=clone(state.base); persist(); toast(L('Reverted to baseline','Retour à la référence'));};
$('#bNew').onclick=async()=>{if(!await ask({title:L('Blank sheet','Fiche vierge'),msg:L('Clear every field? (Your baseline is kept — press "Set as baseline" afterwards to start fresh.)','Vider tous les champs ? (La référence est conservée — appuyez ensuite sur « Définir comme référence » pour repartir de zéro.)'),ok:L('Clear','Vider')})) return; state.cur={}; persist(); toast(L('Cleared','Champs vidés'));};
/* Export: in the claude.ai artifact viewer use its downloads capability; standalone file falls back to a plain download link */
const dlP=(window.claude&&typeof window.claude.use==='function')?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
function linkSave(filename,blob){const a=el('a'); a.href=URL.createObjectURL(blob); a.download=filename; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
$('#bExport').onclick=async()=>{const name=(state.cur.track||'setup')+'-'+(state.cur.date||new Date().toISOString().slice(0,10));
  const filename='p10w-evo2-'+name.replace(/[^\w.-]+/g,'_')+'.json';
  const blob=new Blob([JSON.stringify({app:'p10w-evo2-setup',v:1,cur:state.cur,base:state.base,baseName:state.baseName},null,2)],{type:'application/json'});
  const dl=await dlP;
  if(!dl){linkSave(filename,blob); return;}
  try{await dl.save({filename,data:blob}); toast(L('Exported ','Exporté : ')+filename);}
  catch(e){const c=e&&e.code;
    if(c==='declined') return;
    if(c==='rate_limited'){toast(L('Save already in progress — try again in a moment','Enregistrement déjà en cours — réessayez dans un instant')); return;}
    linkSave(filename,blob);}
};
const SHEET_SRC='svg/sheet.svg', sheetURL=()=>SHEET_SRC;
/* The sheet's SVG text is needed to print/download it with the values drawn on top. fetch() needs the page to be served over http(s). */
let SHEET_TXT=null;
const sheetText=(()=>{let p=null; return ()=>p||(p=fetch(SHEET_SRC).then(r=>{if(!r.ok) throw new Error(r.status); return r.text();}).then(t=>SHEET_TXT=t).catch(e=>{p=null; throw e;}));})();
const sheetFail=()=>toast(L('Could not load svg/sheet.svg — open the page from a web server (e.g. GitHub Pages), not as a local file','Impossible de charger svg/sheet.svg — ouvrez la page depuis un serveur web (ex. GitHub Pages), pas en fichier local'));
/* field id → its boxes on the sheet (fields without a box are written in the MEMO area and get no button) */
let SHEET_BOXES=null;
function sheetBoxes(){if(SHEET_BOXES) return SHEET_BOXES; const m={}, put=(id,b)=>{(m[id]=m[id]||[]).push(b);};
  put('date',[71,42.7,212.7,59.7]);
  ST.forEach(([id,b])=>{if(id==='esc_setup'){['esc_boost','esc_turbo','timing_total'].forEach(k=>put(k,b)); return;}
    put(id==='pb_fr'?'link_pos':id.replace(/_o$/,''),b);});
  Object.entries(SB).forEach(([k,map])=>{const id=k in F?k:k.replace(/(b|2)$/,''); Object.values(map).forEach(b=>put(id,b));});
  Object.entries(SBANDS).forEach(([id,t])=>t.forEach(b=>put(id,b))); put('memo',[207,785,579.1,830]);
  m.fdr=(m.fdr||[]).concat(m.rollout||[]); return SHEET_BOXES=m;}
function sheetBtn(id){const b=el('button','shbtn','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h7"/></svg>');
  b.type='button'; b.title=L('Show on the Roche setup sheet','Voir sur la fiche Roche'); b.setAttribute('aria-label',b.title);
  b.onclick=e=>{e.stopPropagation(); openSheet(id);}; return b;}
function sheetOverlay(interactive){
  const c=state.cur, txt=[], ck=[], fill=[], hits=[], ink='#1e48c8';
  const nf=n=>Number(n).toLocaleString(lang,{maximumFractionDigits:2});
  const gc=gearing(c);
  const tot=ids=>{const v=ids.map(k=>num(c[k])); return v.every(x=>x==null)?null:v.reduce((a,x)=>a+(x||0),0);};
  const val=id=>{
    if(id==='fdr') return gc.fdr?gc.fdr.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2}):'';
    if(id==='rollout') return gc.ro?nf(Math.round(gc.ro*10)/10)+' mm':'';
    if(id==='w_total'){const t=tot(['w_chassis','w_batt','w_body']); return t==null?'':nf(t);}
    if(id==='esc_setup'){const b=num(c.esc_boost), t=num(c.esc_turbo), m=num(c.timing); if(b==null&&t==null) return '';
      return [b!=null?'Boost '+nf(b)+'°':'', t!=null?'Turbo '+nf(t)+'°':'', L('Total ','Total ')+nf((m||0)+(b||0)+(t||0))+'°'].filter(Boolean).join(' · ');}
    const f=F[id], v=c[id]; if(!f||v==null||v==='') return '';
    if(f.t==='num'||f.t==='oil'){const n=num(v); return n==null?'':nf(n);}
    return String(v).trim();};
  const hit=(id,b)=>{if(interactive) hits.push(`<rect class="sh" x="${b[0]}" y="${b[1]}" width="${(b[2]-b[0]).toFixed(1)}" height="${(b[3]-b[1]).toFixed(1)}" data-j="${id}"><title>${esc(T((F[id]||{}).l||''))}</title></rect>`);};
  const write=(s,b,o={})=>{const [x0,y0,x1,y1]=b, pl=o.pl??2.5, pr=o.pr??2.5, W=x1-x0-pl-pr, cw=o.cw||.63;
    let fs=o.fs||Math.min(10.5,(y1-y0)*.75); if(s.length*cw*fs>W){fs=Math.max(o.min||4.6,W/(s.length*cw));
      if(s.length*cw*fs>W) s=s.slice(0,Math.max(1,Math.floor(W/(cw*fs))-1))+'…';}
    const a=o.a||'l', x=a==='l'?x0+pl:a==='r'?x1-pr:(x0+pl+x1-pr)/2, y=o.y??((y0+y1)/2+fs*.36);
    txt.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(2)}"${a==='l'?'':` text-anchor="${a==='r'?'end':'middle'}"`}>${esc(s)}</text>`);};
  const tick=b=>{const [x0,y0,x1]=b, w=x1-x0; ck.push(`<path d="M${(x0+w*.16).toFixed(1)} ${(y0+w*.5).toFixed(1)}L${(x0+w*.42).toFixed(1)} ${(y0+w*.8).toFixed(1)}L${(x0+w*.9).toFixed(1)} ${(y0+w*.12).toFixed(1)}"/>`);};
  /* date written across the printed "  /  /  " */
  {const d=String(c.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(d){const y=55.2;
    [[d[3],90],[d[2],133],[d[1],184]].forEach(([s,x])=>txt.push(`<text x="${x}" y="${y}" font-size="8.5" text-anchor="middle">${s}</text>`));}
   hit('date',[71,42.7,212.7,59.7]);}
  ST.forEach(([id,b,o])=>{const s=val(id); const fid={esc_setup:'esc_boost',pb_fr:'link_pos'}[id]||id.replace(/_o$/,'');
    if(id.endsWith('_o')&&norm(F[id.slice(0,-2)],c[id.slice(0,-2)])!=='other') return;
    if(s) write(s,b,o); hit(fid,b);});
  Object.entries(SB).forEach(([k,map])=>{const id=k.replace(/(b|2)$/,'') in F&&!(k in F)?k.replace(/(b|2)$/,''):k, f=F[id]; if(!f) return;
    if(f.t==='multi'){const v=Array.isArray(c[id])?c[id]:[];
      if(v.includes('0')){const b0=map['1'], b1=map['4']; ck.push(`<path d="M${b0[0]} ${b0[1]}L${b1[2]} ${b1[3]}M${b0[0]} ${b1[3]}L${b1[2]} ${b0[1]}"/>`);}
      else v.forEach(x=>map[x]&&tick(map[x]));}
    else{const v=norm(f,c[id]); if(map[v]) tick(map[v]);}
    Object.values(map).forEach(b=>hit(id,b));});
  /* additive stripes: 4 per tyre, laid over the drawn tyre outline */
  Object.entries(SBANDS).forEach(([id,tyres])=>{const v=Array.isArray(c[id])?c[id]:[];
    tyres.forEach((t,ti)=>{const w=(t[2]-t[0])/4; for(let k=0;k<4;k++) if(v[ti*4+k]) fill.push(`<rect x="${(t[0]+w*k+.6).toFixed(1)}" y="${(t[1]+2).toFixed(1)}" width="${(w-1.2).toFixed(1)}" height="${(t[3]-t[1]-4).toFixed(1)}" rx="1.5"/>`);
      hit(id,t);});});
  /* memo: extra values the sheet has no box for, then the notes */
  {const ex=[], add=(id,s)=>{if(s) ex.push((F[id]?T(F[id].l).replace(/\s*\(.*$/,''):id)+' : '+s);}, fo=id=>{const n=norm(F[id],c[id]); return n?fmt(F[id],c[id]):'';};
   add('best5',val('best5')); add('damper',fo('damper')); add('link_pos',norm(F.link_pos,c.link_pos)==='flat'?fo('link_pos'):''); add('link_angle',fo('link_angle')); add('shock_pos',val('shock_pos'));
   add('servo_top',val('servo_top')); if(norm(F.s_spring,c.s_spring)==='other'&&c.s_spring_o) add('s_spring',String(c.s_spring_o).trim());
   const wp=['w_chassis','w_batt','w_body'].filter(k=>num(c[k])!=null); if(wp.length) ex.push(wp.map(k=>T(F[k].l)+' '+nf(num(c[k]))+' g').join(' + '));
   const lines=[], wrap=(s,max)=>{String(s).split('\n').forEach(p=>{let cur=''; p.split(/\s+/).forEach(w=>{if((cur+' '+w).trim().length>max){if(cur) lines.push(cur); cur=w;} else cur=(cur+' '+w).trim();}); lines.push(cur);});};
   if(ex.length) wrap(ex.join(' · '),102); if(c.memo) wrap(c.memo,102);
   const L5=lines.slice(0,6); if(lines.length>6) L5[5]=L5[5].slice(0,98)+' …';
   L5.forEach((s,i)=>write(s,[246,785.5+i*7.3,577,792.8+i*7.3],{fs:5.6,pl:0,pr:0,cw:.55}));
   hit('memo',[207,785,579.1,830]);}
  return `<g fill="${ink}" opacity=".28">${fill.join('')}</g>`+
    `<g fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ck.join('')}</g>`+
    `<g fill="${ink}" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="700">${txt.join('')}</g>`+
    (interactive?`<g class="hits">${hits.join('')}</g>`:'');
}
async function sheetFileSVG(){return sheetSVG(await sheetText());}
function sheetSVG(txt){const base=txt.trim(), inner=base.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${SHEET_VB}">${inner}${sheetOverlay(false)}</svg>`;}
function renderSheet(){const ov=$('#sheetOv'); ov.innerHTML=sheetOverlay(true);
  ov.querySelectorAll('[data-j]').forEach(r=>r.onclick=()=>{$('#dSheet').close(); jump(r.dataset.j);});}
function openSheet(focus){const d=$('#dSheet'), sh=d.querySelector('.sheet'), sc=d.querySelector('.shscroll'), bx=focus?(sheetBoxes()[focus]||[]):[];
  $('#sheetImg').src=sheetURL(); sheetText().catch(()=>{}); renderSheet();
  if(bx.length) $('#sheetOv').insertAdjacentHTML('beforeend','<g class="hl">'+bx.map(b=>`<rect x="${b[0]-1.5}" y="${b[1]-1.5}" width="${(b[2]-b[0]+3).toFixed(1)}" height="${(b[3]-b[1]+3).toFixed(1)}" rx="2"/>`).join('')+'</g>');
  sh.classList.toggle('zoom',!!bx.length&&innerWidth<700); if(!d.open) d.showModal();
  if(bx.length) requestAnimationFrame(()=>{const k=sh.clientWidth/595.28, sr=sh.getBoundingClientRect(), cr=sc.getBoundingClientRect();
    const cx=(Math.min(...bx.map(b=>b[0]))+Math.max(...bx.map(b=>b[2])))/2*k, cy=(Math.min(...bx.map(b=>b[1]))+Math.max(...bx.map(b=>b[3])))/2*k;
    sc.scrollLeft+=sr.left-cr.left+cx-sc.clientWidth/2; sc.scrollTop+=sr.top-cr.top+cy-sc.clientHeight/2;});
  else sc.scrollTop=0;}
$('#bSheet').onclick=()=>openSheet();
$('#sheetX').onclick=()=>$('#dSheet').close();
/* Printing always gives the setup sheet only (CSS hides everything else), whether it comes from
   the Print button, Cmd/Ctrl+P or the browser's own menu: the sheet is drawn before printing and removed after. */
const fillPrint=()=>{if(SHEET_TXT) $('#sheetPrintArea').innerHTML=sheetSVG(SHEET_TXT);};
addEventListener('beforeprint',fillPrint);
addEventListener('afterprint',()=>{$('#sheetPrintArea').innerHTML='';});
sheetText().catch(()=>{});
/* Phones and tablets: iOS Safari leaves the page zoomed in after printing it, so the sheet is printed from its own tab
   (opened synchronously in the click so it is not blocked as a popup); close that tab to come back. */
const TOUCH=matchMedia('(pointer:coarse)').matches;
function printInTab(){const w=window.open('','_blank'); if(!w) return false;
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>P10W</title>'+
    '<style>@page{size:A4;margin:0}html,body{margin:0;background:#fff}svg{display:block;width:100%;height:auto}'+
    'p{font:15px -apple-system,Helvetica,Arial,sans-serif;text-align:center;margin:12px}button{font:inherit;padding:8px 16px}@media print{p{display:none}}</style></head><body>'+
    '<p><button onclick="print()">'+L('Print','Imprimer')+'</button> '+L('Close this tab when done.','Fermez cet onglet une fois terminé.')+'</p>'+
    sheetSVG(SHEET_TXT)+'<script>addEventListener("load",()=>setTimeout(()=>print(),300))<\/script></body></html>');
  w.document.close(); return true;}
$('#sheetPrint').onclick=async()=>{if(!SHEET_TXT){try{await sheetText();}catch(e){sheetFail(); return;}}
  if(TOUCH&&printInTab()) return; fillPrint(); window.print();};
$('#sheetDl').onclick=async()=>{let svg; try{svg=await sheetFileSVG();}catch(e){sheetFail(); return;}
  const name=(state.cur.track||'setup')+'-'+(state.cur.date||new Date().toISOString().slice(0,10));
  const filename='p10w-evo2-sheet-'+name.replace(/[^\w.-]+/g,'_')+'.html';
  const html='<!doctype html><html><head><meta charset="utf-8"><title>P10W EVO2 — '+esc(name)+'</title><style>@page{size:A4;margin:0}html,body{margin:0}svg{display:block;width:210mm;height:297mm}'+
    '@media screen{body{background:#8a8f98}svg{margin:16px auto;background:#fff;box-shadow:0 4px 24px rgba(0,0,0,.35);max-width:calc(100vw - 32px);height:auto}}</style></head><body>'+svg+'</body></html>';
  const blob=new Blob([html],{type:'text/html'}), dl=await dlP;
  if(!dl){linkSave(filename,blob); return;}
  try{await dl.save({filename,data:blob}); toast(L('Saved ','Enregistré : ')+filename);}
  catch(e){const c=e&&e.code; if(c==='declined') return; if(c==='rate_limited'){toast(L('Save already in progress — try again in a moment','Enregistrement déjà en cours — réessayez dans un instant')); return;} linkSave(filename,blob);}};

$('#bImport').onclick=()=>$('#fImport').click();
$('#fImport').onchange=e=>{const file=e.target.files[0]; if(!file) return; const r=new FileReader();
  r.onload=async()=>{let d; try{d=JSON.parse(r.result); if(!d||typeof d.cur!=='object') throw 0;}
    catch(err){ask({title:L('Import','Importer'),msg:L('That file is not a valid setup export.','Ce fichier n\'est pas un export de setup valide.'),cancel:false}); return;}
    let asBase=false;
    if(d.base){const c=await ask({title:L('Import ','Importer ')+file.name,msg:L('This file also contains a baseline. Replace your current baseline with it?','Ce fichier contient aussi une référence. Remplacer votre référence actuelle par celle-ci ?'),
        ok:L('Setup + its baseline','Setup + sa référence'),alt:L('Setup only','Setup seul')});
      if(c===null) return; asBase=c===true;}
    state.cur=mig(clone(d.cur)); if(asBase){state.base=mig(clone(d.base)); state.baseName=d.baseName||file.name; state.baseAt=Date.now();}
    persist(); toast(L('Imported ','Importé : ')+file.name);};
  r.readAsText(file); e.target.value='';};

/* library */
function renderLib(){const lib=LS.get(LIB,[]), ul=$('#libList'); ul.innerHTML='';
  PRESETS.forEach(p=>{const li=el('li'); const st=[]; if(JSON.stringify(p.data)===JSON.stringify(state.cur)) st.push(L('Loaded','Chargé')); if(p.name===state.baseName) st.push(L('Reference','Référence'));
    li.innerHTML=`<div class="nm">${esc(T(p.name))}<small>${L('Built-in','Intégré')}${st.length?' · <b>'+st.join(' · ')+'</b>':''}</small></div>`;
    const mk=(t,fn,cls)=>{const b=el('button','btn'+(cls?' '+cls:''),t); b.type='button'; b.onclick=fn; li.append(b);};
    mk(L('Load','Charger'),()=>{state.cur=clone(p.data); persist(); $('#dLib').close(); toast(L('Loaded ','Chargé : ')+T(p.name));},'primary');
    mk(L('As baseline','Comme référence'),()=>{state.base=clone(p.data); state.baseName=p.name; state.baseAt=Date.now(); persist(); $('#dLib').close(); toast(L('Baseline: ','Référence : ')+T(p.name));});
    ul.append(li);});
  if(!lib.length){ul.insertAdjacentHTML('beforeend','<li class="empty" style="border-style:dashed">'+L('No saved setups of your own yet.','Aucun setup personnel enregistré pour l\'instant.')+'</li>');return;}
  lib.forEach((s,i)=>{const li=el('li'); li.innerHTML=`<div class="nm">${esc(s.name)}<small>${new Date(s.at).toLocaleString(lang)}</small></div>`;
    const mk=(t,fn,cls)=>{const b=el('button','btn'+(cls?' '+cls:''),t); b.type='button'; b.onclick=fn; li.append(b);};
    mk(L('Load','Charger'),()=>{state.cur=clone(s.data); persist(); $('#dLib').close(); toast(L('Loaded ','Chargé : ')+s.name);},'primary');
    mk(L('As baseline','Comme référence'),()=>{state.base=clone(s.data); state.baseName=s.name; state.baseAt=Date.now(); persist(); $('#dLib').close(); toast(L('Baseline: ','Référence : ')+s.name);});
    mk('✕',async()=>{if(!await ask({title:L('Delete "','Supprimer « ')+s.name+L('"?',' » ?'),ok:L('Delete','Supprimer')})) return; lib.splice(i,1); LS.set(LIB,lib); renderLib();});
    ul.append(li);});}
$('#bLib').onclick=()=>{renderLib(); $('#libName').value=[state.cur.track,state.cur.date].filter(Boolean).join(' – '); $('#dLib').showModal();};
$('#dClose').onclick=()=>$('#dLib').close();

/* help */
function helpHTML(){const b=(en,fr)=>'<b>'+L(en,fr)+'</b>';
  return [
  '<h3>'+L('1. Baseline and live effect','1. Référence et effet en direct')+'</h3>',
  '<p>'+L('The <b>baseline</b> is the setup you compare against (shown under the title, by default the kit initial setting). Change any setting: the <b>Live effect</b> panel shows how the car should react compared with the baseline, and <b>Where you changed things</b> highlights the areas touched (click an area to jump to it).',
          'La <b>référence</b> est le setup auquel on se compare (affichée sous le titre ; par défaut, le réglage d\'origine du kit). Modifiez un réglage : le panneau <b>Effet en direct</b> montre comment la voiture devrait réagir par rapport à la référence, et <b>Zones modifiées</b> indique les zones touchées (cliquez sur une zone pour y aller).')+'</p>',
  '<ul><li>'+b('Set as baseline','Définir comme référence')+L(': the current setup becomes the new reference.',' : le setup actuel devient la nouvelle référence.')+'</li>',
  '<li>'+b('••• → Revert to baseline','••• → Revenir à la référence')+L(': cancels all changes.',' : annule toutes les modifications.')+'</li>',
  '<li>'+b('••• → Blank sheet','••• → Fiche vierge')+L(': clears every field (the baseline is kept).',' : vide tous les champs (la référence est conservée).')+'</li></ul>',
  '<h3>'+L('2. Understand a setting','2. Comprendre un réglage')+'</h3>',
  '<ul><li>'+L('Hover or tap a setting: the <b>Field guide</b> explains what it does and what more / less changes.','Survolez ou touchez un réglage : le <b>Guide du réglage</b> explique ce qu\'il fait et l\'effet de plus / moins.')+'</li>',
  '<li>'+L('<b>Manual</b> = effect given by the Roche manual; <b>General</b> = general pan-car rule.','<b>Manuel</b> = effet donné par le manuel Roche ; <b>Général</b> = règle générale de pan-car.')+'</li>',
  '<li>'+L('<b>Diagram · Manual p.</b> opens the manual drawing (click it to zoom).','<b>Schéma · Manuel p.</b> ouvre le dessin du manuel (cliquez pour zoomer).')+'</li>',
  '<li>'+L('The sheet button next to a setting shows where it goes on the Roche setup sheet.','Le bouton fiche à côté d\'un réglage montre où il s\'écrit sur la fiche Roche.')+'</li>',
  '<li>'+L('Pick the track <b>traction</b>: the manual\'s tips for that traction appear in the right panel.','Choisissez l\'<b>adhérence</b> de la piste : les conseils du manuel pour cette adhérence s\'affichent dans le panneau de droite.')+'</li></ul>',
  '<h3>'+L('3. Save and share','3. Enregistrer et partager')+'</h3>',
  '<ul><li>'+b('Setups…','Setups…')+L(': name the setup and press <b>Save current</b>. Built-in setups (kit, Ollie Payne…) can be loaded or used as baseline.',' : nommez le setup puis <b>Enregistrer l\'actuel</b>. Les setups intégrés (kit, Ollie Payne…) peuvent être chargés ou pris comme référence.')+'</li>',
  '<li>'+b('••• → Export…','••• → Exporter…')+L(': downloads the setup as a .json file — send it to a friend.',' : télécharge le setup en fichier .json — envoyez-le à un copain.')+'</li>',
  '<li>'+b('••• → Import…','••• → Importer…')+L(': opens a .json file received from someone.',' : ouvre un fichier .json reçu de quelqu\'un.')+'</li></ul>',
  '<h3>'+L('4. Roche setup sheet','4. Fiche de réglage Roche')+'</h3>',
  '<p>'+L('<b>••• → Roche setup sheet</b> shows the official sheet filled in with your values. Click a box to go to its setting. <b>Print</b> prints it, <b>Download</b> saves it as a file you can open anywhere. Values without a box on the sheet are written in the MEMO area.',
          '<b>••• → Fiche de réglage Roche</b> affiche la fiche officielle remplie avec vos valeurs. Cliquez sur une case pour aller au réglage. <b>Imprimer</b> l\'imprime, <b>Télécharger</b> l\'enregistre dans un fichier lisible partout. Les valeurs sans case sur la fiche sont écrites dans la zone MEMO.')+'</p>',
  '<h3>'+L('5. Display','5. Affichage')+'</h3>',
  '<p>'+L('The bar under the header jumps to a section. The ••• menu folds or expands sections and diagrams, switches language (English / Français) and theme (auto / light / dark).',
          'La barre sous l\'en-tête mène à une section. Le menu ••• replie ou déplie les sections et les schémas, change la langue (English / Français) et le thème (auto / clair / sombre).')+'</p>',
  '<p class="note">'+L('Everything is stored in this browser only: nothing is sent to a server. Clearing the browser data erases your setups — use Export to keep a copy.',
          'Tout est enregistré dans ce navigateur uniquement : rien n\'est envoyé sur un serveur. Effacer les données du navigateur supprime vos setups — utilisez Exporter pour en garder une copie.')+'</p>'
  ].join('');}
$('#bHelp').onclick=()=>{$('#helpT').textContent=L('Help','Aide'); $('#helpX').textContent=L('Close','Fermer'); $('#helpBody').innerHTML=helpHTML(); $('#helpBody').scrollTop=0; $('#dHelp').showModal();};
$('#helpX').onclick=()=>$('#dHelp').close();
$('#bCheat').onclick=()=>{location.href='cheatsheet.html';};
$('#libSave').onclick=async()=>{const nm=$('#libName').value.trim()||'Setup '+new Date().toLocaleString(lang); const lib=LS.get(LIB,[]);
  const ex=lib.findIndex(s=>s.name===nm); const entry={name:nm,at:Date.now(),data:clone(state.cur)};
  if(ex>=0){if(!await ask({title:L('Overwrite "','Remplacer « ')+nm+L('"?',' » ?'),ok:L('Overwrite','Remplacer')})) return; lib[ex]=entry;} else lib.unshift(entry);
  LS.set(LIB,lib); renderLib(); toast(L('Saved ','Enregistré : ')+nm);};

/* theme */
const themes=['auto','light','dark']; let th=LS.get(TH,'auto');
function applyTheme(){if(th==='auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme=th; $('#bTheme .mt').textContent=L('Theme: ','Thème : ')+themeName();}
const themeName=()=>({auto:L('auto','auto'),light:L('light','clair'),dark:L('dark','sombre')})[th];
$('#bTheme').onclick=()=>{th=themes[(themes.indexOf(th)+1)%3]; LS.set(TH,th); applyTheme(); toast(L('Theme: ','Thème : ')+themeName());};
applyTheme();
/* diagrams: shown on every page load; the menu item expands or folds them all for this visit */
let figsOpen=true;
const figsLabel=()=>{$('#bFigs .mt').textContent=figsOpen?L('Fold all diagrams','Replier tous les schémas'):L('Expand all diagrams','Déplier tous les schémas');};
$('#bCards').onclick=()=>{const fold=collapsed.size<SECTIONS.length; SECTIONS.forEach(x=>setCollapsed(x.id,fold,false));
  cardsLabel(); trackSection();
  toast(fold?L('All sections folded','Toutes les sections repliées'):L('All sections expanded','Toutes les sections dépliées'));};
$('#bFigs').onclick=()=>{figsOpen=!figsOpen; document.querySelectorAll('details.figd').forEach(d=>d.open=figsOpen); figsLabel();
  toast(figsOpen?L('All diagrams expanded','Tous les schémas dépliés'):L('All diagrams folded','Tous les schémas repliés'));};

/* overflow menu */
const menu=$('#menu'), bMenu=$('#bMenu');
function menuOpen(o){menu.hidden=!o; bMenu.setAttribute('aria-expanded',o); if(o) menu.querySelector('button').focus();}
bMenu.onclick=e=>{e.stopPropagation(); menuOpen(menu.hidden);};
menu.addEventListener('click',e=>{if(e.target.closest('button')) menuOpen(false);});
document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('.menuwrap')) menuOpen(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){menuOpen(false); bMenu.focus();}});
/* Cmd/Ctrl+P prints the setup sheet, the only printable view */
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='p'){e.preventDefault(); $('#sheetPrint').click();}});
menu.addEventListener('keydown',e=>{const it=[...menu.querySelectorAll('button')], i=it.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault(); it[(i+(e.key==='ArrowDown'?1:-1)+it.length)%it.length].focus();}});

/* section nav + sticky offsets */
const NAV={mass:'Weight',event:'Event',material:'Material',caster:'Caster',front:'Front',chassis:'Chassis',center:'Centre shock',side:'Side shocks',rear:'Rear pod',tires:'Tyres',power:'Power',memo:'Memo'};
function renderNav(){const n=$('#secnav'); n.innerHTML=''; const inn=el('div','in'); n.append(inn);
  SECTIONS.forEach(s=>{const b=el('button','sn',esc(T(NAV[s.id]||s.title))+'<i id="nb-'+s.id+'"></i>'); b.type='button'; b.dataset.sec=s.id;
    b.onclick=()=>{if(collapsed.has(s.id)) setCollapsed(s.id,false); $('#sec-'+s.id).scrollIntoView({behavior:'smooth',block:'start'});}; inn.append(b);});}
function setStick(){const top=$('header.top'), sticky=getComputedStyle(top).position==='sticky', th=sticky?top.offsetHeight:0;
  const nav=$('#secnav'), navH=getComputedStyle(nav).position==='fixed'?0:nav.offsetHeight; /* fixed = left sidebar on wide screens */
  document.documentElement.style.setProperty('--toph',th+'px'); document.documentElement.style.setProperty('--stick',(th+navH)+'px');}
let navRaf=0;
function trackSection(){navRaf=0; const y=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'))||0)+24; let cur=SECTIONS[0].id;
  SECTIONS.forEach(s=>{const c=$('#sec-'+s.id); if(c&&c.getBoundingClientRect().top<=y) cur=s.id;});
  document.querySelectorAll('.sn').forEach(b=>{const on=b.dataset.sec===cur; if(on&&!b.classList.contains('act')){const inn=b.parentElement; inn.scrollTo({left:b.offsetLeft-inn.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});} b.classList.toggle('act',on);});}
addEventListener('scroll',()=>{if(!navRaf) navRaf=requestAnimationFrame(trackSection);},{passive:true});
addEventListener('resize',()=>{setStick(); trackSection();});

/* mobile drawer + diagram */
$('#ah').onclick=()=>{if(matchMedia('(max-width:1060px)').matches) $('#aside').classList.toggle('open');};
document.querySelectorAll('#car .zone').forEach(z=>z.addEventListener('click',()=>{
  const z0=z.dataset.zone; const f=Object.values(F).find(f=>!f.child&&f.zone===z0&&norm(f,state.base[f.id])!==norm(f,state.cur[f.id]))
    ||Object.values(F).find(f=>!f.child&&f.zone===z0&&f.t!=='calc'); if(f) jump(f.id);}));

function applyLang(){document.documentElement.lang=lang; document.title=L('P10W EVO2 Setup','Réglages P10W EVO2');
  translateStatic(); $('#bLang .mt').textContent=L('Français','English'); figsLabel(); cardsLabel();
  renderForm(); renderNav(); applyTheme(); renderBase(); syncControls(); update(); if(helpId) showHelp(helpId); setStick(); trackSection();}
$('#bLang').onclick=()=>{lang=lang==='fr'?'en':'fr'; LS.set('p10wevo2.lang',lang); applyLang(); toast(L('English','Français'));};
applyLang();
