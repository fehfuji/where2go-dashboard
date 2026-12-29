// Base: datas, dados, salvamento, desfazer e interpretação de texto.
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const D=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return ymd(d)};
const wd=s=>D(s).getDay();
const monday=s=>add(s,-((wd(s)+6)%7));
const diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const num=(v,d=0)=>Number.isFinite(+v)&&v!==''&&v!==null?+v:d;
const brl=n=>num(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:Number.isInteger(num(n))?0:2});
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DIA=['dom','seg','ter','qua','qui','sex','sáb'];
const DIAL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const dbr=s=>D(s).getDate()+' de '+MES[D(s).getMonth()];
const hm=m=>m==null?'':p2(Math.floor(m/60))+':'+p2(m%60);
const mh=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(s||'');return m?+m[1]*60+ +m[2]:null};
const flat=s=>[...String(s)].map(c=>(c.normalize('NFD')[0]||c).toLowerCase()).join('');
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
let today=ymd(new Date());

const base=()=>({v:3,name:'',theme:'rosa',born:today,goals:[],extra:[],rev:{}});
let S={core:base()};            // documentos: core, d-AAAA-MM (dias), t-AAAA-MM (dinheiro), n-AAAA-MM (notas)
let IMG={};                     // imagens carregadas
const C=()=>S.core;
const doc=k=>S[k]||(S[k]={});
const L=d=>S['d-'+d.slice(0,7)]?.[d.slice(8)]||{};
const W=d=>{const m=doc('d-'+d.slice(0,7));return m[d.slice(8)]||(m[d.slice(8)]={})};
const T=m=>S['t-'+m]?.items||[];
const months=p=>Object.keys(S).filter(k=>k.startsWith(p+'-')).map(k=>k.slice(2)).sort();
const isImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const norm=c=>{const o=Object.assign(base(),c&&typeof c==='object'?c:{});for(const k of ['goals','extra'])if(!Array.isArray(o[k]))o[k]=[];if(!o.rev||typeof o.rev!=='object')o.rev={};return o};
const has=()=>!!(C().ready||C().name||C().goals.length);

// ---------- salvamento ----------
const store={mode:'memoria',saved:{},dirty:new Set(),busy:false,timer:0,fail:0,col:null,imgs:null,demo:false};
const idb={db:null,
 open(){return new Promise(r=>{try{const q=indexedDB.open('planner2027',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{idb.db=q.result;r(true)};q.onerror=()=>r(false);setTimeout(()=>r(!!idb.db),3000)}catch{r(false)}})},
 run(m,f){return new Promise((ok,no)=>{const t=idb.db.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})},
 set:(k,v)=>idb.run('readwrite',s=>s.put(v,k)),get:k=>idb.run('readonly',s=>s.get(k)),del:k=>idb.run('readwrite',s=>s.delete(k)),
 async all(){const [k,v]=await Promise.all([idb.run('readonly',s=>s.getAllKeys()),idb.run('readonly',s=>s.getAll())]);return Object.fromEntries(k.map((x,i)=>[x,v[i]]))}};
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(undefined),ms))]);

async function openStore(){
 const hasIdb=await idb.open();let local={};
 if(hasIdb)try{local=await idb.all()}catch{}
 const docs=Object.fromEntries(Object.entries(local).filter(([k])=>!k.startsWith('img:')));
 store.mode=hasIdb?'navegador':'memoria';
 if(window.claude?.use){
  const got=await wait(Promise.all([claude.use('db'),claude.use('user')]),15000);
  const [db,user]=got||[];
  if(db&&user){
   const [id,can]=await Promise.all([user.id(),user.can('data.write')]);
   if(id&&can!==false){
    const col=db.collection('data/users/'+id),snap=await wait(col.get(),15000);
    if(!snap||(snap.empty&&snap.metadata.fromCache))throw new Error('nuvem sem resposta');
    store.col=col;store.imgs=db.collection('data/users/'+id+'/lists/img');store.mode='conta';
    if(!snap.empty){const o={};snap.docs.forEach(x=>{o[x.id]=JSON.parse(JSON.stringify(x.data()));store.saved[x.id]=JSON.stringify(o[x.id])});col.onSnapshot(remote,()=>{});return o.core?o:null}
    col.onSnapshot(remote,()=>{});
    if(docs.core){S=docs;setTimeout(async()=>{commit();for(const [k,v] of Object.entries(local))if(k.startsWith('img:'))await saveImg(k.slice(4),v)},0);return docs}
    return null}}}
 for(const k in docs)store.saved[k]=JSON.stringify(docs[k]);
 return docs.core?docs:null}

function remote(snap){if(store.demo||snap.metadata.fromCache||snap.metadata.hasPendingWrites||store.busy)return;let ch=false;
 snap.docs.forEach(x=>{const j=JSON.stringify(x.data());if(store.dirty.has(x.id)||store.saved[x.id]===j)return;store.saved[x.id]=j;S[x.id]=JSON.parse(j);if(x.id==='core')S.core=norm(S.core);ch=true});
 if(ch){migrate();if(has()&&!OB)render()}}

