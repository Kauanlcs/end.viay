const LOGO_FB='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c76a"/><stop offset="1" stop-color="#d9962b"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="#15120d"/><rect x="3" y="3" width="94" height="94" rx="21" fill="none" stroke="url(#g)" stroke-width="3"/><path d="M30 28h40M30 50h30M30 72h40M30 28v44" fill="none" stroke="url(#g)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>');
const LOGO='logo.png'; /* sua logo: coloque o arquivo logo.png na mesma pasta do index.html */
const $=(s,r=document)=>r.querySelector(s);
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const CD=['Moradia','Alimentação','Transporte','Lazer','Saúde','Educação','Outros'],CR=['Salário','Extra','Investimentos','Outros'];
const CC={Moradia:'#9a9a9a',Alimentação:'#f5b83d',Transporte:'#ff7a59',Lazer:'#b06ee6',Saúde:'#3ddc84',Educação:'#4d8dff',Outros:'#6b6b6b',Salário:'#f2b84b',Extra:'#3ddc84',Investimentos:'#4d8dff'};
const PAL=['#e8a0bf','#7fd6d6','#c9e265','#ff9f68','#8fa8ff','#d39bff'];
const cor=c=>CC[c]||PAL[[...c].reduce((a,x)=>a+x.charCodeAt(0),0)%PAL.length];
const EM={Moradia:'🏠',Alimentação:'🛒',Transporte:'🚗',Lazer:'🎮',Saúde:'💊',Educação:'📚',Outros:'✦',Salário:'💼',Extra:'⭐',Investimentos:'📈'};
const SUG=['Onde estou gastando mais?','Como estão minhas metas?','Comparar com o mês passado','Qual meu saldo?','Dicas para economizar'];
/* ====== CONFIGURAÇÃO: cole aqui os dados do seu projeto Supabase (Project Settings > API) ====== */
const SB_URL='https://wgdmqhzywstpocutcarg.supabase.co',SB_KEY= 'sb_publishable_DVWhrtS-dr-JxW2TVVg8eQ_PcuP4pi9';
const PREMIUM_PRICE = 9.90;
const CONFIG_OK=!SB_URL.startsWith('COLE')&&!SB_KEY.startsWith('COLE');
const sb=CONFIG_OK?window.supabase.createClient(SB_URL,SB_KEY):null;
let UID=null,timer=null;
let S={tx:[],metas:[],seen:false,hide:false,cats:{d:[],r:[]}},view='home',sub=null,fT='t',busca='',aT='g',aP=30,chat=[];
if(!S.cats||!S.cats.d)S.cats={d:[],r:[]};
const listaC=tp=>[...(tp==='d'?CD:CR),...S.cats[tp]];
const DEMO=()=>location.hash==='#demo'||S.demo;let taps=0;
const save=()=>{clearTimeout(timer);timer=setTimeout(push,400)};
async function push(){if(!UID)return;const{error}=await sb.from('dados').upsert({user_id:UID,conteudo:S,updated_at:new Date().toISOString()});if(error)toast('Não foi possível salvar. Verifique a conexão.')}
async function pull(){const{data,error}=await sb.from('dados').select('conteudo').eq('user_id',UID).maybeSingle();if(error)return toast('Não foi possível carregar seus dados.');if(data&&data.conteudo)Object.assign(S,data.conteudo);if(!S.cats||!S.cats.d)S.cats={d:[],r:[]}}
addEventListener('pagehide',()=>{if(UID){clearTimeout(timer);push()}});
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pdt=s=>{const [y,m,d]=s.split('-');return new Date(+y,m-1,+d)},now=()=>new Date();
const dfmt=s=>pdt(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.','');
const mk=(o=0)=>{const d=now();d.setDate(1);d.setMonth(d.getMonth()+o);return iso(d).slice(0,7)};
const inMonth=k=>S.tx.filter(t=>t.data.startsWith(k));
const tot=(l,tp)=>l.filter(t=>t.tipo===tp).reduce((a,t)=>a+t.valor,0);
const byCat=l=>{const m={};l.forEach(t=>m[t.cat]=(m[t.cat]||0)+t.valor);return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const pct=(a,b)=>b>0?Math.round((a-b)/b*100):null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const num=s=>{s=s.trim();return parseFloat(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)};
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2600)}
const dlg=$('#dlg');
function modal(h,ready){dlg.innerHTML=h;dlg.showModal();ready&&ready();const c=$('#cn');if(c)c.onclick=()=>dlg.close()}
function confirmar(msg,fn){modal(`<h2>${msg}</h2><div class="row"><button class="btn red" id="ok">Confirmar</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>$('#ok').onclick=()=>{dlg.close();fn()})}

/* ---------- gráficos ---------- */
function donut(data,T,label){
 if(!T)return '<div class="empty">Sem dados no período.</div>';
 const R=40,C=2*Math.PI*R;let off=0;
 const seg=data.map(([c,v])=>{const l=v/T*C,s=`<circle cx="50" cy="50" r="${R}" fill="none" stroke="${cor(c)}" stroke-width="14" stroke-dasharray="${Math.max(l-1.5,.5)} ${C}" stroke-dashoffset="${-off}"/>`;off+=l;return s}).join('');
 return `<div class="dn"><svg viewBox="0 0 100 100" width="150" height="150" role="img" aria-label="${label}">${seg}</svg><div class="ct"><small>${label}</small><b>${brl(T)}</b></div></div>`;
}
function spark(){
 const k=mk(0),d0=now().getDate();
 const base=S.tx.filter(t=>t.data<k+'-01').reduce((a,t)=>a+(t.tipo==='r'?t.valor:-t.valor),0);
 let run=base;const pts=[];
 for(let d=1;d<=d0;d++){const ds=`${k}-${pad(d)}`;S.tx.filter(t=>t.data===ds).forEach(t=>run+=t.tipo==='r'?t.valor:-t.valor);pts.push(run)}
 if(pts.length<2)pts.unshift(base);
 const mn=Math.min(...pts),mx=Math.max(...pts),W=300,H=80,rg=(mx-mn)||1;
 const line=pts.map((v,i)=>`${i?'L':'M'}${(i/(pts.length-1)*W).toFixed(1)} ${(H-6-(v-mn)/rg*(H-14)).toFixed(1)}`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gold)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--gold)" stop-opacity="0"/></linearGradient></defs><path d="${line}L${W} ${H}L0 ${H}Z" fill="url(#gg)"/><path d="${line}" fill="none" style="stroke:var(--gold)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}

/* ---------- assistente (regras) ---------- */
function insights(){
 const o=[],cur=inMonth(mk(0)),prev=inMonth(mk(-1)),cd=byCat(cur.filter(t=>t.tipo==='d')),pm={};
 byCat(prev.filter(t=>t.tipo==='d')).forEach(([c,v])=>pm[c]=v);
 const r=tot(cur,'r'),d=tot(cur,'d');
 const t=+(S.perfil&&S.perfil.teto);if(t&&d>t*.8)o.push(d>t?`Você passou do seu limite mensal em ${brl(d-t)}.`:`Você já usou ${Math.round(d/t*100)}% do seu limite mensal.`);
 if(r&&d>r)o.push(`Atenção: você gastou ${brl(d-r)} a mais do que recebeu este mês.`);
 cd.forEach(([c,v])=>{const p=pct(v,pm[c]);if(p!==null&&p>=15)o.push(`Seus gastos com ${c} aumentaram ${p}% em relação ao mês passado.`)});
 if(cd.length)o.push(`Sua maior categoria de gastos este mês é ${c0(cd)}.`);
 S.metas.forEach(m=>{const f=m.alvo-m.atual;o.push(f>0?`Meta "${m.nome}": você já guardou ${brl(m.atual)}. Faltam ${brl(f)}.`:`Meta "${m.nome}" atingida! 🎉`)});
 return o;
}
const c0=cd=>`${cd[0][0]} (${brl(cd[0][1])})`;
function responder(q){
 q=norm(q);
 if(!S.tx.length)return 'Ainda não tenho gastos para analisar. Adicione uma transação com o botão + e pergunte de novo.';
 const cur=inMonth(mk(0)),prev=inMonth(mk(-1)),r=tot(cur,'r'),d=tot(cur,'d'),cd=byCat(cur.filter(t=>t.tipo==='d'));
 if(/meta|objetivo/.test(q))return S.metas.length?S.metas.map(m=>{const f=m.alvo-m.atual;return f>0?`"${m.nome}": você já economizou ${brl(m.atual)}. Faltam ${brl(f)} para atingir sua meta.`:`"${m.nome}": meta atingida! 🎉`}).join('\n'):'Você ainda não criou metas. Vá em Mais › Metas para criar a primeira.';
 if(/passado|compar|aument|diminu/.test(q)){const dp=tot(prev,'d'),p=pct(d,dp);return p===null?'Não há despesas do mês passado para comparar.':`Este mês você gastou ${brl(d)}, ${Math.abs(p)}% ${p>=0?'a mais':'a menos'} que no mês passado (${brl(dp)}).`}
 if(/saldo|sobr/.test(q)){const s=S.tx.reduce((a,t)=>a+(t.tipo==='r'?t.valor:-t.valor),0);return `Seu saldo atual é ${brl(s)}. Este mês entraram ${brl(r)} e saíram ${brl(d)}.`}
 if(/hoje/.test(q)){const h=S.tx.filter(t=>t.data===iso(now())&&t.tipo==='d');return h.length?`Hoje você gastou ${brl(h.reduce((a,t)=>a+t.valor,0))} em ${h.length} despesa(s).`:'Você ainda não registrou gastos hoje.'}
 if(/dica|econom|poup|reduz|cort/.test(q)){if(!cd.length)return 'Registre suas despesas do mês para eu sugerir onde economizar.';const p=Math.round(cd[0][1]/d*100);return `${cd[0][0]} representa ${p}% das suas despesas este mês. ${p>=35?'Defina um teto mensal para essa categoria e acompanhe toda semana. ':''}Uma regra simples: 50% para necessidades, 30% para desejos e 20% para guardar.`}
 if(/onde|gast|maior|categoria/.test(q))return cd.length?`Sua maior categoria de gastos este mês é ${cd[0][0]}: ${brl(cd[0][1])} (${Math.round(cd[0][1]/d*100)}% das despesas).`+(cd[1]?` Depois vem ${cd[1][0]}, com ${brl(cd[1][1])}.`:''):'Você ainda não tem despesas este mês.';
 return 'Posso responder sobre: onde você mais gasta, metas, comparação com o mês passado, saldo, gastos de hoje e dicas para economizar.';
}
async function pergunta(q){
 if(!q.trim())return;

 chat.length||chat.push({
  b:1,
  t:'Olá! Sou o assistente do END.VIDAY.'
 });

 chat.push({b:0,t:q},{b:1,t:'Pensando...'});
 render();

 try{
  const {data,error}=await sb.functions.invoke('super-endpoint',{
   body:{message:q}
  });

  if(error)throw error;

  const resposta=chat[chat.length-1];
  resposta.t=data.reply||'Não consegui gerar uma resposta.';

 }catch(error){
  console.error('Erro na IA:',error);
  chat[chat.length-1].t='Não consegui conectar à IA. Tente novamente.';
 }

 render();
}

/* ---------- telas ---------- */
const badge=(p,up)=>p===null?'':`<small class="${(p>=0)===up?'ok':'bad'}">${p>=0?'↑':'↓'} ${Math.abs(p)}%</small>`;
function planosV(){
 return `
 <h1>END.VIDAY Premium</h1>
 <p class="sub">Mais controle, mais clareza e mais possibilidades.</p>

 <div class="card" style="border-color:var(--gold)">
  <div class="row" style="justify-content:space-between">
   <span class="gold">PLANO PREMIUM</span>
   <span>⭐</span>
  </div>
  <div class="big" style="margin-top:12px">
   R$ ${PREMIUM_PRICE.toFixed(2).replace('.',',')}
   <small>/ 30 dias</small>
  </div>
  <p class="sub">Tudo do plano gratuito, mais recursos exclusivos.</p>
  <div class="item"><div class="ic">📄</div><div><b>Relatórios em PDF</b><br><small>Exporte seus resultados financeiros.</small></div></div>
  <div class="item"><div class="ic">📊</div><div><b>Análises avançadas</b><br><small>Compare seus resultados entre meses.</small></div></div>
  <div class="item"><div class="ic">🎯</div><div><b>Orçamentos por categoria</b><br><small>Defina limites para seus gastos.</small></div></div>
  <div class="item"><div class="ic">🔔</div><div><b>Alertas personalizados</b><br><small>Acompanhe seus gastos e limites.</small></div></div>
  <div class="item"><div class="ic">🔄</div><div><b>Transações recorrentes</b><br><small>Organize pagamentos frequentes.</small></div></div>
  <div class="item"><div class="ic">🎨</div><div><b>Temas exclusivos</b><br><small>Personalize a aparência do aplicativo.</small></div></div>
 </div>

 <div class="card">
  <h2>Pagamento seguro</h2>
  <p class="sub">Você será direcionado ao ambiente seguro do Asaas para escolher entre Pix, cartão de crédito ou boleto.</p>
  <button class="btn" data-a="assinar" id="btn-assinar" style="width:100%">Assinar Premium · R$ 9,90</button>
  <p class="err" id="payerr" role="alert"></p>
  <div class="card" style="text-align:center;margin-top:14px">
   <div style="font-size:2rem">🔐</div>
   <b>Pagamento protegido</b>
   <p class="sub">O Premium só será liberado depois que o pagamento for confirmado pelo sistema.</p>
  </div>
  <p class="sub" style="font-size:12px">Acesso por 30 dias. Renovação manual, sem cobrança automática. Ao terminar o período, você poderá pagar novamente se quiser continuar.</p>
 </div>
 <button class="btn ghost" data-a="back">Voltar</button>
 `;
}
function home(){
 if(!S.tx.length)return `<h1>Olá! 👋</h1><p class="sub">Vamos ver como foi seu dia?</p><div class="card empty"><p><b>Comece adicionando sua primeira transação.</b></p><div class="row" style="justify-content:center"><button class="btn" data-a="new">Adicionar transação</button>${DEMO()?'<button class="btn ghost" data-a="sample">Ver com exemplo</button>':''}</div></div>`;
 const cur=inMonth(mk(0)),prev=inMonth(mk(-1)),saldo=S.tx.reduce((a,t)=>a+(t.tipo==='r'?t.valor:-t.valor),0);
 const r=tot(cur,'r'),d=tot(cur,'d'),pr=tot(prev,'r'),pdd=tot(prev,'d'),c=byCat(cur.filter(t=>t.tipo==='d')),ins=insights()[0];
 return `<div class="row2"><div><h1>Olá! 👋</h1><p class="sub">Vamos ver como foi seu dia?</p></div><img onerror="this.onerror=null;this.src=LOGO_FB" class="lg" src="${LOGO}" alt=""></div>
<div class="card"><div class="row2"><div class="ic">👛</div><div><small>Saldo atual</small><div class="big">${S.hide?'R$ ••••••':brl(saldo)}</div>${badge(pct(r-d,pr-pdd),true)} <small>este mês vs. mês passado</small></div><button class="eye" data-a="hide" aria-label="Mostrar ou ocultar saldo">${S.hide?'🙈':'👁'}</button></div><div class="spark">${spark()}</div></div>
<div class="g2"><div class="card"><small>Receitas</small><div class="mid ok">${S.hide?'••••':brl(r)}</div>${badge(pct(r,pr),true)}</div><div class="card"><small>Despesas</small><div class="mid bad">${S.hide?'••••':brl(d)}</div>${badge(pct(d,pdd),false)}</div></div>
${ins?`<div class="card ins" data-a="ins" role="button" tabindex="0"><small class="gold">🤖 Assistente</small><p>${esc(ins)}</p></div>`:''}
<div class="card"><h2>Categorias de gasto</h2>${c.length?`<div class="cats">${donut(c,d,'Total')}<div>${c.map(([n,v])=>`<div class="lg2"><i style="background:${cor(n)}"></i><span>${esc(n)}</span><b>${Math.round(v/d*100)}%</b></div>`).join('')}</div></div>`:'<div class="empty">Sem despesas este mês.</div>'}</div>`;
}
function itemHTML(t){return `<div class="item" role="button" tabindex="0" data-a="tx" data-id="${t.id}"><div class="ic">${EM[t.cat]||'✦'}</div><div><b>${esc(t.desc)}</b><br><small>${esc(t.cat)} • ${dfmt(t.data)}</small></div><b class="${t.tipo==='r'?'ok':'bad'}">${t.tipo==='r'?'+':'−'} ${brl(t.valor)}</b></div>`}
function listaHTML(){
 let l=S.tx.slice().sort((a,b)=>b.data.localeCompare(a.data)||b.id-a.id);
 if(fT!=='t')l=l.filter(t=>t.tipo===fT);
 if(busca){const b=norm(busca);l=l.filter(t=>norm(t.desc+' '+t.cat+' '+t.valor).includes(b))}
 return l.length?l.map(itemHTML).join(''):'<div class="empty">Nenhuma transação encontrada.</div>';
}
function trans(){return `<h1>Transações</h1><p class="sub">Todo o seu dinheiro, em um só lugar.</p><div class="seg">${[['t','Todas'],['r','Receitas'],['d','Despesas']].map(([k,l])=>`<button data-a="ft" data-v="${k}" class="${fT===k?'on':''}">${l}</button>`).join('')}</div><input id="bq" type="search" placeholder="Buscar por nome, categoria ou valor..." value="${esc(busca)}"><div class="card" id="lista" style="margin-top:12px">${listaHTML()}</div>`}
function analise(){
 const from=iso(new Date(Date.now()-aP*864e5)),l=S.tx.filter(t=>t.data>=from),r=tot(l,'r'),d=tot(l,'d');
 const chip=(a,v,t,cur)=>`<button data-a="${a}" data-v="${v}" class="${cur==v?'on':''}">${t}</button>`;
 let body;
 if(aT==='g'){const c=byCat(l.filter(t=>t.tipo==='d')).slice(0,5),mx=c[0]?c[0][1]:1;
  body=`<div class="card"><h2>Resumo do período</h2><div class="g2"><div><small>Total de receitas</small><div class="mid ok">${brl(r)}</div></div><div><small>Total de despesas</small><div class="mid bad">${brl(d)}</div></div></div><small>Saldo do período</small><div class="big ${r-d<0?'bad':''}">${brl(r-d)}</div></div><div class="card"><h2>Onde você mais gasta</h2>${c.length?c.map(([n,v])=>`<div class="bl"><span>${esc(n)}</span><div class="bar"><i style="width:${v/mx*100}%;background:${cor(n)}"></i></div><b>${Math.round(v/d*100)}%</b></div>`).join(''):'<div class="empty">Sem despesas no período.</div>'}</div>`}
 else{const tp=aT==='d'?'d':'r',c=byCat(l.filter(t=>t.tipo===tp)),T=tp==='d'?d:r;
  body=`<div class="card">${donut(c,T,tp==='d'?'Total de gastos':'Total de receitas')}${c.map(([n,v])=>`<div class="lg2"><i style="background:${cor(n)}"></i><span>${esc(n)}</span><b>${brl(v)}</b><small>${Math.round(v/T*100)}%</small></div>`).join('')}</div>`}
 return `<h1>Análises</h1><p class="sub">Entenda para onde seu dinheiro está indo.</p><div class="seg">${chip('at','g','Geral',aT)}${chip('at','d','Despesas',aT)}${chip('at','r','Receitas',aT)}</div><div class="seg">${[[7,'7 dias'],[30,'30 dias'],[90,'3 meses'],[180,'6 meses']].map(([v,t])=>chip('ap',v,t,aP)).join('')}</div>${body}`;
}
function metasV(){return `<div class="hd"><button class="btn ghost" data-a="back">‹ Voltar</button></div><h1>Metas</h1><p class="sub">Sonhe, planeje, conquiste.</p>${S.metas.map(m=>{const p=Math.min(100,Math.round(m.atual/m.alvo*100));return `<div class="card"><div class="row2"><div class="ic">🎯</div><div><b>${esc(m.nome)}</b><br><span class="gold">${brl(m.atual)}</span> <small>/ ${brl(m.alvo)}</small></div><b>${p}%</b></div><div class="bar big2"><i style="width:${p}%"></i></div><div class="row"><button class="btn ghost" data-a="gm" data-id="${m.id}">+ Guardar valor</button><button class="btn ghost" data-a="dm" data-id="${m.id}">Excluir</button></div></div>`}).join('')||'<div class="empty">Nenhuma meta ainda.</div>'}<button class="btn" data-a="nm" style="width:100%">+ Nova meta</button>`}
function botV(){const ms=chat.length?chat:[{b:1,t:'Olá! Sou o assistente do END.VIDAY. Pergunte sobre seus gastos ou toque em uma sugestão.'}];return `<div class="hd"><button class="btn ghost" data-a="back">‹ Voltar</button></div><h1>Assistente</h1><div class="chat" id="chat">${ms.map(m=>`<div class="m ${m.b?'b':'u'}" style="white-space:pre-line">${esc(m.t)}</div>`).join('')}</div><div class="chips">${SUG.map(s=>`<button class="btn ghost" data-a="ask" data-v="${s}">${s}</button>`).join('')}</div><div class="row"><input id="ci" placeholder="Pergunte algo..." style="flex:1;margin:0"><button class="btn" data-a="send">Enviar</button></div>`}
function catsV(){return `<div class="hd"><button class="btn ghost" data-a="back">‹ Voltar</button></div><h1>Categorias</h1><p class="sub">Crie as suas. As padrão não podem ser removidas.</p>${[['d','Despesas'],['r','Receitas']].map(([t,l])=>`<div class="card"><h2>${l}</h2>${listaC(t).map(c=>`<div class="lg2"><i style="background:${cor(c)}"></i><span>${esc(c)}</span>${S.cats[t].includes(c)?`<button class="btn ghost" data-a="dc" data-t="${t}" data-v="${esc(c)}" style="padding:4px 10px">Remover</button>`:'<small>padrão</small>'}<span></span></div>`).join('')}</div>`).join('')}<button class="btn" data-a="nc" style="width:100%">+ Nova categoria</button>`}
function novaCat(){let tp='d';modal(`<h2>Nova categoria</h2><div class="seg" id="tp"><button data-t="d" class="on">Despesa</button><button data-t="r">Receita</button></div><label>Nome</label><input id="cn2" maxlength="20" placeholder="Ex.: Pets"><p class="err" id="er"></p><div class="row"><button class="btn" id="sv">Criar</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>{
 $('#tp').onclick=e=>{const b=e.target.closest('button');if(!b)return;tp=b.dataset.t;[...$('#tp').children].forEach(x=>x.classList.toggle('on',x===b))};
 $('#sv').onclick=()=>{const n=$('#cn2').value.trim();if(!n)return $('#er').textContent='Digite o nome da categoria.';if(listaC(tp).some(x=>norm(x)===norm(n)))return $('#er').textContent='Essa categoria já existe.';S.cats[tp].push(n);save();dlg.close();render()}})}
