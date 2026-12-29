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

const AREAS={corpo:'Corpo',mente:'Mente',dinheiro:'Dinheiro',amor:'Amor',familia:'Família e casa',trabalho:'Trabalho',crescimento:'Crescimento',diversao:'Diversão'};
const CATEV={trabalho:['Trabalho','#c3a5ff'],saude:['Saúde','#ffb3d1'],pessoal:['Pessoal','#ffe0a3'],familia:['Família','#a9e6ff'],lazer:['Lazer','#b5f0c8']};
const CATS={mercado:'Mercado',comida:'Comer fora',casa:'Casa',transporte:'Transporte',saude:'Saúde',beleza:'Beleza e roupa',lazer:'Lazer',assinaturas:'Assinaturas',estudo:'Estudo',outros:'Outros'};
const CATK={mercado:/mercado|feira|acougue|padaria/,comida:/restaurante|ifood|lanche|almoco|jantar|cafe|pizza|bar\b/,casa:/aluguel|luz|agua|internet|condominio|gas\b|faxina|casa/,transporte:/uber|99|gasolina|onibus|metro|estacionamento|combustivel|carro/,saude:/farmacia|medico|dentista|academia|remedio|terapia|pilates/,beleza:/salao|unha|cabelo|roupa|sapato|maquiagem/,lazer:/cinema|show|festa|viagem|passeio|presente/,assinaturas:/netflix|spotify|assinatura|streaming/,estudo:/curso|livro|faculdade|escola|ingles/};

const base=()=>({v:1,name:'',theme:'rosa',born:today,avatar:{mode:'desenho',skin:'#eab893',hair:'repartido',hairc:'#4a2618',top:'#f5f0fa',eyes:'#4a2c1a',glasses:false,outfit:'blazer',acc:'nenhum',scene:'quarto',off:[]},hasFace:false,habits:[],quits:[],goals:[],board:[],events:[],supp:[],tasks:[],people:[],water:2000,cup:250,pages:20,sleepMin:7,income:0,savePct:10,budgets:{},fixed:[],boxes:[],wheel:Object.fromEntries(Object.keys(AREAS).map(k=>[k,5])),order:[],hidden:[],voice:{}});
let S={core:base()};            // documentos: core, d-AAAA-MM (dias), t-AAAA-MM (dinheiro), n-AAAA-MM (notas)
let IMG={};                     // imagens carregadas
const C=()=>S.core;
const doc=k=>S[k]||(S[k]={});
const L=d=>S['d-'+d.slice(0,7)]?.[d.slice(8)]||{};
const W=d=>{const m=doc('d-'+d.slice(0,7));return m[d.slice(8)]||(m[d.slice(8)]={})};
const T=m=>S['t-'+m]?.items||[];
const TW=m=>{const x=doc('t-'+m);return x.items||(x.items=[])};
const months=p=>Object.keys(S).filter(k=>k.startsWith(p+'-')).map(k=>k.slice(2)).sort();
const isImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
function norm(c){const b=base(),o=Object.assign(b,c&&typeof c==='object'?c:{});o.avatar=Object.assign(base().avatar,o.avatar);o.wheel=Object.assign(base().wheel,o.wheel);for(const k of ['habits','quits','goals','board','events','supp','tasks','people','fixed','boxes','order','hidden'])if(!Array.isArray(o[k]))o[k]=[];if(!o.voice||typeof o.voice!=='object')o.voice={};for(const k in o.voice)if(typeof o.voice[k]?.text!=='string')delete o.voice[k];if(!Array.isArray(o.avatar.off))o.avatar.off=[];return o}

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
 if(ch&&S.core.name&&!OB)render()}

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
 catch(e){store.fail++;status(e?.code==='quota_exceeded'?'Espaço cheio, exporte um backup':'Não salvou, tentando de novo');store.timer=setTimeout(flush,Math.min(60000,3000*2**store.fail))}
 finally{store.busy=false}}
