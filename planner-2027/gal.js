// Galeria de inspiração: fotos de fotos/ escolhidas por tema. FOTOS vem de fotos.js.
// Cada foto: {f:arquivo, c:tema, t:'nome', k:'palavras de busca', w, h, by:'autor', src:'banco'}
const GC=[['tudo','Tudo'],['viagem','Viagem'],['casa','Casa'],['corpo','Saúde'],['amor','Amor'],['familia','Família'],['trabalho','Trabalho'],['dinheiro','Dinheiro'],['estudo','Estudos'],['mente','Paz'],['diversao','Diversão'],['estilo','Estilo']];
const GL=()=>window.FOTOS||[];
let gC='tudo',gQ='',gSel=new Set(),gBusy=false;
const gUrl=x=>'fotos/'+x.f;
const STOP=/^(com|de|da|do|das|dos|um|uma|uns|para|pra|por|em|no|na|meu|minha|ter|ser|quero|que|os|as|ao|e|o|a)$/;
// Mostra o que casa com todas as palavras; se nada casar, o que casa com mais delas.
function gFind(){const q=flat(gQ).split(/[^a-z0-9]+/).filter(w=>w&&!STOP.test(w)).map(w=>w.length>4?w.replace(/(oes|ais|s)$/,''):w);
 if(!q.length)return gQ.trim()?[]:GL().filter(x=>gC==='tudo'||x.c===gC);
 const H=GL().map(x=>' '+flat(x.t+' '+x.k+' '+(GC.find(g=>g[0]===x.c)?.[1]||''))),p=q.map(w=>1/(H.filter(h=>h.includes(' '+w)).length||1e9)); // palavra rara pesa mais
 const l=GL().map((x,i)=>[q.reduce((n,w,j)=>n+(H[i].includes(' '+w)?p[j]:0),0),x]),m=Math.max(0,...l.map(r=>r[0]));
 return m?l.filter(r=>r[0]>=m-1e-9).map(r=>r[1]):[]}
const gRoom=()=>swapFor?1:OB?12-OB.pics.length:30-C().board.filter(b=>b.t==='img').length;
function gGrid(){const l=gFind();return l.length?l.map(x=>`<button class="gi" data-a="gPick" data-f="${esc(x.f)}" ${pr(gSel.has(x.f))} aria-label="${esc(x.t)}"><img src="${esc(gUrl(x))}" alt="" width="${x.w}" height="${x.h}" loading="lazy" decoding="async"><i>${ic('ok')}</i></button>`).join(''):`<div class="gno"><p>Não achei "${esc(gQ)}" na galeria.</p><p class="mut">Tente outra palavra, ou traga a sua própria imagem.</p>${bt('gOwn',ic('img')+'Usar foto minha','p')}</div>`}
const gFoot=()=>{const n=gSel.size;return `<span style="flex:1">${n?n+(n===1?' escolhida':' escolhidas'):'Toque nas que têm a ver com você'}</span>${bt('gAdd',gBusy?'Colocando…':swapFor?'Usar esta foto':OB||V==='livro'?'Quero viver isso':'Colocar no mural','p',n&&!gBusy?'':'disabled')}`};
function gOpen(d){gSel.clear();gQ='';gC='tudo';modal(`<div class="gal"><div class="gh">${mh2('Encontre o seu 2027')}<input id="gq" type="search" placeholder="Praia, casa com varanda, correr…" aria-label="Buscar imagens" maxlength="60" autocomplete="off"><div class="gcs" role="group" aria-label="Temas">${GC.filter(g=>g[0]==='tudo'||GL().some(x=>x.c===g[0])).map(g=>`<button class="chip" data-a="gCat" data-k="${g[0]}" ${pr(g[0]===gC)}>${g[1]}</button>`).join('')}</div></div><div class="gg" id="gg">${gGrid()}</div><p class="mut" style="text-align:center;padding:0 18px 16px;font-size:14px">Fotos do Unsplash</p><div class="gf row" id="gf">${gFoot()}</div></div>`)}
const gDraw=()=>{$('#gg').innerHTML=gGrid();dlg.querySelectorAll('.gcs .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===gC&&!gQ));dlg.scrollTop=0};
// Copia a foto para o planner da pessoa: continua lá mesmo que a galeria mude.
const gData=async x=>{try{return await gDraw1(gUrl(x))}catch{const u=URL.createObjectURL(await(await fetch(gUrl(x))).blob());try{return await gDraw1(u)}finally{URL.revokeObjectURL(u)}}};
const gDraw1=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{try{const s=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);let q=.82,d;do{d=c.toDataURL('image/jpeg',q);q-=.12}while(d.length>170000&&q>.2);ok(d)}catch(e){no(e)}};i.onerror=no;i.src=u});
Object.assign(A,{gal:gOpen,gCat:d=>{gC=d.k;gQ='';$('#gq').value='';gDraw()},
 gOwn:()=>{dlg.close();A.pickImg()},
 gPick:(d,b)=>{if(gBusy)return;if(gSel.has(d.f))gSel.delete(d.f);else{if(swapFor)gSel.clear(),dlg.querySelectorAll('.gi[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed',false));if(gSel.size>=gRoom())return toast(OB?'Doze imagens é o limite aqui. Depois você coloca mais no mural.':'O mural guarda até 30 fotos. Exclua uma para trocar.');gSel.add(d.f)}
  dlg.querySelector(`.gi[data-f="${CSS.escape(d.f)}"]`)?.setAttribute('aria-pressed',gSel.has(d.f));$('#gf').innerHTML=gFoot()},
 gAdd:async()=>{if(gBusy||!gSel.size)return;gBusy=true;$('#gf').innerHTML=gFoot();const got=[];let bad=0;
  for(const f of gSel){const x=GL().find(y=>y.f===f);try{const src=await gData(x),id=uid();await saveImg(id,src);got.push([id,x])}catch{bad++}}
  gBusy=false;dlg.close();
  if(OB){got.forEach(([id,x])=>OB.pics.push({id:uid(),t:'img',img:id,said:'',alt:x.t}));render()}else if(got.length)placeImgs(got.map(x=>x[0]));
  if(bad)toast('Não consegui trazer '+(bad===1?'uma imagem':bad+' imagens')+'. Tente de novo.')}});
document.addEventListener('input',e=>{if(e.target.id==='gq'){gQ=e.target.value;gDraw()}});