function commit(){if(store.demo)return;for(const k in store.saved)if(!S[k])S[k]={};
 for(const k in S)if(JSON.stringify(S[k])!==store.saved[k])store.dirty.add(k);
 if(store.dirty.size){status('Salvando');clearTimeout(store.timer);store.timer=setTimeout(flush,store.mode==='conta'?500:60)}}
async function flush(){if(store.busy||store.demo||!store.dirty.size)return;store.busy=true;
 try{while(store.dirty.size){const k=[...store.dirty][0],j=JSON.stringify(S[k]);store.dirty.delete(k);if(j===store.saved[k])continue;
   try{if(store.mode==='conta')await store.col.doc(k).set(JSON.parse(j));else if(store.mode==='navegador')await idb.set(k,JSON.parse(j));store.saved[k]=j}
   catch(e){store.dirty.add(k);
    if(store.mode==='conta'&&e?.code==='invalid_argument'&&!Object.keys(store.saved).length){store.mode=idb.db?'navegador':'memoria';continue}
    throw e}}
  store.fail=0;status()}
 catch(e){store.fail++;status(e?.code==='quota_exceeded'?'Espaço cheio, baixe uma cópia':'Não salvou, tentando de novo');store.timer=setTimeout(flush,Math.min(60000,3000*2**store.fail))}
 finally{store.busy=false}}
function status(t){const e=$('#stat');if(e)e.textContent=t||{conta:'Salvo na sua conta',navegador:'Salvo neste navegador',memoria:'Sem salvamento aqui'}[store.demo?'':store.mode]||''}
async function saveImg(id,src){IMG[id]=src;if(store.demo||!isImg(src))return;if(store.mode==='conta')try{await store.imgs.doc(id).set({src});return}catch(e){if(e?.code!=='invalid_argument'||Object.keys(store.saved).length)throw e;store.mode=idb.db?'navegador':'memoria'}if(store.mode==='navegador')await idb.set('img:'+id,src)}
async function dropImg(id){if(store.demo)return;try{if(store.mode==='conta')await store.imgs.doc(id).delete();else if(store.mode==='navegador')await idb.del('img:'+id)}catch{}}
const asked=new Set();
function img(id){if(IMG[id])return IMG[id];if(!asked.has(id)&&!store.demo){asked.add(id);(async()=>{try{const s=store.mode==='conta'?(await store.imgs.doc(id).get()).data()?.src:store.mode==='navegador'?await idb.get('img:'+id):null;if(isImg(s)){IMG[id]=s;render()}}catch{asked.delete(id)}})()}return ''}
// Toda alteração passa por aqui: salva e oferece desfazer.
function act(fn,msg,keep){const before=JSON.stringify(S);fn();commit();render();if(msg)toast(msg,keep?null:()=>{S=JSON.parse(before);commit();render()})}

// ---------- cálculos ----------
const by=(a,id)=>a.find(x=>x.id===id);
const allDays=()=>months('d').flatMap(m=>Object.keys(S['d-'+m]).map(x=>m+'-'+x)).sort();
const goalPct=g=>{if(g.done)return 100;if(num(g.of)>0)return clamp(Math.round(num(g.now)/g.of*100),0,100);const s=g.steps||[];return s.length?Math.round(s.filter(x=>x.done).length/s.length*100):0};
// Planners da versão antiga: leva para cada sonho a foto do mural, o hábito, a atitude e o cofrinho. Nada é apagado do que estava salvo.
const CENA={praia:'Praia ao pôr do sol',aviao:'Viajar de avião',casa:'Casa de família com quintal',montanha:'Montanhas e floresta',livros:'Ler mais livros',amor:'Coração com as mãos',negocio:'Minha própria loja',corrida:'Correr em grupo'};
const oldPic=b=>b.t==='img'?{t:'img',img:b.img}:{t:'gal',f:(FOTOS.find(x=>x.t===CENA[b.img])||FOTOS[0]).f};
function migrate(){const c=C(),bd=(c.board||[]).filter(b=>b.t==='img'||b.t==='cena');
 if((c.v||1)<3){c.extra=[...c.extra,...bd.filter(b=>!b.goal).map(b=>({id:b.id,...oldPic(b)}))];c.v=3}
 for(const g of c.goals){if(!g.pic){const b=bd.find(b=>b.goal===g.id);if(b)g.pic=oldPic(b)}
  if(g.habit==null){const h=(c.habits||[]).find(h=>h.goal===g.id&&!h.off);g.habit=h?.name||'';if(h&&!g.days)g.days=h.days||[0,1,2,3,4,5,6]}
  if(g.att==null)g.att=(g.atts||[])[0]||'';
  const x=g.box&&(c.boxes||[]).find(b=>b.id===g.box);if(x&&x.goal&&!num(g.of))Object.assign(g,{of:x.goal,now:num(x.start)+months('t').flatMap(T).filter(t=>t.k==='save'&&t.box===x.id).reduce((a,t)=>a+num(t.val),0),unit:'reais guardados'})}}