function status(t){const e=$('#stat');if(e)e.textContent=t||{conta:'Salvo na sua conta',navegador:'Salvo neste navegador',memoria:'Sem salvamento aqui'}[store.demo?'':store.mode]||'Demonstração'}
async function saveImg(id,src){IMG[id]=src;if(store.demo||!isImg(src))return;if(store.mode==='conta')try{await store.imgs.doc(id).set({src});return}catch(e){if(e?.code!=='invalid_argument'||Object.keys(store.saved).length)throw e;store.mode=idb.db?'navegador':'memoria'}if(store.mode==='navegador')await idb.set('img:'+id,src)}
async function dropImg(id){if(store.demo)return;try{if(store.mode==='conta')await store.imgs.doc(id).delete();else if(store.mode==='navegador')await idb.del('img:'+id)}catch{}}
const asked=new Set();
function img(id){if(IMG[id])return IMG[id];if(!asked.has(id)&&!store.demo){asked.add(id);(async()=>{try{const s=store.mode==='conta'?(await store.imgs.doc(id).get()).data()?.src:store.mode==='navegador'?await idb.get('img:'+id):null;if(isImg(s)){IMG[id]=s;render()}}catch{asked.delete(id)}})()}return ''}
// Toda alteração passa por aqui: salva e oferece desfazer.
function act(fn,msg,keep){const before=JSON.stringify(S);fn();commit();render();if(msg)toast(msg,keep?null:()=>{S=JSON.parse(before);commit();render()})}

// ---------- cálculos ----------
const occ=d=>C().events.filter(e=>e.rep==='year'?e.date.slice(5)===d.slice(5):Array.isArray(e.rep)?e.rep.includes(wd(d))&&d>=e.date&&!(e.ex||[]).includes(d):e.date===d).sort((a,b)=>(a.h??-1)-(b.h??-1));
const due=(h,d)=>(!h.days||h.days.includes(wd(d)))&&(h.born||'')<=d;
const dayHabits=d=>C().habits.filter(h=>!h.off&&due(h,d));
function habitRatio(d,area){const hs=dayHabits(d).filter(h=>!area||h.area===area);return hs.length?hs.filter(h=>L(d).h?.[h.id]).length/hs.length:null}
const last=(n,to=today)=>Array.from({length:n},(_,i)=>add(to,i-n+1));
const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const active=d=>{const l=L(d);return !!(Object.keys(l.h||{}).length||l.water||l.sleep||l.pages||Object.keys(l.ev||{}).length||l.breath||l.at||(l.three||[]).some(x=>x.done)||l.mood||l.energy||l.focus)};
function streak(f=active){let d=f(today)?today:add(today,-1),n=0;while(f(d)&&n<2000){n++;d=add(d,-1)}return n}
const allDays=()=>months('d').flatMap(m=>Object.keys(S['d-'+m]).map(x=>m+'-'+x)).sort();
function dayXp(d){const l=L(d),c=C();return Object.keys(l.h||{}).length*10+(num(l.water)>=c.water?15:0)+(l.sleep?.h>=c.sleepMin&&l.sleep?.h<=9?15:0)+(num(l.pages)>=c.pages?10:0)+Object.keys(l.ev||{}).length*8+Object.keys(l.p||{}).length*8+(l.breath?5:0)+(l.at?5:0)+(Array.isArray(l.three)?l.three.filter(x=>x.done).length*8:0)}
function xp(){return allDays().reduce((s,d)=>s+dayXp(d),0)+C().tasks.filter(t=>t.done).length*5+C().goals.filter(g=>g.done).length*150+C().board.filter(b=>b.done).length*50+C().goals.reduce((s,g)=>s+(g.steps||[]).filter(x=>x.done).length*15,0)}
const lvl=x=>Math.floor(Math.sqrt(x/40))+1, lvXp=l=>40*(l-1)**2;
const boxCur=b=>num(b.start)+months('t').reduce((s,m)=>s+T(m).filter(t=>t.k==='save'&&t.box===b.id).reduce((a,t)=>a+t.val,0),0);
function fin(m){const t=T(m),s=k=>t.filter(x=>x.k===k).reduce((a,x)=>a+x.val,0);const i=s('in'),o=s('out'),g=s('save');return {i,o,g,left:i-o-g,pct:i?Math.round(g/i*100):0}}
const goalPct=g=>{if(g.done)return 100;if(num(g.of)>0)return clamp(Math.round(num(g.now)/g.of*100),0,100);const b=g.box&&C().boxes.find(x=>x.id===g.box);if(b&&b.goal)return clamp(Math.round(boxCur(b)/b.goal*100),0,100);const s=g.steps||[];return s.length?Math.round(s.filter(x=>x.done).length/s.length*100):0};
function area(k){const b=num(C().wheel[k],5),r=avg(last(7).filter(active).map(d=>habitRatio(d,k)));return r==null?b:Math.round((b*.6+r*4)*10)/10}
function attrs(){const c=C(),ds=last(7).filter(active),A=f=>avg(ds.map(f)),m=today.slice(0,7),f=fin(m);
 const z=(...x)=>{const v=avg(x);return v==null?null:Math.round(clamp(v,0,1)*100)};
 const sl=A(d=>L(d).sleep?Math.min(1,L(d).sleep.h/c.sleepMin):null),wa=A(d=>L(d).water!=null?Math.min(1,L(d).water/c.water):null);
 return {Energia:z(sl,wa,A(d=>L(d).energy?L(d).energy/5:null)),'Saúde':z(A(d=>habitRatio(d,'corpo')),wa),Mente:z(A(d=>habitRatio(d,'mente')),A(d=>L(d).mood?L(d).mood/5:null),A(d=>L(d).pages?Math.min(1,L(d).pages/c.pages):null)),
 Dinheiro:f.i?z(Math.min(1,f.pct/(c.savePct||10)),f.o<=f.i?1:.3):null,'Relações':z(A(d=>habitRatio(d,'amor')),A(d=>habitRatio(d,'familia')),c.people.length&&ds.length?Math.min(1,ds.reduce((s,d)=>s+Object.keys(L(d).p||{}).length,0)/3):null),Carreira:z(A(d=>habitRatio(d,'trabalho')),A(d=>habitRatio(d,'crescimento')))}}

