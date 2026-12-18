'use strict';
const $=id=>document.getElementById(id);
const KEY='daimoku-v1'; // Keep the storage key used by v0.1–0.3.
const STANDARD=50;
const directions=[['bloom','Fioritura artistica · colore organico'],['bottom','Dal basso'],['left','Da sinistra'],['mosaic','Mosaico a tasselli grandi'],['fade','Dal centro verso l’esterno']];
const photoArts={'photo-spring':['Giappone · Fuji e sakura (immagine stagionale)','spring.jpg'],'photo-summer':['Giappone · Estate e ortensie','summer.jpg'],'photo-autumn':['Giappone · Acero d’autunno','autumn.jpg'],'photo-winter':['Giappone · Fuji innevato','winter.jpg']};
const names={...Object.fromEntries(Object.entries(photoArts).map(([k,v])=>[k,v[0]])),...Object.fromEntries(GALLERY.map(a=>[a.id,a.title])),...ART_NAMES,custom:'Immagine personale'};
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const dateLabel=v=>v.split('-').reverse().join('/');
const validRate=v=>Number.isInteger(v)&&v>=1&&v<=600;
const rateOf=s=>validRate(s.rate)?s.rate:STANDARD;
const fresh=()=>({sessions:[],goals:[],timer:{elapsed:0,start:null,rate:null},dark:false,mode:'standard',personalRate:STANDARD,practice:normalizePractice()});
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function normalize(raw){
  if(!raw||!Array.isArray(raw.sessions)||!Array.isArray(raw.goals))throw Error('Archivio incompatibile');
  if(!raw.sessions.every(s=>validDate(s.date)&&Number.isFinite(s.seconds)&&s.seconds>=0&&Number.isFinite(s.seconds*rateOf(s))))throw Error('Sessioni non valide');
  if(!raw.goals.every(g=>typeof g.title==='string'&&validDate(g.from)&&validDate(g.to)&&g.from<=g.to&&Number.isFinite(g.amount)&&g.amount>0&&Number.isFinite(g.amount*3600)&&['hours','count'].includes(g.unit)))throw Error('Obiettivi non validi');
  const t=raw.timer||{};
  return {...fresh(),sessions:raw.sessions.map(s=>({...s,rate:rateOf(s)})),goals:raw.goals.map(g=>({...g,title:g.title.trim()||'Il mio obiettivo',id:typeof g.id==='string'&&g.id?g.id:uid(),art:Object.hasOwn(names,g.art)?g.art:'photo-spring',photo:typeof g.photo==='string'&&/^data:image\/(jpeg|png|webp);base64,/i.test(g.photo)?g.photo:'',color:/^#[0-9a-f]{6}$/i.test(g.color)?g.color:'#1749a6',direction:directions.some(d=>d[0]===g.direction)?g.direction:'bottom'})),timer:{elapsed:Number.isFinite(t.elapsed)&&t.elapsed>=0?t.elapsed:0,start:Number.isFinite(t.start)&&t.start>=0?t.start:null,rate:validRate(t.rate)?t.rate:(t.elapsed>0||Number.isFinite(t.start)?STANDARD:null)},dark:!!raw.dark,mode:raw.mode==='personal'?'personal':'standard',personalRate:validRate(raw.personalRate)?raw.personalRate:STANDARD,practice:normalizePractice(raw.practice)};
}
let data,readFailed=false;
try{const saved=localStorage.getItem(KEY);data=saved?normalize(JSON.parse(saved)):fresh()}catch(e){data=fresh();readFailed=true;console.error(e);alert('Non è stato possibile leggere l’archivio locale. Per proteggere i dati precedenti, le modifiche sono bloccate: prova a ripristinare un backup valido.')}
const clone=o=>JSON.parse(JSON.stringify(o));
function commit(mutator,{replace=false}={}){
  if(readFailed&&!replace){alert('Ripristina un backup valido prima di modificare i dati.');return false}
  const next=clone(data);mutator(next);
  try{localStorage.setItem(KEY,JSON.stringify(next));data=next;readFailed=false;return true}
  catch(e){alert('Salvataggio non riuscito: archivio pieno o non disponibile. I dati precedenti non sono stati modificati. Esporta un backup.');return false}
}
const currentRate=()=>data.mode==='personal'?data.personalRate:STANDARD;
const elapsed=()=>data.timer.elapsed+(data.timer.start===null?0:Math.max(0,(Date.now()-data.timer.start)/1000));
const timerRate=()=>data.timer.rate||currentRate();
const estimated=(seconds,rate)=>seconds*rate/60;
const fmt=s=>[Math.floor(s/3600),Math.floor(s%3600/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
const num=n=>Math.floor(n+1e-8).toLocaleString('it-IT');
const dec=n=>n.toLocaleString('it-IT',{maximumFractionDigits:2});
const countLabel=n=>num(n)+' recitazioni';
function totals(a,b,sessions=data.sessions){return sessions.filter(s=>s.date>=a&&s.date<=b).reduce((t,s)=>({seconds:t.seconds+s.seconds,count:t.count+estimated(s.seconds,rateOf(s))}),{seconds:0,count:0})}
const metric=(g,t)=>g.unit==='hours'?t.seconds:t.count;
const target=g=>g.amount*(g.unit==='hours'?3600:1);
// End date is a reminder, not a cut-off. The first day that crosses the target is retained as the completion date.
function goalState(g,today=day()){
  let t={seconds:0,count:0},completedDate=null;
  const eligible=data.sessions.filter(s=>s.date>=g.from&&s.date<=today).sort((a,b)=>a.date.localeCompare(b.date));
  for(const s of eligible){t.seconds+=s.seconds;t.count+=estimated(s.seconds,rateOf(s));if(metric(g,t)+1e-8>=target(g)){completedDate=s.date;break}}
  return {saved:t,completedDate,progress:Math.min(1,metric(g,t)/target(g))};
}
function el(tag,txt,parent,cls){const node=document.createElement(tag);node.textContent=txt||'';if(cls)node.className=cls;if(parent)parent.append(node);return node}
function button(txt,parent,fn,cls){const b=el('button',txt,parent,cls);b.type='button';b.onclick=fn;return b}
function download(blob,name){if(!blob){alert('Impossibile esportare il file.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function photo(file){return new Promise((resolve,reject)=>{if(!file||!file.type.startsWith('image/'))return reject(Error('Immagine non valida'));const url=URL.createObjectURL(file),img=new Image();img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Immagine non valida'))};img.onload=()=>{try{const c=document.createElement('canvas');c.width=800;c.height=500;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,800,500);const k=Math.min(800/img.width,500/img.height);x.drawImage(img,(800-img.width*k)/2,(500-img.height*k)/2,img.width*k,img.height*k);resolve(c.toDataURL('image/jpeg',.78))}catch(e){reject(e)}finally{URL.revokeObjectURL(url)}};img.src=url})}
const asset=g=>g.art==='custom'?g.photo:GALLERY_MAP[g.art]?.src||photoArts[g.art]?.[1]||artwork(g.art);
function artOptions(select,selected){
  select.replaceChildren();
  for(const category of [...new Set(GALLERY.map(a=>a.category))]){
    const group=document.createElement('optgroup');group.label=category;
    for(const a of GALLERY.filter(x=>x.category===category))group.append(new Option(a.title,a.id));
    select.append(group);
  }
  const seasonal=document.createElement('optgroup');seasonal.label='Paesaggi stagionali';
  for(const [key,value] of Object.entries(photoArts))seasonal.append(new Option(value[0],key));
  select.append(seasonal,new Option('Immagine personale','custom'));
  if(Object.hasOwn(ART_NAMES,selected))select.append(new Option(ART_NAMES[selected]+' (grafica precedente)',selected));
  select.value=Object.hasOwn(names,selected)?selected:GALLERY[0]?.id||'photo-spring';
}
function galleryDialog(select){
  const dialog=el('dialog','',document.body,'art-gallery');
  dialog.setAttribute('aria-label','Galleria delle opere');
  const top=el('div','',dialog,'gallery-head');el('h2','Scegli un’opera',top);button('Chiudi',top,()=>dialog.close(),'secondary');
  const filter=el('div','',dialog,'gallery-filters');const grid=el('div','',dialog,'gallery-grid');
  function show(category){
    for(const b of filter.children)b.setAttribute('aria-pressed',String(b.dataset.category===category));
    grid.replaceChildren();
    for(const a of GALLERY.filter(v=>category==='Tutte'||v.category===category)){
      const tile=button('',grid,()=>{select.value=a.id;select.dispatchEvent(new Event('change',{bubbles:true}));dialog.close()},'art-tile');
      tile.setAttribute('aria-label','Scegli '+a.title);tile.setAttribute('aria-pressed',String(select.value===a.id));
      const img=el('img','',tile);img.src=a.thumb;img.alt=a.title;img.loading='lazy';img.decoding='async';
      el('strong',a.title,tile);el('small',a.medium,tile);
    }
  }
  for(const cat of ['Tutte',...new Set(GALLERY.map(x=>x.category))]){const b=button(cat,filter,()=>show(cat),'secondary');b.dataset.category=cat}
  show('Tutte');dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
}
function preview(select,img){if(select.value==='custom'){img.hidden=true;return}img.src=asset({art:select.value});img.hidden=false}
function imageLoaded(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
const W=1200,H=750;
// Deterministic organic reveal: an equal-area rank field of gently distorted
// radial islands. It reveals a measured share of the entire painting, not strips.
function bloomField(key){
  let seed=2166136261;for(const c of (key||'daimoku'))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const centers=Array.from({length:15},(_,j)=>({x:.03+.94*rand(),y:.03+.94*rand(),bias:j*.028,r:.22+.12*rand()}));
  const bw=400,bh=250,N=bw*bh,raw=new Float32Array(N);let min=Infinity,max=-Infinity;
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){
    const u=x/(bw-1),v=y/(bh-1),wx=u+.025*Math.sin(v*22+u*5)+.016*Math.sin(u*43-v*19),wy=v+.025*Math.cos(u*22-v*4);
    let z=Infinity;
    for(const p of centers){const d=Math.hypot((wx-p.x)*1.6,wy-p.y)/p.r+p.bias;if(d<z)z=d}
    z+=.06*Math.sin(u*73+v*45)*Math.cos(v*47-u*27);raw[y*bw+x]=z;if(z<min)min=z;if(z>max)max=z;
  }
  const buckets=2048,hist=new Uint32Array(buckets),bin=new Uint16Array(N);
  for(let i=0;i<N;i++){const k=Math.max(0,Math.min(buckets-1,Math.floor((raw[i]-min)/(max-min||1)*(buckets-1))));bin[i]=k;hist[k]++}
  let cum=0;const ranks=new Float32Array(buckets);for(let k=0;k<buckets;k++){ranks[k]=(cum+hist[k]/2)/N;cum+=hist[k]}
  for(let i=0;i<N;i++)raw[i]=ranks[bin[i]];
  return {ranks:raw,width:bw,height:bh};
}
function drawBloom(z,p,prepared,g){
  const {colored,gray}=prepared;z.drawImage(gray,0,0);
  if(p<=0)return;if(p>=1){z.drawImage(colored,0,0);return}
  if(!prepared.field){prepared.field=bloomField(g.id||g.art);prepared.mask=document.createElement('canvas');prepared.mask.width=prepared.field.width;prepared.mask.height=prepared.field.height;prepared.layer=makeCanvas()}
  const f=prepared.field,mc=prepared.mask.getContext('2d'),im=mc.createImageData(f.width,f.height);
  const smooth=.010;
  for(let i=0;i<f.ranks.length;i++){let alpha=Math.max(0,Math.min(1,(p-f.ranks[i])/smooth+.5));im.data[i*4+3]=Math.round(255*alpha)}
  mc.putImageData(im,0,0);
  const lc=prepared.layer.getContext('2d');lc.clearRect(0,0,W,H);lc.globalCompositeOperation='source-over';lc.drawImage(colored,0,0);lc.globalCompositeOperation='destination-in';lc.imageSmoothingEnabled=true;lc.drawImage(prepared.mask,0,0,W,H);lc.globalCompositeOperation='source-over';z.drawImage(prepared.layer,0,0);
}
function makeCanvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
async function prepareArt(g){
  let img;try{img=await imageLoaded(asset(g))}catch{img=await imageLoaded('spring.jpg')}
  const colored=makeCanvas(),gray=makeCanvas(),x=colored.getContext('2d',{willReadFrequently:true}),y=gray.getContext('2d');
  // No reliance on canvas filters, which differ across Safari versions.
  x.fillStyle='white';x.fillRect(0,0,W,H);const scale=g.art==='custom'?Math.min(W/img.width,H/img.height):Math.max(W/img.width,H/img.height);x.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale);
  const c=x.getImageData(0,0,W,H),b=y.createImageData(W,H);
  for(let i=0;i<c.data.length;i+=4){const l=.2126*c.data[i]+.7152*c.data[i+1]+.0722*c.data[i+2];for(let j=0;j<3;j++){const saturation=g.direction==='bloom'?1:1.15;c.data[i+j]=(c.data[i+j]-l)*saturation+l;b.data[i+j]=Math.round(156+l*.37+(g.direction==='bloom'?(j===0?9:j===1?6:0):0))}b.data[i+3]=255}
  x.putImageData(c,0,0);y.putImageData(b,0,0);return {colored,gray};
}
function paint(c,g,p,prepared){
  if(!prepared)return;
  p=Math.max(0,Math.min(1,p));const z=c.getContext('2d');z.clearRect(0,0,W,H);
  if(g.direction==='bloom'){drawBloom(z,p,prepared,g);z.strokeStyle=g.color;z.lineWidth=12;z.strokeRect(6,6,W-12,H-12);return}
  z.drawImage(prepared.gray,0,0);
  if(p>0){z.save();z.beginPath();if(p>=1)z.rect(0,0,W,H);
    else if(g.direction==='left')z.rect(0,0,W*p,H);
    else if(g.direction==='fade'){const scale=Math.sqrt(p);z.rect(W*(1-scale)/2,H*(1-scale)/2,W*scale,H*scale)}
    else if(g.direction==='mosaic'){const cols=4,rows=4,cw=W/cols,ch=H/rows;for(let j=0;j<16;j++){const k=(j*7)%16,f=Math.max(0,Math.min(1,p*16-j));if(f>0)z.rect(k%cols*cw,Math.floor(k/cols)*ch,cw*f,ch)}}
    else z.rect(0,H*(1-p),W,H*p);
    z.clip();z.drawImage(prepared.colored,0,0);z.restore();
    // Outline makes the colored portion recognizable even without relying on color perception.
    if(p<1){z.save();z.beginPath();if(g.direction==='left'){z.moveTo(W*p,0);z.lineTo(W*p,H)}
      else if(g.direction==='fade'){const s=Math.sqrt(p);z.rect(W*(1-s)/2,H*(1-s)/2,W*s,H*s)}
      else if(g.direction==='mosaic'){const cw=W/4,ch=H/4;for(let j=0;j<16;j++){const k=(j*7)%16,f=Math.max(0,Math.min(1,p*16-j));if(f>0)z.rect(k%4*cw,Math.floor(k/4)*ch,cw*f,ch)}}
      else{z.moveTo(0,H*(1-p));z.lineTo(W,H*(1-p))}
      z.strokeStyle='#fff';z.lineWidth=12;z.stroke();z.strokeStyle='#173653';z.lineWidth=5;z.stroke();z.restore()}
  }
  z.strokeStyle=g.color;z.lineWidth=14;z.strokeRect(7,7,W-14,H-14);
}
function zoom(c,g){const dialog=el('dialog','',document.body);const title=el('h3',g.title,dialog);const img=el('img','',dialog);img.alt='Immagine dell’obiettivo ingrandita';img.src=c.toDataURL('image/png');const actions=el('div','',dialog,'actions');button('Chiudi',actions,()=>dialog.close(),'secondary');button('Salva PNG',actions,()=>c.toBlob(b=>download(b,'daimoku.png')));dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal()}
let cards=[];
function goalCard(g,state,parent){
  const a=el('article','',parent,'goal-card');a.dataset.goalId=g.id;const head=el('div','',a,'goal-head');el('h3',g.title,head);
  const overdue=!state.completedDate&&day()>g.to;
  el('span',state.completedDate?'✓ Obiettivo raggiunto':overdue?'Oltre la data prevista · ancora attivo':g.from>day()?'Inizia il '+dateLabel(g.from):'In corso',head,'goal-status'+(state.completedDate?' complete':overdue?' overdue':''));
  const picture=el('div','',a,'goal-picture'),c=makeCanvas();picture.append(c);c.setAttribute('role','img');c.setAttribute('aria-label','Immagine della colorazione progressiva di '+g.title);
  const view=button('Ingrandisci',picture,()=>zoom(c,g),'zoom');view.disabled=true;
  const numbers=el('div','',a,'progress-numbers'),pct=el('span','',numbers,'percent'),total=el('span','',numbers,'progress-total');
  const bar=el('div','',a,'progress-bar');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Avanzamento '+g.title);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');const fill=el('span','',bar,'progress-fill');
  const extra=el('p','',a,'goal-meta');const note=el('p','',a,'live-note');note.hidden=true;
  el('p',state.completedDate?'Raggiunto il '+dateLabel(state.completedDate):('Dal '+dateLabel(g.from)+' · Data prevista: '+dateLabel(g.to)+(overdue?' · Continua fino al traguardo.':'')),a,'goal-meta');
  const actions=el('div','',a,'actions');const save=button('Salva immagine PNG',actions,()=>c.toBlob(b=>download(b,'daimoku-'+day()+'.png')));save.disabled=true;
  button('Cambia grafica',actions,()=>editArt(g.id,a),'secondary');
  if(state.completedDate)button('Elimina dall’archivio',actions,()=>{if(confirm('Eliminare solo questo obiettivo completato? Lo storico del Daimoku resterà disponibile.')){if(commit(d=>{d.goals=d.goals.filter(x=>x.id!==g.id)}))render()}},'secondary');
  const item={g,state,c,pct,total,bar,fill,extra,note,prepared:null,last:-1};cards.push(item);
  prepareArt(g).then(prepared=>{if(!a.isConnected)return;item.prepared=prepared;view.disabled=false;save.disabled=false;updateCard(item,true)}).catch(()=>{if(a.isConnected)el('p','Impossibile caricare l’immagine. Puoi cambiarla.',picture,'hint')});
  updateCard(item,true);
}
function updateCard(item,force=false){
  const {g,state,c,pct,total,bar,fill,extra,note}=item;
  const live=!state.completedDate&&g.from<=day()?elapsed():0;
  const t={seconds:state.saved.seconds+live,count:state.saved.count+estimated(live,timerRate())};
  const p=Math.min(1,metric(g,t)/target(g));const percent=state.completedDate?100:Math.min(100,p*100);
  const display=percent>=100?'100%':(percent<1&&percent>0?percent.toLocaleString('it-IT',{maximumFractionDigits:2}):Math.floor(percent*10)/10===Math.floor(percent)?String(Math.floor(percent)): (Math.floor(percent*10)/10).toLocaleString('it-IT'))+'%';
  pct.textContent=display;total.textContent=g.unit==='hours'?dec(t.seconds/3600)+' / '+dec(g.amount)+' ore':num(t.count)+' / '+dec(g.amount)+' Nam';
  extra.textContent=g.unit==='hours'?countLabel(t.count):fmt(t.seconds)+' di pratica';
  fill.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(Math.round(percent*100)/100));
  note.hidden=live<=0;note.textContent=live>0?(p>=1?'Traguardo in questa sessione! Concludi e salva per confermarlo.':'Colore in anteprima · Concludi e salva per conservarlo.'):'';
  if(item.prepared&&(force||Math.abs(p-item.last)>.00025||p===1&&item.last!==1)){paint(c,g,p,item.prepared);item.last=p}
}
function editArt(id,a){
  if(a.querySelector('form'))return;const g=data.goals.find(x=>x.id===id);if(!g)return;
  const f=el('form','',a);const field=(title,help,control)=>{const l=el('label',title,f);el('small',help,l);l.append(control);return control};
  const sel=document.createElement('select');artOptions(sel,g.art);field('Soggetto','Scegli una nuova opera senza perdere il progresso.',sel);button('Sfoglia la galleria',f,()=>galleryDialog(sel),'secondary');const editPreview=el('img','',f,'art-preview');editPreview.alt='Anteprima dell’opera';preview(sel,editPreview);sel.onchange=()=>preview(sel,editPreview);
  const file=document.createElement('input');file.type='file';file.accept='image/*';field('Foto personale','Facoltativa se vuoi mantenere la foto già salvata.',file);
  const color=document.createElement('input');color.type='color';color.value=g.color;field('Cornice','Scegli il colore del bordo.',color);
  const dir=document.createElement('select');dir.append(...directions.map(([v,n])=>new Option(n,v)));dir.value=g.direction;field('Colorazione','Scegli come rivelare i colori.',dir);sel.onchange=()=>{preview(sel,editPreview);if(GALLERY_MAP[sel.value])dir.value='bloom'};
  const actions=el('div','',f,'actions');el('button','Salva modifiche',actions);button('Annulla',actions,()=>f.remove(),'secondary');
  f.onsubmit=async e=>{e.preventDefault();try{const img=sel.value==='custom'?(file.files[0]?await photo(file.files[0]):g.photo):'';if(sel.value==='custom'&&!img)return alert('Seleziona una foto.');if(commit(d=>{const dest=d.goals.find(x=>x.id===id);if(dest)Object.assign(dest,{art:sel.value,photo:img,color:color.value,direction:dir.value})}))render()}catch{alert('Immagine non leggibile')}};
}
const practiceAssistant=createPracticeAssistant({
  getState:()=>({running:data.timer.start!==null,elapsed:elapsed(),prefs:data.practice}),
  onStatus:({screen,sound,enableAudio})=>{
    if($('wakeStatus').textContent!==screen)$('wakeStatus').textContent=screen;
    if($('chimeStatus').textContent!==sound)$('chimeStatus').textContent=sound;
    $('enableAudio').hidden=!enableAudio;
  }
});
$('enableAudio').onclick=()=>void practiceAssistant.unlock();
function tick(){
  const s=elapsed();$('clock').textContent=fmt(s);$('count').textContent=num(estimated(s,timerRate()))+' Nam myoho renge kyo';
  $('timerRate').textContent='Conteggio: '+timerRate()+' recitazioni/minuto'+(data.timer.rate!==null?' · ritmo della sessione':'');
  $('start').disabled=data.timer.start!==null;$('pause').disabled=data.timer.start===null;$('save').disabled=s<=0;practiceAssistant.tick();
}
$('start').onclick=()=>{if(data.timer.start===null&&commit(d=>{d.timer.start=Date.now();d.timer.rate=d.timer.rate||currentRate()})){practiceAssistant.sync({userGesture:true});tick()}};
$('pause').onclick=()=>{if(data.timer.start!==null){const s=elapsed(),rate=timerRate();if(commit(d=>{d.timer={elapsed:s,start:null,rate}})){practiceAssistant.sync();tick()}}};
$('save').onclick=()=>{const s=elapsed(),rate=timerRate();if(s<=0)return;if(commit(d=>{d.sessions.push({date:day(),seconds:s,rate});d.timer={elapsed:0,start:null,rate:null}})){practiceAssistant.sync();render()}};
const manual=$('manual'),goal=$('goal');const m=manual.elements;
m.date.value=day();m.date.max=day();
goal.elements.from.value=day();const planned=new Date();planned.setDate(planned.getDate()+30);goal.elements.to.value=day(planned);
manual.onsubmit=e=>{e.preventDefault();const f=new FormData(manual),date=f.get('date'),seconds=Number(f.get('minutes'))*60;if(!validDate(date)||date>day()||!Number.isFinite(seconds)||seconds<=0||!Number.isFinite(seconds*currentRate()))return alert('Inserisci una data non futura e una durata valida.');if(commit(d=>{d.sessions.push({date,seconds,rate:currentRate()})})){m.minutes.value='';render()}};
artOptions(goal.elements.art,GALLERY[0]?.id||'photo-spring');preview(goal.elements.art,$('artPreview'));
goal.elements.art.onchange=()=>preview(goal.elements.art,$('artPreview'));$('browseGallery').onclick=()=>galleryDialog(goal.elements.art);
function updateAmount(){const hours=goal.elements.unit.value==='hours';$('amountLabel').textContent=hours?'Ore da raggiungere':'Numero di Nam myoho renge kyo da raggiungere';$('amountHelp').textContent=hours?'Inserisci il totale in ore, ad esempio 100.':'Inserisci il numero totale, ad esempio 1000000.';goal.elements.amount.min=hours?'0.01':'1';goal.elements.amount.step=hours?'any':'1'}
goal.elements.unit.onchange=updateAmount;updateAmount();
goal.onsubmit=async e=>{e.preventDefault();const f=new FormData(goal),g=Object.fromEntries(f);g.title=g.title.trim();g.amount=Number(g.amount);if(!g.title||!validDate(g.from)||!validDate(g.to)||g.from>g.to||!Number.isFinite(g.amount)||g.amount<=0||!Number.isFinite(g.amount*3600))return alert('Controlla il nome, il totale e le date dell’obiettivo.');try{g.photo=g.art==='custom'&&g.photo.size?await photo(g.photo):''}catch{return alert('Immagine non leggibile')}if(g.art==='custom'&&!g.photo)return alert('Scegli una immagine personale.');g.id=uid();if(commit(d=>d.goals.push(g))){goal.elements.title.value='';goal.elements.amount.value='';goal.elements.photo.value='';render();$('percorso').scrollIntoView()}};
function render(){
  tick();document.body.classList.toggle('dark',data.dark);const d=day();m.date.max=d;
  const t=totals(d,d);$('today').textContent='Oggi: '+fmt(t.seconds)+' · '+countLabel(t.count);
  cards=[];$('goals').replaceChildren();$('completedGoals').replaceChildren();
  let active=0,complete=0;for(const g of data.goals){const state=goalState(g,d);if(state.completedDate){complete++;goalCard(g,state,$('completedGoals'))}else{active++;goalCard(g,state,$('goals'))}}
  $('emptyGoals').hidden=active>0;$('completedPanel').hidden=complete===0;$('completedTitle').textContent='Obiettivi raggiunti ('+complete+')';if(complete&&active===0)$('completedPanel').open=true;else if(complete&&window.location.hash==='#percorso')$('completedPanel').open=true;
  const h=$('history');h.replaceChildren();const days=[...new Set(data.sessions.map(s=>s.date))].sort().reverse();if(!days.length)el('p','Nessuna sessione registrata.',h,'hint');
  for(const date of days){const a=el('div','',h,'day-row'),t=totals(date,date);el('strong',dateLabel(date)+' · '+fmt(t.seconds)+' · '+countLabel(t.count),a);data.sessions.forEach((s,i)=>{if(s.date!==date)return;const r=el('div','',a,'session-row');el('span',fmt(s.seconds)+' · '+countLabel(estimated(s.seconds,rateOf(s)))+' ('+rateOf(s)+'/min)',r);button('Elimina sessione',r,()=>{if(confirm('Eliminare questa sessione? I totali e gli obiettivi collegati verranno aggiornati.')){if(commit(d=>d.sessions.splice(i,1)))render()}},'secondary')})}
  const st=$('stats');st.replaceChildren();const grid=el('div','',st,'stats-grid');const now=new Date(),week=new Date(now);week.setDate(now.getDate()-(now.getDay()+6)%7);
  for(const [label,from] of [['Settimana',day(week)],['Mese',d.slice(0,7)+'-01'],['Semestre',d.slice(0,4)+(now.getMonth()<6?'-01-01':'-07-01')],['Anno',d.slice(0,4)+'-01-01'],['Totale','0000-01-01']]){const n=totals(from,d),cell=el('div','',grid,'stat');el('span',label,cell);el('strong',fmt(n.seconds),cell);el('span',countLabel(n.count),cell)}
}
const pf=$('practiceForm'),pm=pf.elements;
function updatePracticeOptions(){pm.minutes.disabled=!pm.reminder.checked;}
function syncPractice(){pm.keepScreen.checked=data.practice.keepScreen;pm.reminder.checked=data.practice.reminder;pm.minutes.value=String(data.practice.minutes);updatePracticeOptions();}
pf.onchange=()=>{updatePracticeOptions();$('practiceSettingsStatus').textContent='Salva le modifiche per applicarle.';};
pf.onsubmit=e=>{e.preventDefault();const p=normalizePractice({keepScreen:pm.keepScreen.checked,reminder:pm.reminder.checked,minutes:Number(pm.minutes.value)});
  if(commit(d=>{d.practice=p})){syncPractice();practiceAssistant.sync({userGesture:true});$('practiceSettingsStatus').textContent='Impostazioni salvate.'}};
