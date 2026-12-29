// O caderno: tela principal. Capa, visão + dia, uma página dupla por sonho, ano e revisão.
// pg é a página aberta (0 = capa). No computador aparecem duas por vez; no celular, uma.
const BY=2027,TH={rosa:'Rosa',verde:'Verde',azul:'Azul',manteiga:'Manteiga'},OLD={magenta:'rosa',noite:'azul',floresta:'verde',claro:'rosa'};
const thOf=t=>TH[t]?t:OLD[t]||'rosa';
let pg=0,flipping=false,later=false,nextTo=null,revM='',swapFor='';
const wide=()=>innerWidth>=880;
const pages=()=>['visao','dia',...C().goals.flatMap(g=>['g:'+g.id,'p:'+g.id]),'ano','dias','rever','mes'];
const pgOf=k=>pages().indexOf(k)+1;
const MS=i=>MES[i].slice(0,3),dsh=s=>s?D(s).getDate()+' '+MS(D(s).getMonth())+(s.slice(0,4)===String(BY)?'':' '+s.slice(2,4)):'';
const n2=i=>p2(i+1);
const gPic=g=>C().board.find(b=>b.goal===g.id&&(b.t==='img'||b.t==='cena'));
const gImg=(g,c='')=>{const b=gPic(g);return b?picView(b,c):`<span class="nopic ${c}">${ic(AI[g.area]||'goal')}</span>`};
const gDays=g=>Array.isArray(g.days)?g.days:[1,2,3,4,5];
// Passo sem data ganha uma, dividida entre o começo do ano e o prazo do sonho.
const sDue=(g,i)=>{const s=g.steps[i];if(s.due)return s.due;const a=today>BY+'-01-01'&&!g.steps.some(x=>x.done)?today:BY+'-01-01',b=g.due||BY+'-12-31',n=diff(a,b);return n>0?add(a,Math.round(n*(i+1)/g.steps.length)):b};

// ---------- as três coisas do dia ----------
const refOf=x=>{const g=by(C().goals,x.g),s=g&&by(g.steps||[],x.s);return {g,s,a:s&&x.a?by(s.acts||[],x.a):null}};
function pool(d){const qs=C().goals.filter(g=>!g.done&&gDays(g).includes(wd(d))).map(g=>(g.steps||[]).filter(s=>!s.done).flatMap(s=>{const a=(s.acts||[]).filter(a=>!a.done);return a.length?a.map(a=>({g:g.id,s:s.id,a:a.id,t:a.t,min:num(a.min)})):[{g:g.id,s:s.id,a:'',t:s.t,min:0}]})).filter(q=>q.length);
 if(!qs.length)return [];const k=((diff('2026-01-01',d)%qs.length)+qs.length)%qs.length,r=[...qs.slice(k),...qs.slice(0,k)],sk=Math.max(0,diff(today,d)),out=[];
 for(let i=0;i<Math.max(...r.map(q=>q.length));i++)r.forEach(q=>{if(i<q.length)out.push(q[(i+sk)%q.length])});return out}
const things=d=>{const l=L(d);return Array.isArray(l.three)?l.three:d<today?[]:pool(d).slice(0,3).map(x=>({...x,done:false}))};
const shown=d=>(L(d).three||[]).some(x=>x.done)||Object.keys(L(d).h||{}).length>0;
const minOf=(d,g)=>(L(d).three||[]).reduce((a,x)=>a+(x.done&&(!g||x.g===g)?num(x.min):0),0);
const hrs=m=>m<60?m+' min':(m/60).toFixed(m%60?1:0).replace('.',',')+' h';
const bookDays=()=>allDays().filter(d=>d<=today);

