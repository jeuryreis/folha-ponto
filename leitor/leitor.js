// Lê o demonstrativo de pagamento (PDF, foto ou print) no próprio aparelho. Nada é enviado para fora.
// ler(arquivo, cfg, progresso) -> {linhas:[{d,t,min,v}], sal, comp}
//   cfg.tipo(descrição) diz o tipo das linhas conhecidas; as regras daqui servem para outros modelos de demonstrativo
//   t: 'he50', 'he100'... (hora extra pelo percentual), 'hn50' (hora extra noturna), 'not' (adicional noturno), 'dsr', 'comp' (horas compensadas, desconta)
window.Leitor=(()=>{
const LIB=new URL('lib/',document.currentScript.src).href;
const MES=['JANEIRO','FEVEREIRO','MARCO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'];
const limpo=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const NUM=/\d{1,3}:\d{2}(?!\d)|\d{1,4},\d{4}(?!\d)|\d{1,3}(?:[.,]\d{3})+[.,]\d{2}(?!\d)|\d+[.,]\d{2}(?!\d)/g;
const valor=s=>{if(/,\d{4}$/.test(s))return +s.replace(',','.');const d=s.replace(/\D/g,'');return +d/100};

// palavras soltas {t,x,y,w,h} -> linhas de cima para baixo, palavras da esquerda para a direita
function emLinhas(ps){const ls=[];
  ps.filter(p=>p.t.trim()).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(p=>{const c=p.y+p.h/2,l=ls.slice(-6).find(l=>Math.abs(l.c-c)<Math.max(l.h,p.h)*.5);
    if(l){l.ps.push(p);l.c+=(c-l.c)/l.ps.length}else ls.push({c:c,h:p.h,ps:[p]})});
  ls.sort((a,b)=>a.c-b.c).forEach(l=>l.ps.sort((a,b)=>a.x-b.x));return ls.map(l=>l.ps)}
// um trecho de PDF pode ter várias palavras: separa, com a posição aproximada de cada uma
function palavras(ps){const r=[];ps.forEach(p=>{const n=p.t.length||1;let m;const re=/\S+/g;while(m=re.exec(p.t))r.push({t:m[0],x:p.x+p.w*m.index/n,w:p.w*m[0].length/n,y:p.y,h:p.h})});return r}

function competencia(ts){const acha=t=>{let m=t.match(new RegExp('('+MES.join('|')+')\\s*(?:DE|/|-)?\\s*(20\\d\\d)'));if(m)return m[2]+'-'+String(MES.indexOf(m[1])+1).padStart(2,'0');
    m=t.match(/(?:^|[^\d/.])(0[1-9]|1[0-2])\s*\/\s*(20\d\d)(?!\d)/);return m?m[2]+'-'+m[1]:null};
  for(const t of ts)if(/COMPET|REFER|FOLHA|PERIODO|MES/.test(t)){const c=acha(t);if(c)return c}
  for(const t of ts){const c=acha(t);if(c)return c}return null}

// todos os valores que podem ser o salário base, do mais provável ao menos provável
function salarios(ls,ts){const achou=[];const num=t=>{const m=t.match(NUM);return m&&m[0].length===t.replace(/^R\$|[;|]$/g,'').length?valor(m[0]):null};
  for(let i=0;i<ls.length;i++){const l=ls[i];for(let j=0;j<l.length;j++){const a=limpo(l[j].t).replace(/[^A-Z]/g,'');if(a!=='SALARIO'&&a!=='SAL'&&a!=='SALARIOBASE')continue;
      let k=j;if(a!=='SALARIOBASE'){if(l[j+1]&&/^(BASE|CONTRATUAL|NOMINAL|FIXO|MENSAL)/.test(limpo(l[j+1].t).replace(/[^A-Z]/g,'')))k=j+1;else if(!/:$/.test(l[j].t))continue}
      let n=k+1;while(l[n]&&/^(R\$|[:|$-]+)$/.test(l[n].t))n++;
      if(l[n]){const v=num(l[n].t);if(v>300){achou.push(v);continue}}
      const x=(l[j].x+l[k].x+l[k].w)/2,larg=Math.max(60,(l[k].x+l[k].w-l[j].x)*1.3);
      for(let q=i+1;q<Math.min(ls.length,i+3);q++){let b=null;ls[q].forEach(p=>{const v=num(p.t),d=Math.abs(p.x+p.w/2-x);if(v>300&&d<larg&&(!b||d<b.d))b={v:v,d:d}});if(b){achou.push(b.v);break}}}}
  for(const t of ts){if(!/^\W*(\d{1,5}\s+)?\W*(SALARIO|DIAS NORMAIS|HORAS NORMAIS|DIAS TRAB|HORAS TRAB|SALARIO MENSAL)/.test(t)||/BASE|FAMILIA|CONTR|13|FERIAS/.test(t))continue;
    const n=t.match(NUM);if(n&&n.length>1&&[30,31,220].includes(Math.round(valor(n[0]))))achou.push(valor(n[n.length-1]))}
  // "Salário 30 Dias 3.000,00"; com menos dias (férias), acha o salário do mês inteiro
  for(const t of ts){const m=t.match(/^\W*(?:\d{1,5}\s+)?SALARIO\s+(\d{1,2})\s+DIAS?\b/),n=m&&t.match(NUM);if(n&&+m[1]>0)achou.push(Math.round(valor(n[n.length-1])/Math.min(30,+m[1])*3000)/100)}
  return [...new Set(achou)]}

function interpretar(ls,cfg){
  // duas vias lado a lado: fica só a primeira
  ls=ls.map(l=>{const w=palavras(l),m=w.length/2;if(w.length>3&&m%1===0&&w.slice(0,m).every((p,i)=>p.t===w[m+i].t))return w.slice(0,m);return w}).filter(l=>l.length);
  const ts=ls.map(l=>limpo(l.map(p=>p.t).join(' ')).replace(/(\d)\s*([.,])\s+(\d{2})(?!\d)/g,'$1$2$3'));
  // o salário certo é o que fecha com as contas das horas extras do próprio demonstrativo
  const sals=salarios(ls,ts),cand=sals.concat(cfg.sal&&!sals.includes(cfg.sal)?[cfg.sal]:[]);let melhor=null;
  (cand.length?cand:[0]).forEach(s=>{const hb=s/(cfg.div||220),l=linhasDe(ls,ts,hb,cfg),n=l.filter(x=>/^he/.test(x.t)&&x.min&&x.v&&hb&&Math.abs(x.v/(x.min/60*hb*(1+x.t.slice(2)/100))-1)<.01).length;
    if(!melhor||n>melhor.n)melhor={n:n,l:l,s:s}});
  return {linhas:melhor.l,sal:sals.includes(melhor.s)||melhor.n?melhor.s||null:null,comp:competencia(ts)}}
function linhasDe(ls,ts,hb,cfg){const achadas=[];
  ls.forEach((l,li)=>trechos(l.map(p=>p.t).join(' ')).forEach(({d,ns,dep})=>{const D=limpo(d);
    const pm=D.match(/(\d{2,3})(?:[.,]\d{1,2})?\s*%/);let tipo=cfg.tipo?cfg.tipo(d):null,pct=pm?+pm[1]:0,pn=0;
    if(!tipo&&/\bBASE\b|TOTAL|LIQUIDO|INSS|IRRF|I\.R\.|FGTS|BANCO DE H|ATRASO|FALTA|DESCONTO DE|\b13/.test(D)&&!/EXTRA.*%/.test(D))return;
    const desc=D.replace(/\d{1,3}(?:[.,]\d{1,2})?\s*%/g,' ');
    const folga=/(FOLGA|DOMINGO|FERIADO|REPOUSO)S?\s*(\/\s*\w+\s*)?(TRAB|LABOR)/.test(desc),comp=/COMPENSAD/.test(desc),dsr=!folga&&/\b[DR]\.?\s?S\.?\s?R\b|REPOUSO|DESCANSO/.test(desc),
      he=folga||/EXTRA|\bH\.?\s?E\b|\bHR?S?\.?\s?EXT/.test(desc),no=/NOTURN|\bAD\w*\.?\s?NOT/.test(desc);
    if(!tipo&&!dsr&&!he&&!no&&!comp)return;
    // percentual sem o sinal: "50,00 22:55 453,12"
    if(!pm&&ns.length>2&&/^\d{2,3}[.,]00$/.test(ns[0])&&valor(ns[0])>=20&&valor(ns[0])<=200)pn=valor(ns.shift());
    let v=valor(ns[ns.length-1]),ref=ns.length>1?ns[0]:null;
    if(ns.length===1&&ns[0].includes(':')){ref=ns[0];v=null}
    const min=ref?horas(ref):null;
    if(pn&&/^he/.test(tipo||''))tipo='he'+pn;
    if(!tipo){if(comp)tipo='comp';else if(dsr)tipo='dsr';else if(he){pct=pct||pn;
        if(pct<20||pct>300){const q=desc.match(/\b(50|55|60|65|70|75|80|90|100|110|120|150|200)\b/);pct=q?+q[1]:0}
        if(!pct)pct=folga||/DOMINGO|FERIADO|FOLGA/.test(desc)?cfg.pDob:cfg.pHe;
        tipo=(no?'hn':'he')+pct}
      else tipo='not'}
    // um número só, menor que o valor de uma hora, é a quantidade: o valor pago ficou separado dela (outra palavra no meio ou linha vizinha)
    let mn=min;
    if(/^h[en]/.test(tipo)&&mn==null&&v!=null&&hb&&v<hb){mn=Math.round(v*60);v=valorPerto(ls,li,dep,mn/60*hb*(1+tipo.slice(2)/100),tipo[1]==='n')}
    achadas.push({d:d.replace(/[|_]+/g,' ').replace(/\s+/g,' ').trim().slice(0,48),t:tipo,min:tipo==='dsr'?null:mn,v:v})}));
  // duas vias na mesma folha: conta uma só. Linhas iguais dentro da mesma via (dois RSR) contam as duas
  const ch=l=>l.t+'|'+l.min+'|'+l.v,n=achadas.length,m=n/2;
  if(n>1&&m%1===0&&achadas.slice(0,m).every((l,i)=>ch(l)===ch(achadas[m+i]))&&vias(ts)>1)return achadas.slice(0,m);
  if(vias(ts)>1){const q={},u={};achadas.forEach(l=>q[ch(l)]=(q[ch(l)]||0)+1);return achadas.filter(l=>{const k=ch(l);u[k]=(u[k]||0)+1;return u[k]<=Math.ceil(q[k]/2)})}
  return achadas}
// valor pago que combina com as horas: no resto da linha ou, se não houver, na linha de baixo ou de cima. Noturna paga mais, conforme o adicional
function valorPerto(ls,i,dep,esp,not){const ok=v=>not?v>=esp*.99&&v<=esp*1.75:Math.abs(v/esp-1)<.015,nums=t=>(t.match(NUM)||[]).filter(n=>!n.includes(':')).map(valor);
  const txt=l=>l?l.map(p=>p.t).join(' ').replace(/(\d)\s*([.,])\s+(\d{2})(?!\d)/g,'$1$2$3'):'';
  for(const t of [dep,txt(ls[i+1]),txt(ls[i-1])]){const v=nums(t).find(ok);if(v!=null)return v}return null}
// quantas vias do demonstrativo há na folha: repete o salário base ou o desconto do INSS
function vias(ts){const c={};let m=1;ts.forEach(t=>{const k=/\bINSS\b.*\d,\d{2}/.test(t)||/SALARIO.*\d,\d{2}/.test(t)?t.replace(/\s/g,''):null;if(k)m=Math.max(m,c[k]=(c[k]||0)+1)});return m}
// "020 Horas Extras 15,00 675,00 901 INSS 14,00 951,62" -> um trecho por lançamento: descrição e os números logo depois dela
// a unidade entre a quantidade e o valor ("40,00 Horas 1.200,00") é descartada
function trechos(s){const ps=s.replace(/(\d)\s+(?:horas?|hrs?|hs|dias?)\.?\s+(?=(?:R\$\s*)?\d)/gi,'$1 ').replace(/(\d)\s*([.,])\s+(\d{2})(?!\d)/g,'$1$2$3').replace(/(\d)\s+%/g,'$1%').split(/\s+/),r=[];let a=null;
  const ehNum=p=>{const m=p.replace(/^R\$|^[-+]|[-+;|]$/g,'').match(NUM);return m&&m[0].length===p.replace(/^R\$|^[-+]|[-+;|]$/g,'').length?m[0]:null};
  ps.forEach((p,i)=>{const n=ehNum(p);if(n){if(a){a.ns.push(n);a.i=i}return}
    if(a&&a.ns.length){if(!/[A-Za-z\u00c0-\u00fa]{3}/.test(p)&&(i+1>=ps.length||ehNum(ps[i+1])))return;a=null}
    if(!a){if(!/[A-Za-z\u00c0-\u00fa]/.test(p))return;a={d:'',ns:[],i:0};r.push(a)}
    a.d+=(a.d?' ':'')+p});
  r.forEach(x=>x.dep=ps.slice(x.i+1).join(' '));return r.filter(x=>x.ns.length)}
// a quantidade vem em decimal: 6,17 = 6 horas e 10 minutos. Só é hora:minuto quando vem com dois-pontos
function horas(r){if(r.includes(':')){const p=r.split(':');return p[0]*60+ +p[1]}return Math.round(valor(r)*60)}

// ---------- arquivo
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(erro('rede'))};document.head.appendChild(s)});
const erro=c=>Object.assign(new Error(c),{code:c});
// foto: cinza e sem sombra (cada ponto comparado com a claridade em volta)
function preparar(fonte,w,h){const e=Math.min(w<1500?Math.min(3,1900/w):1,2600/Math.max(w,h)*(w<1500?1.3:1)),W=Math.round(w*e),H=Math.round(h*e),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(fonte,0,0,W,H);
  const im=x.getImageData(0,0,W,H),d=im.data,g=new Uint8Array(W*H),s=new Float64Array((W+1)*(H+1));
  for(let i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;
  for(let j=0;j<H;j++){let l=0;for(let i=0;i<W;i++){l+=g[j*W+i];s[(j+1)*(W+1)+i+1]=s[j*(W+1)+i+1]+l}}
  const r=Math.max(12,Math.round(W/50));
  for(let j=0;j<H;j++){const a=Math.max(0,j-r),b=Math.min(H,j+r);for(let i=0;i<W;i++){const p=Math.max(0,i-r),q=Math.min(W,i+r),m=(s[b*(W+1)+q]-s[a*(W+1)+q]-s[b*(W+1)+p]+s[a*(W+1)+p])/((b-a)*(q-p)),k=j*W+i;
    let v=g[k]/(m||1);v=v>.93?255:Math.max(0,(v-.45)/.48*255);d[k*4]=d[k*4+1]=d[k*4+2]=v;d[k*4+3]=255}}
  x.putImageData(im,0,0);return c}
async function ocr(telas,prog){if(!window.Tesseract)await script(LIB+'tesseract.min.js');
  let n=0,falha=null;const w=await Promise.race([window.Tesseract.createWorker('por',1,{workerPath:LIB+'worker.min.js',corePath:LIB,langPath:LIB.replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',errorHandler:e=>{falha=e},
      logger:m=>prog(m.status==='recognizing text'?'Lendo':'Preparando o leitor',m.status==='recognizing text'?(n+m.progress/3)/telas.length:null)}).catch(()=>{throw erro('rede')}),
    new Promise((ok,no)=>setTimeout(()=>no(erro('rede')),120000))]);
  const passo=async(t,modo)=>{await w.setParameters({tessedit_pageseg_mode:modo});const r=await w.recognize(t,{},{blocks:true,text:false}),o=[];n+=1/3;
    (r.data.blocks||[]).forEach(b=>b.paragraphs.forEach(p=>p.lines.forEach(l=>l.words.forEach(q=>{const s=q.text.replace(/^[|[\](){}_\u2014]+|[|[\](){}_\u2014]+$/g,'');
      if(/[A-Za-z\u00c0-\u00fa0-9]/.test(s))o.push({t:s,x:q.bbox.x0,y:q.bbox.y0,w:q.bbox.x1-q.bbox.x0,h:q.bbox.y1-q.bbox.y0,c:q.confidence})}))));return o};
  try{const ls=[];
    for(let t of telas){const p1=await passo(t,'11'),hs=p1.map(p=>p.h).sort((a,b)=>a-b),alt=hs[hs.length>>1]||24;
      // endireita e apaga as linhas da tabela; lê de dois jeitos e junta o que um viu e o outro não
      t=semGrade(girar(t,inclinacao(p1,alt)),alt);
      const a=await passo(t,'11'),b=await passo(t,'4');
      const bate=(p,q)=>Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x)>.3*Math.min(p.w,q.w)&&Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y)>.3*Math.min(p.h,q.h);
      const fica=a.filter(p=>{const q=b.filter(q=>bate(p,q));return !q.length||q.every(q=>q.c<=p.c)}),todos=fica.concat(b.filter(q=>!fica.some(p=>bate(p,q))));
      const inc=inclinacao(todos,alt);todos.forEach(p=>{p.y-=(p.x+p.w/2)*inc;const m=p.y+p.h/2;p.h=Math.min(p.h,alt*1.3);p.y=m-p.h/2});
      ls.push(...emLinhas(todos))}
    return ls}finally{w.terminate()}}