function mais(){
 if(sub==='metas')return metasV();if(sub==='bot')return botV();if(sub==='cats')return catsV();if(sub==='planos')return planosV();
 return `<h1 data-a="tt">Mais</h1><p class="sub">Metas, assistente e dados.</p><div class="card">${[['sub','metas','🎯','Metas','Acompanhe seus objetivos'],['sub','bot','🤖','Assistente','Pergunte sobre seus gastos'],['sub','cats','🏷','Categorias','Crie as suas próprias'],['sub','planos','⭐','END.VIDAY Premium','Conheça os recursos exclusivos'],...(DEMO()?[['sample','','✨','Carregar dados de exemplo','Modo demonstração']]:[]),['wipe','','🗑','Apagar todos os dados','Começar do zero'],['logout','','🚪','Sair da conta','Seus dados continuam salvos'],['delacc','','⛔','Excluir minha conta','Apaga a conta e todos os dados para sempre']].map(([a,v,e,t,s])=>`<div class="item" role="button" tabindex="0" data-a="${a}" data-v="${v}"><div class="ic">${e}</div><div><b>${t}</b><br><small>${s}</small></div><span>›</span></div>`).join('')}</div>`;
}

/* ---------- ações ---------- */
function novaTx(){
 let tp='d';
 modal(`<h2>Nova transação</h2><div class="seg" id="tp"><button data-t="d" class="on">Despesa</button><button data-t="r">Receita</button></div><label>Valor</label><input id="v" inputmode="decimal" placeholder="0,00"><label>Categoria</label><select id="c"></select><input id="nc" placeholder="Nome da nova categoria" maxlength="20" style="display:none"><label>Descrição</label><input id="d" placeholder="Ex.: Supermercado"><label>Data</label><input id="dt" type="date" value="${iso(now())}"><p class="err" id="er"></p><div class="row"><button class="btn" id="sv">Salvar</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>{
  const fill=()=>{$('#c').innerHTML=listaC(tp).map(c=>`<option>${esc(c)}</option>`).join('')+'<option value="__novo">+ Nova categoria…</option>';$('#nc').style.display='none'};fill();
  $('#c').onchange=()=>{$('#nc').style.display=$('#c').value==='__novo'?'block':'none'};
  $('#tp').onclick=e=>{const b=e.target.closest('button');if(!b)return;tp=b.dataset.t;[...$('#tp').children].forEach(x=>x.classList.toggle('on',x===b));fill()};
  $('#sv').onclick=()=>{const v=num($('#v').value),dt=$('#dt').value;
   if(!(v>0))return $('#er').textContent='Informe um valor maior que zero.';
   if(!dt)return $('#er').textContent='Escolha a data.';
   let cat=$('#c').value;
   if(cat==='__novo'){cat=$('#nc').value.trim().slice(0,20);if(!cat)return $('#er').textContent='Digite o nome da nova categoria.';const ex=listaC(tp).find(x=>norm(x)===norm(cat));if(ex)cat=ex;else S.cats[tp].push(cat)}
   S.tx.push({id:Date.now(),tipo:tp,valor:Math.round(v*100)/100,cat,desc:$('#d').value.trim()||cat,data:dt});
   save();dlg.close();render();toast('Transação salva')};
 });
}
function novaMeta(){
 modal(`<h2>Nova meta</h2><label>Nome</label><input id="mn" placeholder="Ex.: Viagem dos sonhos"><label>Valor da meta</label><input id="ma" inputmode="decimal" placeholder="0,00"><label>Já guardado</label><input id="mg" inputmode="decimal" placeholder="0,00"><p class="err" id="er"></p><div class="row"><button class="btn" id="sv">Criar meta</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>{
  $('#sv').onclick=()=>{const n=$('#mn').value.trim(),a=num($('#ma').value),g=num($('#mg').value)||0;
   if(!n||!(a>0))return $('#er').textContent='Informe o nome e um valor de meta maior que zero.';
   S.metas.push({id:Date.now(),nome:n,alvo:a,atual:Math.max(0,g)});save();dlg.close();render()};
 });
}
function guardar(id){
 const m=S.metas.find(x=>x.id==id);
 modal(`<h2>Guardar em "${esc(m.nome)}"</h2><label>Valor</label><input id="gv" inputmode="decimal" placeholder="0,00"><p class="err" id="er"></p><div class="row"><button class="btn" id="sv">Guardar</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>{
  $('#sv').onclick=()=>{const v=num($('#gv').value);if(!(v>0))return $('#er').textContent='Informe um valor maior que zero.';m.atual+=v;save();dlg.close();render()};
 });
}
function detalhe(id){
 const t=S.tx.find(x=>x.id==id);if(!t)return;
 modal(`<h2>${esc(t.desc)}</h2><p>${esc(t.cat)} • ${dfmt(t.data)}</p><div class="big ${t.tipo==='r'?'ok':'bad'}">${brl(t.valor)}</div><div class="row"><button class="btn red" id="ex">Excluir</button><button class="btn ghost" id="cn">Fechar</button></div>`,()=>{
  $('#ex').onclick=()=>{S.tx=S.tx.filter(x=>x.id!=id);save();dlg.close();render();toast('Transação excluída')};
 });
}
function exemplo(){
 const n=now(),td=n.getDate(),D=(o,d)=>iso(new Date(n.getFullYear(),n.getMonth()+o,o?d:Math.min(d,td)));
 const L=[[0,1,'r','Salário','Salário',4500],[0,10,'r','Extra','Freelance',2350],[0,2,'d','Moradia','Aluguel',1200],[0,3,'d','Alimentação','Supermercado',423.6],[0,5,'d','Transporte','Uber',56.9],[0,8,'d','Lazer','Academia',129.9],[0,9,'d','Alimentação','Restaurante',89],[0,12,'d','Moradia','Conta de luz',180],[0,15,'d','Lazer','Cinema',60],[0,18,'d','Saúde','Farmácia',75],[0,20,'d','Transporte','Combustível',140],[0,22,'d','Alimentação','Mercado',210],[0,24,'d','Educação','Curso online',99],
 [-1,1,'r','Salário','Salário',4500],[-1,2,'d','Moradia','Aluguel',1200],[-1,4,'d','Alimentação','Supermercado',380],[-1,6,'d','Transporte','Uber',40],[-1,10,'d','Lazer','Academia',129.9],[-1,14,'d','Alimentação','Restaurante',60],[-1,20,'d','Moradia','Conta de luz',170],[-1,25,'d','Lazer','Cinema',60],
 [-2,1,'r','Salário','Salário',4500],[-2,3,'d','Moradia','Aluguel',1200],[-2,9,'d','Alimentação','Supermercado',350],[-2,15,'d','Transporte','Uber',45]];
 S.tx=L.map(([o,d,tp,c,ds,v],i)=>({id:Date.now()+i,tipo:tp,valor:v,cat:c,desc:ds,data:D(o,d)}));
 S.metas=[['Viagem dos sonhos',8000,3200],['Reserva de emergência',10000,1500],['Novo celular',3000,1200]].map(([nome,alvo,atual],i)=>({id:Date.now()+100+i,nome,alvo,atual}));
 save();chat=[];go('home');toast('Dados de exemplo carregados');
}

/* ---------- sair da conta (compartilhado) ---------- */
async function sairConta(escopo){
 toast('Saindo…');
 clearTimeout(timer);
 try{await Promise.race([push(),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 try{await Promise.race([sb.auth.signOut({scope:escopo||'local'}),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 try{Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k))}catch(e){}
 UID=null;location.reload();
}
async function excluirConta(){
 const{error}=await sb.rpc('excluir_minha_conta');
 if(error)return toast('Não foi possível excluir. Tente de novo.');
 await sairConta('local');
}

/* ---------- navegação e eventos ---------- */
const I={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',trans:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',fab:'<path d="M12 5v14M5 12h14"/>',perfil:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
$('nav').innerHTML=`<div class="brand"><img onerror="this.onerror=null;this.src=LOGO_FB" class="lg" src="${LOGO}" alt="">END.VIDAY</div>`+[['home','Início'],['trans','Transações'],['fab',''],['chart','Análises'],['menu','Mais'],['perfil','Perfil']].map(([k,l])=>k==='fab'?`<button class="fab" data-nav="fab" aria-label="Adicionar transação">${svg('fab')}<span>Adicionar</span></button>`:`<button data-nav="${k}">${svg(k)}${l}</button>`).join('');
function go(v,s=null){view=v;sub=s;render();window.scrollTo(0,0)}
function render(){
 document.querySelectorAll('nav [data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===view));
 $('#main').innerHTML=({home,trans,chart:analise,menu:mais,perfil:perfilV})[view]();
 const c=$('#chat');if(c)c.scrollTop=c.scrollHeight;
}
$('nav').onclick=e=>{const b=e.target.closest('[data-nav]');if(!b)return;b.dataset.nav==='fab'?novaTx():go(b.dataset.nav)};
$('#main').onclick=e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const d=b.dataset;
 ({
  ft:()=>{fT=d.v;render()},
   assinar:async()=>{
    const btn=$('#btn-assinar'),msg=$('#payerr');
    if(!UID||!sb){toast('Entre na sua conta para continuar.');return}
    if(btn){btn.disabled=true;btn.textContent='Preparando pagamento…'}
    if(msg)msg.textContent='';
    try{
     const{data,error}=await sb.functions.invoke('criar-pagamento',{body:{}});
     if(error)throw error;
     if(!data||!data.paymentUrl||!/^https:\/\//i.test(data.paymentUrl))throw new Error('O servidor não retornou um link de pagamento válido.');
     location.assign(data.paymentUrl);
    }catch(error){
     console.error('Erro ao iniciar pagamento:',error);
     if(msg)msg.textContent='Não foi possível iniciar o pagamento. Verifique sua conexão e tente novamente.';
     if(btn){btn.disabled=false;btn.textContent='Assinar Premium · R$ 9,90'}
    }
   },
  at:()=>{aT=d.v;render()},ap:()=>{aP=+d.v;render()},hide:()=>{S.hide=!S.hide;save();render()},tx:()=>detalhe(d.id),new:novaTx,
 sub:()=>go('menu',d.v),back:()=>go('menu'),ins:()=>go('menu','bot'),nm:novaMeta,nc:novaCat,dc:()=>confirmar('Remover esta categoria?',()=>{S.cats[d.t]=S.cats[d.t].filter(x=>x!==d.v);save();render()}),tt:()=>{if(++taps>=5){taps=0;S.demo=!S.demo;save();toast(S.demo?'Modo demonstração ativado':'Modo demonstração desativado');render()}},gm:()=>guardar(d.id),
 dm:()=>confirmar('Excluir esta meta?',()=>{S.metas=S.metas.filter(m=>m.id!=d.id);save();render()}),
 ask:()=>pergunta(d.v),send:()=>{const v=$('#ci').value.trim();if(v)pergunta(v)},
 sample:()=>S.tx.length?confirmar('Substituir seus dados pelos de exemplo?',exemplo):exemplo(),
 logout:()=>sairConta('local'),
 delacc:()=>confirmar('Excluir sua conta e todos os dados para sempre? Isso não pode ser desfeito.',excluirConta),
 wipe:()=>confirmar('Apagar todos os dados?',()=>{S.tx=[];S.metas=[];S.cats={d:[],r:[]};chat=[];save();go('home')})})[d.a]();
};
$('#main').oninput=e=>{if(e.target.id==='bq'){busca=e.target.value;$('#lista').innerHTML=listaHTML()}};
$('#main').onkeydown=e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;
 if(e.target.id==='ci'){if(e.key==='Enter'&&e.target.value.trim())pergunta(e.target.value.trim());return}
 if(e.target.matches('.item,.ins')){e.preventDefault();e.target.click()}
};
function splash(){
 if(S.seen)return;const s=$('#splash');s.style.display='flex';
 s.innerHTML=`<img onerror="this.onerror=null;this.src=LOGO_FB" class="big-lg" src="${LOGO}" alt=""><h1 class="gold" style="font-size:2.6rem">END.VIDAY</h1><p><b>Seu dinheiro com mais clareza</b></p><p class="sub" style="max-width:320px">Registre seus gastos e rendas, e transforme tudo em análise simples.</p><button class="btn" id="go">Vamos começar →</button>`;
 $('#go').onclick=()=>{S.seen=true;save();s.style.display='none'};
}

/* ---------- perfil (Meu Perfil) ---------- */
/* Opcional: preencha para que "Ajuda e suporte" abra o e-mail e "Termos de uso" abra uma página sua. */
const SUPORTE_EMAIL='',TERMOS_URL='';
let USER=null,editP=false,perr='';window.perfilSecao='';
const ini=()=>((S.perfil&&S.perfil.nome)||(USER&&USER.email)||'?').trim()[0].toUpperCase();
const avatarH=z=>{const f=S.perfil&&S.perfil.foto;return f?`<img src="${f}" alt="Foto de perfil" style="width:${z}px;height:${z}px;border-radius:50%;object-fit:cover;border:2px solid var(--gold)">`:`<div style="width:${z}px;height:${z}px;margin:0 auto;border-radius:50%;display:grid;place-items:center;background:#1b1509;border:2px solid var(--gold);font-size:${Math.round(z/2.4)}px;font-weight:800;color:var(--gold)">${esc(ini())}</div>`};
const TEMAS=[['ouro','Ouro','#f2b84b'],['azul','Azul','#5aa9ff'],['turquesa','Turquesa','#2dd4bf'],['rosa','Rosa','#f472b6'],['roxo','Roxo','#a78bfa'],['verde','Verde','#4ade80'],['vermelho','Vermelho','#fb7185'],['prata','Prata','#cbd5e1'],['laranja','Laranja','#fb923c'],['amarelo','Amarelo','#facc15'],['indigo','Índigo','#818cf8'],['ciano','Ciano','#22d3ee'],['menta','Menta','#6ee7b7'],['vinho','Vinho','#e879a8'],['marrom','Marrom','#d6a477'],['claro','Claro','#f8fafc']];
const aplicaTema=()=>{document.documentElement.dataset.tema=(S.perfil&&S.perfil.tema)||'ouro'};
const perfilItem=(a,e,t,s)=>`<div class="item" role="button" tabindex="0" data-p="${a}"><div class="ic">${e}</div><div><b>${t}</b><br><small>${s}</small></div><span>›</span></div>`;

function perfilLinha(a,icone,titulo,desc){return `<div class="profile-link" role="button" tabindex="0" data-p="secao" data-v="${a}"><span class="profile-link-icon">${icone}</span><span class="profile-link-copy"><b>${titulo}</b><small>${desc}</small></span><span class="profile-chevron">›</span></div>`}
function perfilV(){
 const P=S.perfil||(S.perfil={nome:'',user:'',foto:''}),sec=window.perfilSecao||'';
 const u=USER||{},cr=u.created_at?new Date(u.created_at).toLocaleDateString('pt-BR'):'Não disponível';
 const voltar='<button class="btn ghost" data-p="voltar">← Voltar ao perfil</button>';
 if(sec==='pessoal')return `<div class="profile-detail">${voltar}<h2>Informações pessoais</h2><p class="sub">Dados usados para identificar sua conta.</p>
 <label>Foto de perfil</label><div class="row"><button class="btn ghost" data-p="foto">Alterar foto</button>${P.foto?'<button class="btn ghost" data-p="rfoto">Remover foto</button>':''}<input id="pfi" type="file" accept="image/*" hidden></div>
 <label>Nome completo</label><input id="pnome" maxlength="60" placeholder="Digite seu nome completo" value="${esc(P.nome||'')}" ${editP?'':'disabled'}>
 <label>Nome de usuário</label><input id="puser" maxlength="20" placeholder="Ex.: kauan_lcs" value="${esc(P.user||'')}" ${editP?'':'disabled'}>
 <label>E-mail cadastrado</label><input type="email" value="${esc(u.email||'')}" readonly><p class="profile-note">E-mail usado para entrar na sua conta.</p>
 <label>Data de criação da conta</label><div class="profile-static">${cr}</div><p class="err" id="pe" role="alert">${perr}</p>
 ${editP?'<div class="row"><button class="btn" data-p="salvar">Salvar alterações</button><button class="btn ghost" data-p="cancel">Cancelar</button></div>':'<button class="btn ghost" data-p="edit">Editar informações</button>'}</div>`;
 if(sec==='aparencia')return `<div class="profile-detail">${voltar}<h2>Aparência e preferências</h2><p class="sub">Personalize a visualização do aplicativo.</p><h3>Escolher tema</h3><div class="theme-grid">${TEMAS.map(([k,n,c])=>`<button class="theme-choice ${(P.tema||'ouro')===k?'on':''}" data-p="th" data-v="${k}"><span class="theme-dot" style="background:${c}"></span>${n}</button>`).join('')}</div>
 <label>Formato de exibição dos valores</label><select id="pformato"><option value="normal" ${(P.formato||'normal')==='normal'?'selected':''}>R$ 1.234,56</option><option value="compacto" ${P.formato==='compacto'?'selected':''}>R$ 1,2 mil (compacto)</option></select><p class="profile-note">A opção compacto pode ser aplicada aos resumos e gráficos.</p>
 <label>Idioma</label><select disabled><option>Português (Brasil)</option></select><p class="profile-note">Outros idiomas poderão ser adicionados futuramente.</p></div>`;
 if(sec==='notificacoes'){const N=P.notificacoes||(P.notificacoes={limite:true,contas:true,resumo:false,metas:true});const toggle=(k,t,d)=>`<label class="pref-toggle"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-pref="${k}" ${N[k]?'checked':''}></label>`;return `<div class="profile-detail">${voltar}<h2>Notificações</h2><p class="sub">Escolha quais avisos deseja receber.</p>${toggle('limite','Aviso de limite de gastos','Quando seus gastos se aproximarem do limite mensal')}${toggle('contas','Lembretes de contas a pagar','Lembretes de vencimentos cadastrados')}${toggle('resumo','Resumo financeiro','Receba um resumo semanal ou mensal')}${toggle('metas','Avisos sobre metas financeiras','Atualizações sobre o progresso das suas metas')}<label>Frequência do resumo</label><select id="pfreq"><option value="semanal" ${P.frequenciaResumo!=='mensal'?'selected':''}>Semanal</option><option value="mensal" ${P.frequenciaResumo==='mensal'?'selected':''}>Mensal</option></select><p class="profile-note">Estas preferências ficam salvas. O envio automático depende da ativação do serviço de notificações do END.VIDAY.</p></div>`}
 if(sec==='seguranca')return `<div class="profile-detail">${voltar}<h2>Segurança e privacidade</h2><p class="sub">Proteja sua conta e suas informações.</p><button class="btn" data-p="alterarsenha">Alterar senha</button><p class="profile-note">Você já está conectado. Para recuperar o acesso quando esquecer a senha, use “Esqueci a senha” na tela de login.</p><div class="pref-toggle"><span><b>Ocultar valores financeiros</b><small>Esconde saldos e valores exibidos no aplicativo.</small></span><input type="checkbox" data-p="hide" ${S.hide?'checked':''}></div><div class="item muted"><div class="ic">🔐</div><div><b>Dispositivos conectados</b><br><small>A consulta de sessões/dispositivos ainda não está disponível nesta versão.</small></div></div><button class="btn danger" data-p="del">Excluir minha conta</button></div>`;
 if(sec==='plano'){const plano=P.planoNome||'Gratuito';return `<div class="profile-detail">${voltar}<h2>Meu plano</h2><div class="card"><span class="gold">PLANO ATUAL</span><h2>${esc(plano)}</h2><p class="sub">${plano.toLowerCase()==='gratuito'?'Você está usando os recursos gratuitos do END.VIDAY.':'Plano associado à sua conta.'}</p><button class="btn" data-p="verplanos">Ver planos disponíveis</button></div><h3>Benefícios</h3><p class="sub">Os benefícios dependem do plano contratado e das funcionalidades liberadas na sua conta.</p><h3>Histórico de pagamentos</h3><p class="sub">O histórico será exibido aqui quando o sistema de cobrança estiver conectado à sua conta.</p><h3>Gerenciar assinatura</h3><p class="sub">O gerenciamento ou cancelamento aparecerá aqui após a integração de assinaturas. Nenhuma cobrança pode ser gerenciada por esta tela ainda.</p></div>`}
 if(sec==='dados')return `<div class="profile-detail">${voltar}<h2>Dados e suporte</h2><p class="sub">Tenha controle sobre seus dados e encontre ajuda.</p><h3>Seus dados</h3><div class="row"><button class="btn ghost" data-p="bk">Exportar dados / backup</button><button class="btn ghost" data-p="rs">Restaurar backup</button></div><input id="pim" type="file" accept="application/json,.json" hidden>${perfilItem('ajuda','💬','Central de ajuda','Dúvidas e orientações sobre o aplicativo')}${perfilItem('privacidade','🔒','Política de privacidade','Como seus dados são tratados')}${perfilItem('termos','📄','Termos de uso','Condições de utilização do END.VIDAY')}${perfilItem('sair','🚪','Sair da conta','Encerrar sua sessão')}</div>`;
 const nome=P.nome||'Seu nome',avatar=P.foto?avatarH(64):`<div class="profile-default-avatar"><svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 21v-1.5a7.5 7.5 0 0 1 15 0V21"/></svg></div>`;
 return `<div class="profile-shell"><div class="profile-top"><div class="profile-avatar">${avatar}</div><div class="profile-identity-info"><div class="mid">${esc(nome)}</div><div class="profile-handle">${P.user?'@'+esc(P.user):'@seu_usuario'}</div><span class="profile-status">Conta ativa</span></div><button class="profile-edit-icon" aria-label="Editar perfil" title="Editar perfil" data-p="secao" data-v="pessoal">✎</button></div><div class="profile-divider"></div><h2 class="profile-main-title">Minha conta</h2>${perfilLinha('pessoal','♙','Informações pessoais','Foto, nome, usuário e dados da conta')}${perfilLinha('aparencia','◉','Aparência e preferências','Temas e formato de exibição')}${perfilLinha('notificacoes','♧','Notificações','Avisos e lembretes financeiros')}${perfilLinha('seguranca','♢','Segurança e privacidade','Senha e proteção da conta')}${perfilLinha('plano','▣','Meu plano','Plano, benefícios e pagamentos')}${perfilLinha('dados','▤','Dados e suporte','Backup, ajuda e informações')}</div>`;
}
function termosModal(){
 modal(`<h2>Termos de uso</h2>
<p>Ao usar o END.VIDAY você concorda com os pontos abaixo.</p>
<ul>
<li><b>Finalidade:</b> o app ajuda a registrar e acompanhar suas receitas, despesas e metas. Ele não substitui orientação financeira profissional.</li>
<li><b>Seus dados:</b> as informações que você registra ficam salvas na sua conta e só você tem acesso a elas.</li>
<li><b>Sua conta:</b> você é responsável por manter sua senha em segurança e pelas informações que cadastra.</li>
<li><b>Assistente:</b> as respostas do assistente são automáticas e podem conter erros. Confira os valores importantes.</li>
<li><b>Exclusão:</b> você pode excluir sua conta a qualquer momento. Isso apaga todos os seus dados de forma definitiva.</li>
<li><b>Mudanças:</b> estes termos podem ser atualizados e a versão mais recente fica sempre disponível aqui.</li>
</ul>
<div class="row"><button class="btn" id="cn">Entendi</button></div>`);
}
function ajudaModal(){
 modal(`<h2>Ajuda e suporte</h2>
<ul>
<li><b>Esqueci a senha:</b> em Na tela de login, toque em "Esqueci a senha" e informe seu e-mail.</li>
<li><b>Meus dados sumiram:</b> saia da conta e entre de novo para recarregar tudo.</li>
<li><b>Adicionar um gasto:</b> toque no botão + e preencha valor, categoria e data.</li>
</ul>
${SUPORTE_EMAIL?`<p>Ainda precisa de ajuda? Escreva para <b>${esc(SUPORTE_EMAIL)}</b>.</p>`:''}
<div class="row">${SUPORTE_EMAIL?'<button class="btn" id="mail">Enviar e-mail</button>':''}<button class="btn ghost" id="cn">Fechar</button></div>`,()=>{const m=$('#mail');if(m)m.onclick=()=>{location.href='mailto:'+SUPORTE_EMAIL}});
}
$('#main').addEventListener('click',async e=>{
 const b=e.target.closest('[data-p]');if(!b)return;const a=b.dataset.p;
 const err=t=>{const x=$('#pe');if(x)x.textContent=t};
 if(a==='secao'){window.perfilSecao=b.dataset.v;editP=false;perr='';render()}
 else if(a==='voltar'){window.perfilSecao='';editP=false;perr='';render()}
 else if(a==='edit'){editP=true;window.perfilSecao='pessoal';perr='';render()}
 else if(a==='cancel'){editP=false;perr='';window.perfilSecao='';render()}
 else if(a==='foto')$('#pfi').click();
 else if(a==='rfoto'){S.perfil.foto='';save();render()}
 else if(a==='salvar'){
  const n=$('#pnome').value.trim(),us=$('#puser').value.trim().replace(/^@/,'');
  if(n.length<2)return err('Digite seu nome completo.');
  if(us&&!/^[a-z0-9_.]{3,20}$/i.test(us))return err('Usuário: 3 a 20 letras, números, _ ou .');
  S.perfil.nome=n;S.perfil.user=us;save();editP=false;perr='';window.perfilSecao='';render();toast('Perfil salvo');
 }
 else if(a==='senha'){
  const x=$('#pse'),btn=$('#bsenha'),em=USER&&USER.email;
  if(!em)return x.textContent='Não foi possível identificar seu e-mail.';
  btn.disabled=true;x.className='err';x.textContent='';
  const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.href.split('#')[0]});
  btn.disabled=false;
  if(error){x.className='err';x.textContent='Não foi possível enviar o e-mail agora. Aguarde um minuto e tente de novo.';return}
  x.className='msg';x.textContent='Pronto! Enviamos o link para '+em+'. Confira também o spam.';
 }

 else if(a==='alterarsenha')novaSenha();
 else if(a==='verplanos'){window.perfilSecao='';render();const tab=document.querySelector('[data-tab="planos"],[data-page="planos"]');if(tab)tab.click();else toast('Abra a área Planos pelo menu principal.')}
 else if(a==='privacidade')modal(`<h2>Política de privacidade</h2><p>O END.VIDAY utiliza os dados cadastrados para oferecer os recursos de controle financeiro e manter sua conta. Evite registrar informações sensíveis que não sejam necessárias.</p><p>Esta é uma apresentação inicial. Antes de disponibilizar o aplicativo ao público, publique uma política completa com os dados reais de armazenamento, compartilhamento, retenção e contato.</p><div class="row"><button class="btn" id="cn">Fechar</button></div>`);

 else if(a==='global')confirmar('Sair de todos os aparelhos?',()=>sairConta('global'));
 else if(a==='th'){S.perfil.tema=b.dataset.v;aplicaTema();save();render()}
 else if(a==='bk'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download='endviday-backup.json';l.click();toast('Backup exportado')}
 else if(a==='rs')$('#pim').click();
 else if(a==='hide'){S.hide=!S.hide;save();render()}
 else if(a==='ajuda')ajudaModal();
 else if(a==='termos'){TERMOS_URL?window.open(TERMOS_URL,'_blank','noopener'):termosModal()}
 else if(a==='sair')sairConta('local');
 else if(a==='del')confirmar('Excluir sua conta e todos os dados para sempre? Isso não pode ser desfeito.',excluirConta);
});
$('#main').addEventListener('change',e=>{
 if(e.target.id==='pformato'){S.perfil.formato=e.target.value;save();toast('Preferência salva');return}
 if(e.target.id==='pfreq'){S.perfil.frequenciaResumo=e.target.value;save();toast('Preferência salva');return}
 if(e.target.dataset.pref){S.perfil.notificacoes=S.perfil.notificacoes||{};S.perfil.notificacoes[e.target.dataset.pref]=e.target.checked;save();return}
 if(e.target.dataset.p==='hide'){S.hide=e.target.checked;save();render();return}
 if(e.target.id==='pt'){S.perfil.teto=num(e.target.value)||0;save();render();return}
 if(e.target.id==='pim'&&e.target.files[0]){const f=e.target.files[0],r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.tx))throw 0;Object.assign(S,o);if(!S.cats||!S.cats.d)S.cats={d:[],r:[]};if(!Array.isArray(S.metas))S.metas=[];if(!S.perfil)S.perfil={nome:'',user:'',foto:''};save();aplicaTema();render();toast('Backup restaurado')}catch(_){toast('Arquivo inválido')}};r.readAsText(f);return}
 if(e.target.id!=='pfi'||!e.target.files[0])return;
 const r=new FileReader();
 r.onload=()=>{const im=new Image();im.onload=()=>{const z=256,c=document.createElement('canvas');c.width=c.height=z;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);S.perfil=S.perfil||{nome:'',user:'',foto:''};S.perfil.foto=c.toDataURL('image/jpeg',.85);save();render();toast('Foto atualizada')};im.onerror=()=>toast('Imagem inválida');im.src=r.result};
 r.readAsDataURL(e.target.files[0]);
});