// ---------- pedaços ----------
const ed=(k,t,l,ph='')=>`<span class="ed" contenteditable="plaintext-only" spellcheck="true" role="textbox" aria-label="${esc(l)}" data-ed="${esc(k)}" data-ph="${esc(ph)}" id="ed-${esc(k.replace(/:/g,'-'))}">${esc(t)}</span>`;
const dt=(k,v,txt,l)=>`<label class="dt">${txt}<input type="date" aria-label="${esc(l)}" id="dt-${esc(k.replace(/:/g,'-'))}" data-bk="${esc(k)}" value="${esc(v||'')}"></label>`;
const hd=(a,b='')=>`<div class="mo hd"><span>${a}</span><span>${b}</span></div>`;
const lkb=(a,t,x='')=>`<button type="button" class="mo lb" data-a="${a}" ${x}>${t}</button>`;
const pill=(a,t,x='',c='')=>`<button type="button" class="mo pl ${c}" data-a="${a}" ${x}>${t}</button>`;
const cover=()=>`<button type="button" class="pg cover" data-a="bGo" data-n="1" aria-label="Abrir o caderno"><span class="ttl"><i>meu</i><b>${BY}</b><i>dos sonhos</i></span><span class="mo">toque para abrir</span></button>`;
const ttl=`<h1 class="ttl"><i>meu</i><b>${BY}</b><i>dos sonhos</i></h1>`;

