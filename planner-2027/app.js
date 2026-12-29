// Desenha o livro, vira as páginas e responde a cliques, campos e gestos.
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
let flipping=false,nextTo=null,tT=0;
function render(){if(flipping)return;
 const f=document.activeElement,fid=f?.id,sel=fid&&f.selectionStart!=null&&f.type!=='number'?[f.selectionStart,f.selectionEnd]:null,sc={};
 document.querySelectorAll('[id^="sc-"]').forEach(e=>sc[e.id]=[e.scrollLeft,e.scrollTop]);
 document.documentElement.dataset.tema=thOf(C().theme);const [l,r]=pieces(),bar=navBar(),open=!shut();
 $('#root').innerHTML=`<div class="desk"><div class="book ${open?'':'shut'} ${wide()?'':'one'}" id="book">${l}${r}${open&&wide()?'<i class="rg" style="top:25%"></i><i class="rg" style="top:50%"></i><i class="rg" style="top:75%"></i>':''}</div></div>${bar?`<nav class="pill" aria-label="Páginas">${bar}</nav>`:''}`;
 if(!store.dirty.size)status();
 for(const k in sc){const e=document.getElementById(k);if(e)[e.scrollLeft,e.scrollTop]=sc[k]}
 {const n=$('#sc-pls'),b=n?.querySelector('[aria-current]');if(b&&n.scrollWidth>n.clientWidth)n.scrollLeft=b.offsetLeft-n.clientWidth/2+30}
 if(fid){const e=document.getElementById(fid);if(e&&!e.isContentEditable){e.focus({preventScroll:true});if(sel)try{e.setSelectionRange(...sel)}catch{}}}
 window.claude?.hot?.snapshot?.(()=>({v:3,pg,day,DR,OB:store.demo?null:OB,demo:store.demo}))}