/* ---------- conta ---------- */
function authUI(msg){
 const a=$('#auth');a.style.display='flex';let modo='in';
 const draw=m=>{
  a.innerHTML=`<div class="card" style="width:min(100%,380px)"><div style="text-align:center"><img onerror="this.onerror=null;this.src=LOGO_FB" class="lg" src="${LOGO}" alt=""><h1 class="gold">END.VIDAY</h1><p class="sub">${modo==='in'?'Entre na sua conta':'Crie sua conta grátis'}</p></div><label>E-mail</label><input id="ae" type="email" autocomplete="email" inputmode="email"><label>Senha</label><input id="ap" type="password" autocomplete="${modo==='in'?'current-password':'new-password'}" placeholder="mínimo 6 caracteres"><p class="err" id="aer" role="alert">${m||''}</p><button class="btn" id="ago" style="width:100%">${modo==='in'?'Entrar':'Criar conta'}</button><div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost" id="asw">${modo==='in'?'Criar conta':'Já tenho conta'}</button><button class="btn ghost" id="afg">Esqueci a senha</button></div></div>`;
  const er=t=>$('#aer').textContent=t,go1=$('#ago');
  $('#asw').onclick=()=>{modo=modo==='in'?'up':'in';draw()};
  $('#afg').onclick=async()=>{const e=$('#ae').value.trim();if(!e)return er('Digite seu e-mail acima e toque de novo.');const{error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.href.split('#')[0]});er(error?'Não foi possível enviar o e-mail.':'Enviamos um link para redefinir a senha no seu e-mail.')};
  go1.onclick=async()=>{
   const e=$('#ae').value.trim(),p=$('#ap').value;
   if(!/^\S+@\S+\.\S+$/.test(e))return er('Digite um e-mail válido.');
   if(p.length<6)return er('A senha precisa ter pelo menos 6 caracteres.');
   go1.disabled=true;er('');
   if(modo==='in'){const{error}=await sb.auth.signInWithPassword({email:e,password:p});go1.disabled=false;if(error)return er('E-mail ou senha incorretos.');return entrar()}
   const{data,error}=await sb.auth.signUp({email:e,password:p});go1.disabled=false;
   if(error)return er('Não foi possível criar a conta: '+error.message);
   if(data.session)return entrar();
   modo='in';draw('Conta criada! Confirme seu e-mail pelo link que enviamos e depois entre.');
  };
 };
 draw(msg);
}
function novaSenha(){
 modal(`<h2>Nova senha</h2><label>Digite a nova senha</label><input id="ns" type="password" autocomplete="new-password" placeholder="mínimo 6 caracteres"><p class="err" id="er"></p><div class="row"><button class="btn" id="sv">Salvar</button><button class="btn ghost" id="cn">Cancelar</button></div>`,()=>{
  $('#sv').onclick=async()=>{const p=$('#ns').value;if(p.length<6)return $('#er').textContent='Mínimo de 6 caracteres.';const{error}=await sb.auth.updateUser({password:p});if(error)return $('#er').textContent='Não foi possível alterar a senha.';dlg.close();toast('Senha alterada')};
 });
}
async function entrar(){
 const{data}=await sb.auth.getSession();
 if(!data.session)return authUI();
 UID=data.session.user.id;USER=data.session.user;$('#auth').style.display='none';
 await pull();aplicaTema();render();splash();
}
if(!CONFIG_OK){const a=$('#auth');a.style.display='flex';a.innerHTML='<div class="card" style="max-width:380px"><h2>Falta configurar</h2><p>Abra o arquivo e cole a URL e a chave do seu projeto Supabase nas constantes <b>SB_URL</b> e <b>SB_KEY</b> (início do script).</p></div>'}
else{sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')setTimeout(novaSenha,0)});entrar()}