const PG={
 visao(){const c=C(),gs=c.goals,ex=c.board.filter(b=>(b.t==='img'||b.t==='cena')&&!b.goal),tiles=[...gs.filter(gPic).map(g=>`<button data-a="bGoal" data-id="${esc(g.id)}" aria-label="${esc(g.title)}">${gImg(g)}</button>`),...ex.map(b=>`<button data-a="go" data-v="mural" aria-label="Imagem do mural">${picView(b)}</button>`)].slice(0,8),n=tiles.length;
  return `${ttl}${n?`<div class="clg n${n}">${tiles.join('')}</div>`:''}<ol class="gl">${gs.map((g,i)=>`<li><button data-a="bGoal" data-id="${esc(g.id)}"><span class="mo">${n2(i)}</span><span class="${g.done?'dn':''}">${esc(g.title)}</span><span class="mo">${g.done?'feito':g.due?'até '+MES[D(g.due).getMonth()]:''}</span></button></li>`).join('')||'<li class="ital" style="padding:20px 0">Seu primeiro sonho começa com uma imagem.</li>'}</ol>
  <div class="row wrap" style="gap:8px">${pill('bNew','novo sonho','','p')}${loose().length?pill('life',loose().length===1?'1 imagem sem plano':loose().length+' imagens sem plano'):''}${pill('bGo','o ano',`data-n="${pgOf('ano')}"`)}${pill('bMore','mais')}${store.demo?pill('demoOff','criar o meu'):''}</div><div class="ft"><span class="ital">${store.demo?'':c.name?'de '+esc(c.name):''}</span><span class="ital" id="stat"></span></div>`},
 dia(){const l=L(day),d=D(day),y=d.getFullYear(),T3=things(day),hb=C().habits.filter(h=>!h.off&&due(h,day)),at=attToday(),left=diff(today,BY+'-01-01'),tot=T3.reduce((a,x)=>a+num(x.min),0),dn=T3.filter(x=>x.done).length;
  return `${hd(day===today?'hoje':'página do dia',y===BY?`Nº ${String(diff(BY+'-01-01',day)+1).padStart(3,'0')} / 365`:left>0?(left===1?`${BY} começa amanhã`:`faltam ${left} dias para ${BY}`):'')}
  <div class="date">${lkb('bDay','‹ '+dsh(add(day,-1)),'data-n="-1" aria-label="Dia anterior"')}<label class="dt"><span class="mo">${DIAL[d.getDay()]}</span><b>${p2(d.getDate())}</b><span>${MES[d.getMonth()]}</span><small class="mo">${y}</small><input type="date" aria-label="Escolher o dia" id="dt-day" data-bk="day" value="${day}"></label>${lkb('bDay',dsh(add(day,1))+' ›','data-n="1" aria-label="Próximo dia"')}</div>
  <h2 class="sc"><i>${day===today?'hoje,':'o dia,'}</i> ${T3.length===1?'uma coisa':T3.length?T3.length+' coisas':'página em branco'}<span class="mo end">${tot?hrs(tot):''}</span></h2>
  <div class="th">${T3.map((x,i)=>{const {g,s,a}=refOf(x),t=a?.t||(x.a?'':s?.t)||x.t;return `<div class="tk ${x.done?'dn':''}"><button class="bx" role="checkbox" aria-checked="${!!x.done}" aria-label="${esc(t)}" data-a="bDo" data-n="${i}">${ic('ok')}</button><div><div class="mo">${g?`<span class="sn">sonho ${n2(C().goals.indexOf(g))}${num(x.min)?' · ':''}</span>`:`avulsa${num(x.min)?' · ':''}`}${num(x.min)?num(x.min)+' min':''}${x.done?'':`${g?lkb('bSwap','trocar',`data-n="${i}"`):''}${lkb('bDrop','tirar',`data-n="${i}"`)}`}</div><p>${esc(t)}</p></div>${g?`<button class="mi" data-a="bGoal" data-id="${esc(g.id)}" aria-label="Abrir ${esc(g.title)}">${gImg(g)}</button>`:''}</div>`}).join('')||`<p class="ital">${day<today?'Nada marcado nesse dia.':'Nenhum passo para hoje. Que tal escolher uma coisa pequena?'}</p>`}</div>
  ${T3.length<6?`<form class="addl" data-f="bAdd">${inp('b-add','acrescentar uma coisa','maxlength="140"')}<button class="mo lb">pôr</button></form>`:''}
  ${hb.length?`<div class="mo sec">hábitos</div><div class="hb">${hb.map(h=>`<button data-a="habit" data-id="${esc(h.id)}" ${pr(l.h?.[h.id])}><i>${ic('ok')}</i>${esc(h.name)}</button>`).join('')}</div>`:''}
  ${at?`<button class="att2 ${l.at?'on':''}" data-a="att" ${pr(l.at)}><span class="mo">atitude do dia${l.at?' · vivida':''}</span><span class="ital">${esc(at.t)}</span></button>`:''}
  <label class="line"><span class="mo">uma linha para guardar deste dia</span><textarea id="b-line" rows="2" maxlength="300" data-line="${day}" placeholder="O que valeu hoje?">${esc(l.line||'')}</textarea></label>
  <div class="ft mo"><span>${dn} de ${T3.length} ${dn===1?'feita':'feitas'}</span><span>${day===today?'pequeno também conta':lkb('bToday','voltar para hoje')}</span></div>`},
 g(id){const c=C(),g=by(c.goals,id),i=c.goals.indexOf(g),p=goalPct(g),bx=c.boxes.find(b=>b.id===g.box),of=num(g.of),now=num(g.now),ml=Math.max(1,Math.ceil(diff(today>BY+'-01-01'?today:BY+'-01-01',g.due||BY+'-12-31')/30.4)),rate=(of-now)/ml,hb=c.habits.filter(h=>h.goal===id&&!h.off);
  return `${hd('sonho '+n2(i),g.done?'realizado em '+dsh(g.done):dt('g:'+id+':due',g.due,g.due?'até '+dsh(g.due):'pôr um prazo','Prazo'))}<p class="ital sm2">toque em qualquer palavra, número ou data para mudar</p><h2 class="gt">${ed('g:'+id+':title',g.title,'Nome do sonho')}</h2>
  <div class="ph2">${gImg(g)}<button type="button" class="mo pl" data-a="bSwapPic" data-id="${esc(id)}">trocar foto</button>${g.done?'<span class="stamp">realizado</span>':''}</div><p class="ital why">${ed('g:'+id+':why',g.why||'','Por que isso importa','Por que isso importa para você?')}</p>
  <div class="mo hd ln"><span>onde estou</span><span>${p} por cento</span></div>
  ${bx&&!of?`<div class="ms"><b>${brl(boxCur(bx))}</b><span>de ${brl(bx.goal)}</span><span class="end">${lkb('go','guardar mais ›','data-v="financas"')}</span></div>`:`<div class="ms"><button type="button" class="ci" data-a="bNum" data-id="${esc(id)}" data-n="-1" aria-label="Menos um">−</button><input type="number" inputmode="decimal" min="0" id="bn-${esc(id)}" data-bk="g:${esc(id)}:now" value="${now}" aria-label="Onde estou"><button type="button" class="ci" data-a="bNum" data-id="${esc(id)}" data-n="1" aria-label="Mais um">+</button><span>de</span><input type="number" inputmode="decimal" min="0" id="bo-${esc(id)}" data-bk="g:${esc(id)}:of" value="${of||''}" placeholder="?" aria-label="Quanto quero"><span style="flex:1">${ed('g:'+id+':unit',g.unit||'','O que estou contando','o quê?')}</span></div>`}
  <div class="pb"><i style="width:${p}%"></i></div>${!g.done&&of>now&&!(bx&&!of)?`<p class="ital sm2">${rate>.75?Math.ceil(rate):'1'} ${rate>.75?'por mês':'a cada '+Math.max(2,Math.round(1/rate))+' meses'} e você chega no prazo</p>`:''}
  <div class="mo sec">dias que cuido disso</div><div class="wk">${[1,2,3,4,5,6,0].map(d=>`<button type="button" data-a="bWd" data-id="${esc(id)}" data-n="${d}" ${pr(gDays(g).includes(d))} aria-label="${DIAL[d]}">${DIA[d][0]}</button>`).join('')}</div>
  ${hb.length?`<p class="sm2"><span class="mo">hábitos</span> ${hb.map(h=>esc(h.name)).join(', ')}</p>`:''}${(g.atts||[]).length?`<p class="sm2 ital">${g.atts.map(esc).join('. ')}</p>`:''}
  <div class="ft">${lkb('bGo','‹ visão','data-n="1"')}${lkb('bDone',g.done?'reabrir':'realizei!',`data-id="${esc(id)}"`)}${lkb('bGone','tirar sonho',`data-id="${esc(id)}"`)}</div>`},
 p(id){const c=C(),g=by(c.goals,id),i=c.goals.indexOf(g),st=g.steps||[],nx=st.find(s=>!s.done);
  return `${hd(`sonho ${n2(i)} / os passos`,`${st.filter(s=>s.done).length} de ${st.length}`)}<h2 class="sc"><i>uma</i> coisa depois da outra</h2>${st.map((s,j)=>`<div class="sp2 ${s.done?'dn':''}"><button class="bx" role="checkbox" aria-checked="${!!s.done}" aria-label="${esc(s.t)}" data-a="bStep" data-id="${esc(id)}" data-s="${esc(s.id)}">${ic('ok')}</button><div><div class="row" style="align-items:baseline"><b style="flex:1">${ed(`s:${id}:${s.id}`,s.t,'Passo')}</b>${dt(`s:${id}:${s.id}:due`,sDue(g,j),dsh(sDue(g,j)),'Data do passo')}</div>${s===nx?'<div class="mo now">agora. isto alimenta o seu dia</div>':''}${(s.acts||[]).map(a=>`<div class="ac ${a.done?'dn':''}"><span>${ed(`a:${id}:${s.id}:${a.id}`,a.t,'Ação')}</span><label class="mo"><input type="number" min="0" max="600" id="am-${esc(a.id)}" data-bk="a:${esc(id)}:${esc(s.id)}:${esc(a.id)}:min" value="${num(a.min)}" aria-label="Minutos">min</label><button type="button" class="xx" data-a="bActDel" data-id="${esc(id)}" data-s="${esc(s.id)}" data-k="${esc(a.id)}" aria-label="Tirar ação">×</button></div>`).join('')}<div class="mo">${lkb('bActAdd','pôr ação',`data-id="${esc(id)}" data-s="${esc(s.id)}"`)}${lkb('bStepDel','tirar passo',`data-id="${esc(id)}" data-s="${esc(s.id)}"`)}</div></div></div>`).join('')||'<p class="ital" style="margin:20px 0">Qual é a primeira coisa que precisa acontecer?</p>'}
  <div>${pill('bStepAdd','novo passo',`data-id="${esc(id)}"`)}</div><div class="ft"><span></span>${lkb('bToday','ir para hoje ›')}</div>`},
 ano(){const it=Array.from({length:12},()=>[]);C().goals.forEach(g=>(g.steps||[]).forEach((s,j)=>{const d=sDue(g,j);if(d.slice(0,4)===String(BY))it[+d.slice(5,7)-1].push([d,g,s])}));
  return `${hd('o ano','cada passo, mês a mês')}<h2 class="sc"><i>doze</i> meses</h2><div class="yr">${it.map((l,m)=>`<div><b>${MES[m]}</b>${l.sort((a,b)=>a[0].localeCompare(b[0])).map(([d,g,s])=>`<button data-a="bGoal" data-id="${esc(g.id)}" data-k="p" class="${s.done?'dn':''}">${gImg(g)}<span>${esc(s.t)}</span></button>`).join('')}</div>`).join('')}</div>`},
 dias(){const ds=bookDays(),mn=ds.reduce((a,d)=>a+minOf(d),0),gs=C().goals;let mx=0,n=0,pv='';ds.filter(shown).forEach(d=>{n=pv&&diff(pv,d)===1?n+1:1;pv=d;mx=Math.max(mx,n)});const top=Math.max(1,...gs.map(g=>ds.reduce((a,d)=>a+minOf(d,g.id),0)));
  return `${hd('365 dias','toque num dia para abrir')}<div class="dots">${MES.map((m,i)=>`<span class="mo">${m.slice(0,3)}</span>${Array.from({length:new Date(BY,i+1,0).getDate()},(_,k)=>{const d=`${BY}-${p2(i+1)}-${p2(k+1)}`;return `<button data-a="bOpen" data-d="${d}" class="${shown(d)?'f':''} ${d===today?'t':''}" ${k?'':'style="grid-column:2"'} aria-label="${dbr(d)}${shown(d)?', dia vivido':''}"></button>`}).join('')}`).join('')}</div>
  <div class="st3"><div><b>${ds.filter(shown).length}</b><span class="mo">dias presentes</span></div><div><b>${mx}</b><span class="mo">maior sequência</span></div><div><b>${mn<60?mn:(mn/60).toFixed(1).replace('.',',').replace(',0','')}</b><span class="mo">${mn<60?'minutos':'horas'} dedicadas</span></div></div>
  <div class="hl">${gs.map(g=>{const m=ds.reduce((a,d)=>a+minOf(d,g.id),0);return `<div><span>${esc(g.title)}</span><span class="mo">${hrs(m)}</span><i style="width:${m/top*100}%"></i></div>`}).join('')}</div>`},
 rever(){const r=C().rev?.[revM]||{};return `${hd('revisão',`${lkb('bRev','‹','data-n="-1" aria-label="Mês anterior"')} ${MES[+revM.slice(5)-1]} ${revM.slice(0,4)} ${lkb('bRev','›','data-n="1" aria-label="Próximo mês"')}`)}<h2 class="sc"><i>olhar</i> para trás, com carinho</h2>${[['bom','O que deu certo?'],['peso','O que pesou?'],['muda','O que eu mudo no mês que vem?']].map(q=>`<label class="rq"><span>${q[1]}</span><textarea id="rv-${q[0]}" data-rv="${revM}:${q[0]}" maxlength="1500" rows="4">${esc(r[q[0]]||'')}</textarea></label>`).join('')}`},
 mes(){const ds=bookDays().filter(d=>d.startsWith(revM)),done=ds.flatMap(d=>(L(d).three||[]).filter(x=>x.done).map(x=>({...x,d}))),ln=ds.filter(d=>L(d).line?.trim()),mn=ds.reduce((a,d)=>a+minOf(d),0);
  return `${hd('o mês em números',MES[+revM.slice(5)-1])}<div class="st3"><div><b>${ds.filter(shown).length}</b><span class="mo">dias presentes</span></div><div><b>${done.length}</b><span class="mo">coisas feitas</span></div><div><b>${mn<60?mn:(mn/60).toFixed(1).replace('.',',')}</b><span class="mo">${mn<60?'minutos':'horas'}</span></div></div>
  <h2 class="sc" style="margin-top:22px"><i>linhas</i> guardadas</h2>${ln.map(d=>`<button class="ql" data-a="bOpen" data-d="${d}"><span class="mo">${dsh(d)}</span><span class="ital">${esc(L(d).line)}</span></button>`).join('')||'<p class="ital">As frases que você guardar em cada dia aparecem aqui.</p>'}
  ${done.length?`<div class="mo sec">feito neste mês</div>${done.slice(-14).reverse().map(x=>`<div class="ql"><span class="mo">${dsh(x.d)}</span><span>${esc(x.t)}</span></div>`).join('')}`:''}`}};