// ---------- texto em português ----------
const WDN={domingo:0,dom:0,segunda:1,seg:1,terca:2,ter:2,quarta:3,qua:3,quinta:4,qui:4,sexta:5,sex:5,sabado:6,sab:6};
function money(s){const m=/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(\s*(?:reais|conto))?/i.exec(s);if(!m)return null;const val=+m[1].replace(/\./g,'')+(m[2]?+m[2].padEnd(2,'0')/100:0);const f=flat(s),k=/recebi|salario|ganhei|entrou|freela|vendi/.test(f)?'in':'out';
 let desc=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).replace(/\b(gastei|paguei|comprei|recebi|ganhei|entrou|reais|de|no|na|com|em)\b/gi,' ').replace(/\s+/g,' ').trim();
 const cat=k==='in'?'':Object.keys(CATK).find(c=>CATK[c].test(f))||'outros';return {val,k,cat,desc:cap(desc)||(k==='in'?'Entrada':CATS[cat])}}
function parseEvent(src,ref=today){let f=flat(src),s=src;const cut=m=>{s=s.slice(0,m.index)+' '.repeat(m[0].length)+s.slice(m.index+m[0].length);f=f.slice(0,m.index)+' '.repeat(m[0].length)+f.slice(m.index+m[0].length)};
 let h=null,date=null,rep=null,found=false,m;
 if(m=/\b(?:as |a partir das )?(\d{1,2})(?:h(\d{2})?|:(\d{2}))(?![\d])\b/.exec(f)){const H=+m[1],M=+(m[2]||m[3]||0);if(H<24&&M<60){h=H*60+M;found=true;cut(m)}}
 if(m=/\btodos? (?:os )?dias?\b/.exec(f)){rep=[0,1,2,3,4,5,6];cut(m);found=true}
 const W='(domingo|dom|segunda|seg|terca|ter|quarta|qua|quinta|qui|sexta|sex|sabado|sab)(?:-feira|s)?';
 if(m=new RegExp('\\btod[ao]s?(?: as| os)? '+W+'((?:\\s*(?:,|e)\\s*(?:tod[ao]s? )?'+W+')*)\\b').exec(f)){rep=[...m[0].matchAll(new RegExp('\\b'+W+'\\b','g'))].map(x=>WDN[x[1]]);cut(m);found=true}
 const nx=n=>add(ref,((n-wd(ref)+7)%7));
 if(m=/\bdepois de amanha\b/.exec(f)){date=add(ref,2);cut(m);found=true}else if(m=/\bamanha\b/.exec(f)){date=add(ref,1);cut(m);found=true}else if(m=/\bhoje\b/.exec(f)){date=ref;cut(m);found=true}
 const mk=(d,mo)=>{let y=+ref.slice(0,4),x=y+'-'+p2(mo)+'-'+p2(d);const t=D(x);if(t.getMonth()!==mo-1)return null;return x<ref?(y+1)+x.slice(4):x};
 if(!date&&(m=/\b(?:dia )?(\d{1,2})\/(\d{1,2})\b/.exec(f))&&(date=mk(+m[1],+m[2]))){cut(m);found=true}
 if(!date&&(m=new RegExp('\\b(?:dia )?(\\d{1,2}) de ('+MES.map(flat).join('|')+')\\b').exec(f))&&(date=mk(+m[1],MES.map(flat).indexOf(m[2])+1))){cut(m);found=true}
 if(!date&&(m=/\bdia (\d{1,2})\b/.exec(f))&&+m[1]<=31&&+m[1]>0){const r=D(ref);let y=r.getFullYear(),mo=r.getMonth();if(+m[1]<r.getDate())mo++;while(new Date(y,mo,+m[1]).getDate()!==+m[1])mo++;date=ymd(new Date(y,mo,+m[1]));cut(m);found=true}
 if(!date&&!rep&&(m=new RegExp('\\b(?:n[ao] |proxim[ao] )?'+W+'\\b').exec(f))){date=nx(WDN[m[1]]);cut(m);found=true}
 if(/aniversario/.test(f)&&date)rep='year';
 let title=s.replace(/\s+/g,' ').trim().replace(/^(tenho|marcar?|agendar?)\s+/i,'').replace(/\s+(às|as|a|na|no|em|dia|de)$/i,'').trim();
 const cat=/pilates|academia|treino|dentista|medic|corrid|yoga|terapia|consulta/.test(f)?'saude':/reuni|cliente|trabalho|call|gravar|projeto|evento/.test(f)?'trabalho':/mae|pai|filh|avo|familia|aniversario/.test(f)?'familia':/cinema|jantar|festa|show|praia|viagem/.test(f)?'lazer':'pessoal';
 return {found,ev:{id:uid(),title:cap(title)||'Compromisso',date:date||(rep&&rep!=='year'?ref:ref),h,dur:60,cat,rep}}}