$('testChime').onclick=async()=>{$('practiceSettingsStatus').textContent=(await practiceAssistant.test())?'Suono di prova riprodotto.':'L’audio non è disponibile. Controlla le impostazioni del browser.'};
const rf=$('rateForm'),rm=rf.elements;
function updateRatePreview(){const personal=rm.mode.value==='personal';$('personalRateField').hidden=!personal;rm.rate.disabled=!personal;rm.rate.required=personal;const rate=personal?Number(rm.rate.value):STANDARD;$('ratePreview').textContent=validRate(rate)?'20 minuti = '+num(rate*20)+' Nam · 1 ora = '+num(rate*60)+' Nam':'Inserisci un numero intero valido da 1 a 600.'}
function syncRate(){rm.mode.value=data.mode;rm.rate.value=data.personalRate;updateRatePreview()}
rf.oninput=()=>{updateRatePreview();$('rateStatus').textContent=''};rf.onchange=updateRatePreview;
rf.onsubmit=e=>{e.preventDefault();const mode=rm.mode.value,rate=Number(rm.rate.value);if(mode==='personal'&&!validRate(rate))return;if(commit(d=>{d.mode=mode;if(mode==='personal')d.personalRate=rate})){syncRate();tick();$('rateStatus').textContent='Metodo salvato: '+currentRate()+' recitazioni al minuto.'}};
$('theme').onclick=()=>{if(commit(d=>d.dark=!d.dark))render()};
$('backup').onclick=()=>{let content=data;if(readFailed){try{download(new Blob([localStorage.getItem(KEY)||''],{type:'application/json'}),'daimoku-backup-originale.json');return}catch{}}let season='auto';try{season=localStorage.getItem('daimoku-season')||'auto'}catch{}download(new Blob([JSON.stringify({...content,season})],{type:'application/json'}),'daimoku-backup.json')};
$('restore').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const raw=JSON.parse(await file.text()),next=normalize(raw);if(confirm('Ripristinare il backup e sostituire i dati attuali?')){if(commit(d=>{Object.assign(d,next)},{replace:true})){if(['auto','spring','summer','autumn','winter'].includes(raw.season)){const select=$('seasonSelect');select.value=raw.season;select.dispatchEvent(new Event('change'))}syncRate();syncPractice();practiceAssistant.sync();render()}}}catch{alert('Backup non valido. Nessun dato è stato sostituito.')}finally{e.target.value=''}};
$('clear').onclick=()=>{if(confirm('Cancellare definitivamente tutti i dati locali, anche gli obiettivi in corso?')){if(commit(d=>Object.assign(d,fresh()),{replace:true})){syncRate();syncPractice();practiceAssistant.sync();render()}}};
syncRate();syncPractice();practiceAssistant.sync();render();setInterval(()=>void practiceAssistant.refreshWake(),20000);let lastDay=day();setInterval(()=>{tick();if(day()!==lastDay){lastDay=day();render()}else cards.forEach(item=>updateCard(item))},1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.warn);