const page=(n,s)=>{if(!n)return s==='l'?'':cover();const k=pages()[n-1];if(!k)return '';const [f,id]=k.split(':');return `<section class="pg ${s}" data-k="${esc(k)}"><div class="in" id="sc-pg-${esc(k.replace(':','-'))}">${PG[f](id)}</div></section>`};
const lft=n=>n?n-(n+1)%2:0;                       // página da esquerda da dupla
function tidy(){revM=revM||today.slice(0,7);pg=clamp(pg,0,pages().length)}
function pieces(n){return wide()?(n?[page(lft(n),'l'),page(lft(n)+1,'r')]:['',page(0,'r')]):['',page(n,'r')]}
function vLivro(){tidy();const [l,r]=pieces(pg),k=pg?pages()[pg-1].split(':')[0]:'',on=wide()?{visao:['visao','dia'],dia:['visao','dia'],g:['g'],p:['g'],ano:['ano'],dias:['ano'],rever:['rever'],mes:['rever']}[k]||[]:[{p:'g',dias:'ano',mes:'rever'}[k]||k];
 return `<div class="desk"><div class="book ${pg?'':'shut'} ${wide()?'':'one'}" id="book">${l}${r}${pg&&wide()?'<i class="rg" style="top:25%"></i><i class="rg" style="top:50%"></i><i class="rg" style="top:75%"></i>':''}</div></div>
 <nav class="pill" aria-label="Páginas"><button data-a="bTurn" data-n="-1" aria-label="Página anterior" ${pg?'':'disabled'}>‹</button><span class="pls" id="sc-pls">${[['visao','visão'],['dia','hoje'],['g','sonhos'],['ano','ano'],['rever','rever']].map(x=>`<button class="mo" data-a="${x[0]==='dia'?'bToday':'bGo'}" data-n="${x[0]==='g'?(C().goals.length?3:1):pgOf(x[0])}" ${on.includes(x[0])?'aria-current="page"':''}>${x[1]}</button>`).join('')}</span><button data-a="bTurn" data-n="1" aria-label="Próxima página" ${pg>=pages().length-(wide()?1:0)?'disabled':''}>›</button><button class="fab" data-a="bCloth" aria-label="Trocar o tecido" title="Trocar o tecido"><i></i></button><button data-a="bMore" aria-label="Mais partes do planner">${ic('menu')}</button>${store.demo?'<button class="mo dm" data-a="demoOff">criar o meu</button>':''}</nav>`}