function understand(txt,day){const out=[];for(let s of txt.split(/[;\n]|,(?!\d)/)){s=s.trim();if(!s)continue;const f=flat(s);let m;
  if(m=/\bdormi (?:umas )?(\d{1,2})(?:h| horas?)?(?: ?e meia|(\d{2}))?/.exec(f)){out.push({k:'sleep',v:clamp(+m[1]+(m[2]?+m[2]/60:/meia/.test(m[0])?.5:0),0,14)});continue}
  if(/\bagua\b|\bcopos?\b|bebi/.test(f)&&(m=/(\d+(?:,\d+)?) ?(ml|l\b|litros?|copos?)/.exec(f))){const n=+m[1].replace(',','.');out.push({k:'water',v:m[2]==='ml'?n:m[2][0]==='l'?n*1000:n*C().cup});continue}
  if(/\bli\b|pagina/.test(f)&&(m=/(\d+) ?pag/.exec(f))){out.push({k:'pages',v:+m[1]});continue}
  if(/\d/.test(f)&&(/r\$|reais/.test(f)||/^(gastei|paguei|comprei|recebi|ganhei|entrou)/.test(f)||(/^[a-z ]+ \d+(,\d{1,2})?$/.test(f)&&!/\bdia \d+$/.test(f)))){const x=money(s);if(x){out.push({k:'money',v:x});continue}}
  const hab=C().habits.find(h=>/^(fiz|feito|completei|cumpri)\b/.test(f)&&f.includes(flat(h.name))||flat(h.name)===f);if(hab){out.push({k:'habit',v:hab});continue}
  const e=parseEvent(s,day);out.push(e.found?{k:'event',v:e.ev}:{k:'task',v:cap(s)})}return out}