// inclinação (tangente) que melhor alinha as palavras em linhas
function inclinacao(ps,alt){let m=0,b=-1;const f=Math.max(3,alt/4);
  for(let k=-80;k<=80;k++){const tg=k/1000,c={};ps.forEach(p=>{const i=Math.round((p.y+p.h/2-(p.x+p.w/2)*tg)/f);c[i]=(c[i]||0)+1});let s=-Math.abs(k)/400;for(const i in c)s+=c[i]*c[i]+c[i]*(c[+i+1]||0);if(s>b){b=s;m=tg}}return m}
function girar(t,tg){if(Math.abs(tg)<.004)return t;const c=document.createElement('canvas');c.width=t.width;c.height=t.height+Math.ceil(Math.abs(tg)*t.width);const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  x.setTransform(1,-tg,0,1,0,tg>0?tg*t.width:0);x.drawImage(t,0,0);x.setTransform(1,0,0,1,0,0);return c}
function semGrade(t,alt){const W=t.width,H=t.height,x=t.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,W,H),d=im.data,e=new Uint8Array(W*H),z=new Uint8Array(W*H);
  for(let i=0;i<e.length;i++)e[i]=d[i*4]<170?1:0;
  const risca=(ini,passo,n,min)=>{let r=0;for(let i=0;i<=n;i++){if(i<n&&e[ini+i*passo]){r++;continue}if(r>=min)for(let k=i-r;k<i;k++)z[ini+k*passo]=1;r=0}};
  for(let j=0;j<H;j++)risca(j*W,1,W,Math.round(alt*4));for(let i=0;i<W;i++)risca(i,W,H,Math.round(alt*1.9));
  for(let i=0;i<z.length;i++)if(z[i])d[i*4]=d[i*4+1]=d[i*4+2]=255;x.putImageData(im,0,0);return t}