// ---------- virar a página ----------
function flip(to){to=clamp(to,0,pages().length);if(flipping){nextTo=to;pg=to;return}if(V!=='livro'){V='livro';history.replaceState(null,'','#livro');pg=to;lastV='';return render()}
 const w=wide(),a=w?lft(pg):pg,b=w?lft(to):to;if(a===b){pg=to;return render()}
 const bk=$('#book');if(quiet||!bk?.animate){pg=to;render();scrollTo(0,0);return}
 document.activeElement?.blur?.();flipping=true;pg=to;const nx=b>a,[nl,nr]=pieces(to),mk=h=>{const t=document.createElement('template');t.innerHTML=h;const e=t.content.firstElementChild;e?.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));return e};
 const T={duration:w?760:480,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'},an=[];bk.inert=true;scrollTo(0,0);
 if(w){const oL=bk.querySelector('.pg.l'),oR=bk.querySelector('.pg.r,.pg.cover'),leaf=document.createElement('div');leaf.className='leaf '+(nx?'nx':'pv');const fr=nx?oR:oL,bkf=mk(nx?nl:nr),un=mk(nx?nr:nl);
  const st=fr.querySelector('.in')?.scrollTop;leaf.append(fr);if(bkf){bkf.classList.add('bk');leaf.append(bkf)}if(un)bk.prepend(un);bk.append(leaf);if(st)fr.querySelector('.in').scrollTop=st;
  an.push(leaf.animate([{transform:'rotateY(0)'},{transform:`rotateY(${nx?-180:180}deg)`}],T));
  if(!a||!b){bk.classList.remove('shut');an.push(bk.animate([{transform:a?'none':'translateX(-25%)'},{transform:b?'none':'translateX(-25%)'}],T))}
 }else{const o=bk.querySelector('.pg'),n=mk(nr);n.classList.add('ov');o.classList.add('ov');bk.append(n);const top=nx?o:n;top.style.zIndex=3;const f=[{transform:'perspective(1600px) rotateY(0)',opacity:1},{transform:'perspective(1600px) rotateY(-100deg)',opacity:.6}];an.push(top.animate(nx?f:f.reverse(),T))}
 Promise.all(an.map(x=>x.finished)).catch(()=>{}).finally(()=>{flipping=false;if(nextTo!=null&&nextTo!==to){const n=nextTo;nextTo=null;pg=to;render();return flip(n)}nextTo=null;pg=to;render()})}