function toast(t,undo){const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${undo?'<button>Desfazer</button>':'<span></span>'}`;e.hidden=false;if(undo)e.querySelector('button').onclick=()=>{e.hidden=true;undo()};clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,6000)}
function party(){if(quiet)return;$('#conf').innerHTML=Array.from({length:36},(_,i)=>`<i style="background:${['#6b1229','#cf8a9c','#e6c987','#a9c79d','#fff'][i%5]};--x:${(Math.random()-.5)*700}px;--y:${(Math.random()-.6)*620}px"></i>`).join('');setTimeout(()=>$('#conf').innerHTML='',1100)}

// Vira a página: guarda o que está à vista, muda o estado com fn e anima até o resultado.
function turn(nx,fn,after){if(flipping)return;const w=wide(),bk=$('#book'),was=shut(),done=()=>{flipping=false;render();after?.();const n=nextTo;nextTo=null;if(n!=null)flip(n)};
 document.activeElement?.blur?.();if(quiet||!bk?.animate){fn();render();scrollTo(0,0);after?.();return}
 const oL=bk.querySelector('.pg.l'),oR=bk.querySelector('.pg.r,.pg.cover');fn();const now=shut(),[nl,nr]=pieces();flipping=true;
 const mk=h=>{const t=document.createElement('template');t.innerHTML=h;const e=t.content.firstElementChild;e?.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));return e},T={duration:w?760:480,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'},an=[];
 bk.inert=true;scrollTo(0,0);const nav=$('nav.pill');if(nav)nav.innerHTML=navBar();
 if(w){const leaf=document.createElement('div');leaf.className='leaf '+(nx?'nx':'pv');const fr=nx?oR:oL,back=mk(nx?nl:nr),un=mk(nx?nr:nl),st=fr.querySelector('.in')?.scrollTop;leaf.append(fr);if(back){back.classList.add('bk');leaf.append(back)}if(un)bk.prepend(un);bk.append(leaf);if(st)fr.querySelector('.in').scrollTop=st;
  an.push(leaf.animate([{transform:'rotateY(0)'},{transform:`rotateY(${nx?-180:180}deg)`}],T));
  if(was||now){bk.classList.remove('shut');an.push(bk.animate([{transform:was?'translateX(-25%)':'none'},{transform:now?'translateX(-25%)':'none'}],T))}
 }else{const n=mk(nr);n.classList.add('ov');oR.classList.add('ov');bk.append(n);const top=nx?oR:n,f=[{transform:'perspective(1600px) rotateY(0)',opacity:1},{transform:'perspective(1600px) rotateY(-100deg)',opacity:.6}];top.style.zIndex=3;an.push(top.animate(nx?f:f.reverse(),T))}
 Promise.all(an.map(x=>x.finished)).then(done,done)}
function flip(to){if(OB)return;to=clamp(to,0,pages().length);if(flipping){nextTo=to;return}const a=wide()?lft(pg):pg,b=wide()?lft(to):to;if(a===b){pg=to;return render()}turn(b>a,()=>pg=to)}

const focusEd=k=>{const e=$('#ed-'+CSS.escape(k.replace(/:/g,'-')));if(e){e.focus();getSelection().selectAllChildren(e);e.scrollIntoView({block:'nearest'})}};
const freeze=()=>{const l=W(day);if(!Array.isArray(l.three))l.three=things(day);return l.three};
const curPg=()=>nextTo??pg;
const A={
 bGo:d=>flip(+d.n),bTurn:d=>{const n=+d.n,p=curPg();flip(wide()?(n>0?(p?lft(p)+2:1):(lft(p)<=1?0:lft(p)-2)):p+n)},
 bGoal:d=>flip(pgOf((d.k||'g')+':'+d.id)),bToday:()=>{day=today;flip(2)},bOpen:d=>{day=d.d;flip(2)},bDay:d=>{day=add(day,+d.n);render()},
 bRev:d=>{revM=shift(revM,+d.n);render()},
 bCloth:()=>{const k=Object.keys(TH);act(()=>C().theme=k[(k.indexOf(thOf(C().theme))+1)%k.length])},bTheme:d=>act(()=>C().theme=d.k),
 bDo:d=>{if(day>today)return toast('Esse dia ainda não chegou.');act(()=>{const x=freeze()[+d.n],r=refOf(x);x.t=txt(x);x.done=!x.done;if(r.a)r.a.done=x.done?day:'';else if(r.s&&!x.a)r.s.done=x.done});const l=things(day);if(l.length&&l.every(x=>x.done))party()},
 bSwap:d=>{const l=things(day),p=pool(day).filter(x=>!l.some(y=>y.g===x.g&&y.s===x.s&&y.a===x.a)),o=l[+d.n],n=p.find(x=>x.g!==o.g)||p[0];if(!n)return toast('Não há outra ação livre para hoje. Coloque mais passos nos seus sonhos.');act(()=>{freeze()[+d.n]={...n,done:false}})},
 bDrop:d=>act(()=>{freeze().splice(+d.n,1)},'Tirado deste dia'),
 bNum:d=>{const g=by(C().goals,d.id),of=num(g.of),w=of&&num(g.now)>=of,st=of>=1000?Math.max(10,10**Math.floor(Math.log10(of/20))):1;act(()=>{g.now=Math.max(0,+(num(g.now)+st*d.n).toFixed(2))});if(!w&&of&&g.now>=of){party();toast('Você chegou no número! Se é isso, toque em "realizei!".')}},
 bWd:d=>act(()=>{const g=by(C().goals,d.id),a=gDays(g),n=+d.n;g.days=a.includes(n)?a.filter(x=>x!==n):[...a,n].sort()}),
 bDone:d=>{const g=by(C().goals,d.id),dn=!g.done;act(()=>g.done=dn?today:'',dn?'Sonho realizado. Olha onde você chegou!':'');if(dn)party()},
 bGone:d=>act(()=>{C().goals=C().goals.filter(g=>g.id!==d.id);pg=1},'Sonho tirado do caderno'),
 bAgain:d=>act(()=>by(C().goals,d.id).steps.forEach(s=>{s.done=false;(s.acts||[]).forEach(a=>a.done='')}),'Passos desmarcados'),
 bStep:d=>{const s=by(by(C().goals,d.id).steps,d.s);act(()=>s.done=!s.done);if(s.done)party()},
 bStepAdd:d=>{const id=uid();act(()=>{const g=by(C().goals,d.id);(g.steps=g.steps||[]).push({id,t:'novo passo',done:false,acts:[]})});focusEd(`s:${d.id}:${id}`)},
 bStepDel:d=>act(()=>{const g=by(C().goals,d.id);g.steps=g.steps.filter(s=>s.id!==d.s)},'Passo tirado'),
 bActAdd:d=>{const id=uid();act(()=>{const s=by(by(C().goals,d.id).steps,d.s);(s.acts=s.acts||[]).push({id,t:'nova ação',min:15,done:''})});focusEd(`a:${d.id}:${d.s}:${id}`)},
 bActDel:d=>act(()=>{const s=by(by(C().goals,d.id).steps,d.s);s.acts=s.acts.filter(a=>a.id!==d.k)},'Ação tirada'),
 bSure:()=>{sure=!sure;render()},
 demo:()=>{A._b=[S,IMG,OB,pg];store.demo=true;turn(true,()=>{OB=null;S=demoData();pg=1})},demoOff:()=>{turn(false,()=>{store.demo=false;let p;[S,IMG,OB,p]=A._b||[{core:base()},{},newOb({open:true}),0];pg=p;if(OB)OB.open=true})},
 dl:async()=>{const j=await copyOf(),d=window.claude?.use?await wait(claude.use('downloads').catch(()=>null),3000):null;try{await d.save({filename:'meu-2027-'+today+'.json',data:new Blob([j],{type:'application/json'})});toast('Cópia baixada')}catch{toast('O arquivo não foi baixado. Tente copiar como texto.')}},
 cp:async()=>{try{await navigator.clipboard.writeText(await copyOf());toast('Copiado. Cole num lugar seguro.')}catch{toast('O navegador não deixou copiar. Tente baixar.')}},
 import:()=>$('#fback').click()};
const F={bAdd:()=>{const t=(DR['b-add']||'').trim();if(!t)return;DR['b-add']='';act(()=>{freeze().push({g:'',s:'',a:'',t:t.slice(0,140),min:0,done:false})})},paste:()=>{const t=$('#b-paste').value;if(t.trim())restore(t)}};

// ---------- cópia ----------
async function copyOf(){const I={};for(const p of [...C().goals.map(g=>g.pic),...C().extra])if(p?.t==='img')try{const s=IMG[p.img]||(store.mode==='conta'?(await store.imgs.doc(p.img).get()).data()?.src:await idb.get('img:'+p.img));if(isImg(s))I[p.img]=s}catch{}return JSON.stringify({app:'planner-2027',S,IMG:I})}
async function restore(t){let o;try{o=JSON.parse(t);if(o.app!=='planner-2027'||!o.S?.core)throw 0}catch{return toast('Este arquivo não parece ser uma cópia do caderno.')}
 const s={};for(const k in o.S)if(k==='core'||/^[dtn]-\d{4}-\d{2}$/.test(k))s[k]=o.S[k];if(store.demo){store.demo=false;[S,IMG]=A._b}const before=JSON.stringify(S),ob=OB;for(const k in o.IMG||{})if(/^[a-z0-9]+$/.test(k)&&isImg(o.IMG[k]))try{await saveImg(k,o.IMG[k])}catch{}
 S=s;S.core=norm(s.core);delete S.core.draft;migrate();OB=null;pg=1;commit();render();toast('Cópia aberta',()=>{S=JSON.parse(before);OB=ob;commit();render()})}

// ---------- fotos da pessoa ----------
const readImg=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),500)};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u});
async function addFiles(fs){let bad=0;if(!OB||OB.s)return;if(OB.mode==='troca')fs=fs.slice(0,1);if(fs.length>1)toast('Preparando as imagens…');for(const f of fs){if(OB.pics.length>=12){addPic();break}try{const i=await readImg(f);let s=Math.min(1,900/Math.max(i.width,i.height)),src='',q=.82;const c=document.createElement('canvas');do{c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',q);q-=.12;s*=.88}while(src.length>170000&&q>.2);const id=uid();await saveImg(id,src);if(!OB)return;addPic({t:'img',img:id})}catch{bad++}}if(bad)toast('Não consegui usar '+(bad===1?'uma imagem':bad+' imagens')+'. Tente JPG ou PNG.')}
$('#fimg').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};$('#fback').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)restore(await f.text())};
const canPic=()=>OB?.open&&OB.s===0,imgs=l=>[...(l||[])].filter(f=>f.type.startsWith('image/'));
document.addEventListener('dragover',e=>{if(canPic())e.preventDefault()});document.addEventListener('drop',e=>{if(canPic()&&e.dataTransfer?.files.length){e.preventDefault();addFiles(imgs(e.dataTransfer.files))}});
document.addEventListener('paste',e=>{const f=imgs(e.clipboardData?.files);if(f.length&&canPic()){e.preventDefault();addFiles(f)}});

// ---------- eventos ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');if(f){e.preventDefault();F[f.dataset.f]()}});
const target=k=>{const [f,g,s,a]=k.split(':'),G=by(C().goals,g);if(!G)return null;if(f==='g')return [G,s];const X=by(G.steps||[],s);if(!X)return null;return f==='s'?[X,a||'t']:[by(X.acts||[],a),k.split(':')[4]||'t']};
document.addEventListener('focusout',e=>{const k=e.target.dataset?.ed;if(!k)return;const t=target(k);if(!t?.[0])return;const v=e.target.textContent.replace(/\s+/g,' ').trim().slice(0,t[1]==='why'?300:120);if(!v&&['title','t'].includes(t[1])){e.target.textContent=t[0][t[1]];return}if((t[0][t[1]]||'')!==v){t[0][t[1]]=v;commit()}});
document.addEventListener('keydown',e=>{if(e.target.dataset?.ed){if(e.key==='Enter'){e.preventDefault();e.target.blur()}return}
 if(OB||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight')A.bTurn({n:1});if(e.key==='ArrowLeft'&&pg)A.bTurn({n:-1})});
document.addEventListener('change',e=>{const k=e.target.dataset?.bk,v=e.target.value;if(!k)return;if(k==='day'){if(/^\d{4}-\d\d-\d\d$/.test(v)){day=v;render()}return}const t=target(k);if(!t?.[0])return;if(t[1]==='due'){if(!/^\d{4}-\d\d-\d\d$/.test(v))return;act(()=>t[0].due=v)}else act(()=>t[0][t[1]]=Math.max(0,num(v)))});
document.addEventListener('input',e=>{const t=e.target,x=t.dataset||{};if(t.id==='gq'){gQ=t.value;return gDraw()}if(t.id==='ob-name'){OB.name=t.value;return saveOb()}if(t.id==='b-name'){C().name=t.value.trim();return commit()}if(t.id==='b-add')DR[t.id]=t.value;
 if(x.said){pic().said=t.value;const b=$('#obgo');if(b)b.disabled=!t.value.trim();saveOb()}
 if(x.line){W(x.line).line=t.value;commit()}if(x.rv){const [m,q]=x.rv.split(':'),r=C().rev;(r[m]=r[m]||{})[q]=t.value;commit()}});
{let x0=0,y0=0;document.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});document.addEventListener('touchend',e=>{if(OB||!e.target.closest?.('.book')||/INPUT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>2.2*Math.abs(dy))A.bTurn({n:dx<0?1:-1})},{passive:true})}
{let w=wide();addEventListener('resize',()=>{if(w!==wide()){w=wide();render()}})}
setInterval(()=>{const n=ymd(new Date());if(n!==today){if(day===today)day=n;today=n;render()}},20000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});addEventListener('pagehide',flush);

// ---------- exemplo ----------
function demoData(){const f=t=>({t:'gal',f:FOTOS.find(x=>x.t===t).f}),old=S,core={...base(),name:'Lia',ready:1,theme:C().theme};
 const G=[['Dez dias numa praia só minha','Praia ao pôr do sol','Pisar na areia com a sensação de ter merecido cada dia.','2027-09-10',2900,9000,'reais guardados',[1,3,5],'Separar R$ 25 por dia','Escolho a viagem quando bate a vontade de comprar por impulso.',[['Destino e datas escolhidos',['Comparar três destinos',20,'Conversar com a Ju sobre as datas',15]],['Passagem comprada',['Ver preço de passagem',10,'Separar R$ 200 na sexta',5]],['Roteiro pronto',['Salvar cinco lugares para conhecer',20]]]],
 ['Ter meu próprio negócio','Meu home office','O meu trabalho, do meu jeito, mesmo que comece pequeno.','2027-06-30',2,10,'clientes pagantes',[1,2,3,4,5],'Uma hora de foco antes do almoço','Mostro o meu trabalho sem esperar ficar perfeito.',[['Uma ideia clara, que as pessoas querem',['Escrever em uma frase para quem é',10,'Perguntar a uma pessoa o que a incomoda',20]],['Primeira versão, com preço',['Escrever a oferta em cinco linhas',20,'Mostrar para uma pessoa e só ouvir',20]],['Primeira cliente',['Mandar mensagem para três pessoas',20]],['Dez clientes',['Pedir uma indicação',10]]]],
 ['Correr 10 km','Correr em grupo','Quero sentir meu corpo forte.','2027-10-17',4,10,'quilômetros',[2,4,6],'Deixar o tênis na porta na véspera','Vou mesmo quando é só um pouquinho.',[['Correr 3 km sem parar',['Caminhar e trotar 25 minutos',25]],['Correr 5 km',['Correr leve com um podcast',30]],['Prova de 10 km',['Escolher a prova e me inscrever',15]]]],
 ['Morar no meu canto','Sala cheia de plantas','Um lugar com a minha cara e muita luz.','2027-11-30',1,6,'meses de reserva',[5,6],'Guardar uma parte na sexta','Decido com calma, sem pressa de agradar.',[['Saber quanto custa',['Listar os gastos de morar só',25]],['Reserva de três meses',['Cortar um gasto que não faz falta',15]],['Chaves na mão',['Visitar dois apartamentos',60]]]],
 ['Ler 12 livros','Ler mais livros','Aprender sem pressa, um capítulo por vez.','2027-12-20',1,12,'livros lidos',[0,1,2,3,4,5,6],'Ler 10 páginas antes de dormir','Deixo o celular em outro cômodo.',[['Três livros',['Escolher o próximo da lista',10]],['Seis livros',['Escrever três linhas sobre o que ficou',10]],['Doze livros',['Trocar um livro com alguém',10]]]]];
 core.goals=G.map((g,i)=>({id:uid(),title:g[0],pic:f(g[1]),why:g[2],due:g[3],now:g[4],of:g[5],unit:g[6],days:g[7],habit:g[8],att:g[9],steps:g[10].map((s,j)=>({id:uid(),t:s[0],due:'',done:i===2&&!j,acts:s[1].flatMap((a,k)=>k%2?[]:[{id:uid(),t:a,min:s[1][k+1],done:i===2&&!j?today:''}])}))}));
 S={core};for(let i=1;i<24;i++){const d=add(today,-i);if(i%5)W(d).three=pool(d).slice(0,3).map((x,j)=>({...x,min:x.min||15,done:(i+j)%4>0}))}W(add(today,-1)).line='Mandei a mensagem que eu estava adiando.';W(add(today,-3)).line='Corri na chuva e adorei.';const s=S;S=old;return s}

async function start(d={}){
 try{const o=await openStore();S=o||{core:base()};S.core=norm(S.core);migrate();const r=S.core.draft;if(r?.pics?.length){OB=r.v===3?r:newOb({mode:has()?'mais':'novo',open:true,name:r.name||'',pics:r.pics.map(p=>({id:p.id,said:p.said||'',q:p.q,...oldPic(p)}))});if(OB.s===2){OB.s=1;OB.i=OB.pics.length-1}OB.open=true}else if(!has())OB=newOb({name:r?.name||''})}
 catch{$('#root').innerHTML='<div class="desk"><div class="nt" style="text-align:center"><h1>Não consegui abrir o seu caderno</h1><p style="margin:14px 0 22px">Ele continua salvo. Confira a internet e tente de novo.</p><button class="mo pl p" id="again">Tentar de novo</button></div></div>';$('#again').onclick=()=>start(d);return}
 if(d.v===3){pg=d.pg||0;day=d.day||day;Object.assign(DR,d.DR||{});if(d.OB)OB=d.OB;if(d.demo){A._b=[S,IMG,OB,0];store.demo=true;OB=null;S=demoData()}}
 render()}
if(window.claude?.hot?.ready)claude.hot.ready(start);else start(window.claude?.hot?.data??{});