async function lerPdf(f,prog){prog('Preparando o leitor',null);let lib;try{lib=await import(LIB+'pdf.min.mjs')}catch(e){throw erro('rede')}
  lib.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.mjs';let doc;
  const tarefa=lib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false});
  try{doc=await tarefa.promise}catch(e){throw erro(e&&e.name==='PasswordException'?'senha':'arquivo')}
  try{const ls=[],pgs=[];let letras=0;const N=Math.min(doc.numPages,4);
    for(let i=1;i<=N;i++){prog('Lendo',(i-1)/N);const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),tc=await pg.getTextContent();pgs.push(pg);
      const ps=tc.items.filter(t=>t.str&&t.str.trim()).map(t=>{const m=lib.Util.transform(vp.transform,t.transform),h=Math.hypot(m[2],m[3])||8;letras+=t.str.length;return {t:t.str,x:m[4],y:m[5]-h,w:t.width,h:h}});
      ls.push(...emLinhas(ps))}
    if(letras>80)return ls;
    // PDF que é só uma imagem escaneada
    const telas=[];for(const pg of pgs.slice(0,2)){const v1=pg.getViewport({scale:1}),vp=pg.getViewport({scale:1900/v1.width}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;telas.push(preparar(c,c.width,c.height))}
    return await ocr(telas,prog)}finally{tarefa.destroy()}}
async function lerImagem(f,prog){prog('Preparando o leitor',null);const u=URL.createObjectURL(f);
  try{const im=new Image();im.src=u;try{await im.decode()}catch(e){throw erro('arquivo')}return await ocr([preparar(im,im.naturalWidth,im.naturalHeight)],prog)}finally{URL.revokeObjectURL(u)}}
async function ler(f,cfg,prog){const pdf=/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name);return interpretar(await(pdf?lerPdf:lerImagem)(f,prog||(()=>{})),cfg)}
return {ler:ler,interpretar:interpretar}})();