const focusEd=k=>{const e=$('#ed-'+CSS.escape(k.replace(/:/g,'-')));if(e){e.focus();getSelection().selectAllChildren(e);e.scrollIntoView({block:'nearest'})}};
const freeze=()=>{const l=W(day);if(!Array.isArray(l.three))l.three=things(day);return l.three};
const delG=id=>{const c=C();c.goals=c.goals.filter(g=>g.id!==id);c.habits.forEach(h=>{if(h.goal===id)h.goal=''});c.board.forEach(b=>{if(b.goal===id){b.goal='';b.solo=true}})};
Object.assign(A,{
 bGo:d=>flip(+d.n),bTurn:d=>{const n=+d.n;flip(wide()?(n>0?(pg?lft(pg)+2:1):(lft(pg)<=1?0:lft(pg)-2)):pg+n)},
 bGoal:d=>flip(pgOf((d.k||'g')+':'+d.id)),bToday:()=>{day=today;flip(2)},bOpen:d=>{day=d.d;flip(2)},bDay:d=>{day=add(day,+d.n);render()},
 bRev:d=>{revM=shift(revM,+d.n);render()},
 bCloth:()=>{const k=Object.keys(TH);act(()=>C().theme=k[(k.indexOf(thOf(C().theme))+1)%k.length])},
 bMore:()=>modal(`<div class="col">${mh2('Mais partes do planner')}<div class="more">${NAV.filter(n=>n[0]!=='livro').map(n=>`<button data-a="bLeave" data-v="${n[0]}">${orb(n[2],1)}<span><b>${n[3]||n[1]}</b><br><small>${n[4]||''}</small></span></button>`).join('')}</div><h3>Tecido</h3>${themeIn(C().theme)}${store.demo?bt('demoOff','Sair da demonstração'):`<div class="row wrap">${bt('restart','Recomeçar pelas imagens')}${bt('prefs','Ajustes')}</div>`}</div>`),
 bLeave:d=>{dlg.close();A.go({v:d.v})},
 bNew:()=>modal(`<div class="col">${mh2('Novo sonho')}<p>Comece por uma imagem do que você quer viver.</p><div class="more"><button data-a="gal">${orb('star',1)}<span><b>Explorar imagens</b><br><small>Galeria com busca por tema</small></span></button><button data-a="gOwn">${orb('img',1)}<span><b>Usar foto minha</b><br><small>Da galeria, print ou Pinterest</small></span></button><button data-a="bWrite">${orb('edit',1)}<span><b>Só escrever</b><br><small>E escolher a foto depois</small></span></button></div></div>`),
 bWrite:()=>{dlg.close();const id=uid();act(()=>C().goals.push({id,title:'Meu novo sonho',area:'crescimento',why:'',due:BY+'-12-31',steps:[]}));pg=pgOf('g:'+id);render();focusEd('g:'+id+':title')},
 bSwapPic:d=>{swapFor=d.id;modal(`<div class="col">${mh2('Trocar a foto')}<div class="more"><button data-a="gal">${orb('star',1)}<span><b>Explorar imagens</b></span></button><button data-a="gOwn">${orb('img',1)}<span><b>Usar foto minha</b></span></button></div></div>`)},
 bDo:d=>{if(day>today)return toast('Esse dia ainda não chegou.');act(()=>{const x=freeze()[+d.n],r=refOf(x);x.t=r.a?.t||(x.a?'':r.s?.t)||x.t;x.done=!x.done;if(r.a)r.a.done=x.done?day:'';else if(r.s&&!x.a)r.s.done=x.done});const l=things(day);if(l.length&&l.every(x=>x.done))party()},
 bSwap:d=>{const l=things(day),p=pool(day).filter(x=>!l.some(y=>y.g===x.g&&y.s===x.s&&y.a===x.a)),o=l[+d.n],n=p.find(x=>x.g!==o.g)||p[0];if(!n)return toast('Não há outra ação livre para hoje. Coloque mais passos nos seus sonhos.');act(()=>{freeze()[+d.n]={...n,done:false}})},
 bDrop:d=>act(()=>{freeze().splice(+d.n,1)},'Tirado deste dia'),
 bNum:d=>{const g=by(C().goals,d.id),w=num(g.of)&&num(g.now)>=num(g.of);act(()=>{g.now=Math.max(0,num(g.now)+ +d.n)});if(!w&&num(g.of)&&g.now>=g.of){party();toast('Você chegou no número! Se é isso, toque em "realizei!".')}},
 bWd:d=>act(()=>{const g=by(C().goals,d.id),a=gDays(g),n=+d.n;g.days=a.includes(n)?a.filter(x=>x!==n):[...a,n].sort()}),
 bDone:d=>A.goalDone(d),bGone:d=>act(()=>{delG(d.id);pg=1},'Sonho tirado. A foto continua no mural.'),
 bStep:d=>{const s=by(by(C().goals,d.id).steps,d.s);act(()=>s.done=!s.done);if(s.done)party()},
 bStepAdd:d=>{const id=uid();act(()=>{const g=by(C().goals,d.id);(g.steps=g.steps||[]).push({id,t:'novo passo',done:false,acts:[]})});focusEd(`s:${d.id}:${id}`)},
 bStepDel:d=>act(()=>{const g=by(C().goals,d.id);g.steps=g.steps.filter(s=>s.id!==d.s)},'Passo tirado'),
 bActAdd:d=>{const id=uid();act(()=>{const s=by(by(C().goals,d.id).steps,d.s);(s.acts=s.acts||[]).push({id,t:'nova ação',min:15,done:''})});focusEd(`a:${d.id}:${d.s}:${id}`)},
 bActDel:d=>act(()=>{const s=by(by(C().goals,d.id).steps,d.s);s.acts=s.acts.filter(a=>a.id!==d.k)},'Ação tirada')});
F.bAdd=()=>{const t=(DR['b-add']||'').trim();if(!t)return;DR['b-add']='';act(()=>{freeze().push({g:'',s:'',a:'',t:t.slice(0,140),min:0,done:false})})};
// Escrever direto na página
const target=k=>{const [f,g,s,a]=k.split(':'),G=by(C().goals,g);if(!G)return null;if(f==='g')return [G,s];const X=by(G.steps||[],s);if(!X)return null;return f==='s'?[X,a||'t']:[by(X.acts||[],a),k.split(':')[4]||'t']};
document.addEventListener('focusout',e=>{const k=e.target.dataset?.ed;if(!k)return;const t=target(k);if(!t?.[0])return;const v=e.target.textContent.replace(/\s+/g,' ').trim().slice(0,t[1]==='why'?300:120);if(!v&&['title','t'].includes(t[1])){e.target.textContent=t[0][t[1]];return}if((t[0][t[1]]||'')!==v){t[0][t[1]]=v;commit()}});
document.addEventListener('keydown',e=>{if(e.target.dataset?.ed){if(e.key==='Enter'){e.preventDefault();e.target.blur()}return}
 if(V!=='livro'||OB||dlg.open||showI>=0||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight')A.bTurn({n:1});if(e.key==='ArrowLeft'&&pg)A.bTurn({n:-1})});
document.addEventListener('change',e=>{const k=e.target.dataset?.bk,v=e.target.value;if(!k)return;if(k==='day'){if(okDate(v)===v){day=v;render()}return}const t=target(k);if(!t?.[0])return;if(t[1]==='due'){if(!/^\d{4}-\d\d-\d\d$/.test(v))return;act(()=>t[0].due=v)}else act(()=>t[0][t[1]]=Math.max(0,num(v)))});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.line){W(t.dataset.line).line=t.value;commit()}if(t.dataset?.rv){const [m,q]=t.dataset.rv.split(':'),r=C().rev=C().rev||{};(r[m]=r[m]||{})[q]=t.value;commit()}});
{let x0=0,y0=0;document.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});document.addEventListener('touchend',e=>{if(V!=='livro'||OB||dlg.open||!e.target.closest?.('.book')||/INPUT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>2.2*Math.abs(dy))A.bTurn({n:dx<0?1:-1})},{passive:true})}
{let w=wide();addEventListener('resize',()=>{if(w!==wide()){w=wide();if(V==='livro'&&!OB&&!dlg.open)render()}})}
