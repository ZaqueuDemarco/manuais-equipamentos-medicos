// Gera a versão pública a partir da página do Claude.
// Uso: node gerar.js <pagina-do-claude.html> <endereço do site, com / no fim>
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [,,src,base]=process.argv;
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('trecho não encontrado: '+a.slice(0,60));return s.replace(a,()=>b)};
(async()=>{
  let h=fs.readFileSync(src,'utf8');
  const n=JSON.parse(h.match(/id="state">([\s\S]*?)<\/script>/)[1]).manuais.length;
  const T='Manuais de equipamentos médicos hospitalares em PDF',D=`Site gratuito com links para ${n} manuais e guias de equipamentos médicos: ventiladores, monitores, bombas de infusão, anestesia, autoclaves, neonatal e oftalmologia. Pesquise por modelo ou fabricante.`;
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
  await p.goto('file://'+path.resolve(src));await p.waitForTimeout(600);
  await p.screenshot({path:'imagem.png'});
  const pre={};for(const i of['list','nav','count','src'])pre[i]=await p.$eval('#'+i,e=>e.innerHTML);
  await b.close();
  // lista já escrita no HTML, para buscadores e para abrir sem esperar o script
  h=once(h,'<div id="list"></div>',`<div id="list">${pre.list}</div>`);
  h=once(h,'<nav id="nav" aria-label="Categorias"></nav>',`<nav id="nav" aria-label="Categorias">${pre.nav}</nav>`);
  h=once(h,'<p id="count" aria-live="polite"></p>',`<p id="count" aria-live="polite">${pre.count}</p>`);
  h=once(h,'<ul id="src"></ul>',`<ul id="src">${pre.src}</ul>`);
  h=h.replace(/<title>[^<]*<\/title>/,`<title>${T}</title>`).replace(/<meta name="claude:search"[^>]*>/,()=>`<meta name="description" content="${D}">
<meta name="google-site-verification" content="4e12gu0CpLEEmSAHbw5SL2ZNh4ho0ic4t24360rQwKY">
<link rel="canonical" href="${base}">
<link rel="icon" href="icone.svg" type="image/svg+xml">
<meta name="theme-color" content="#17383b">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${D}">
<meta property="og:url" content="${base}">
<meta property="og:image" content="${base}imagem.png">
<meta name="twitter:card" content="summary_large_image">`);
  // o painel de cadastro só existe na página do Claude
  h=once(h,`ABOUT=document.querySelector('meta[name="claude:search"]').content`,'ABOUT=""');
  h=once(h,'ou da Anvisa.</p></div>',`ou da Anvisa.</p></div>
  <div style="grid-column:1/-1"><h2>Privacidade</h2><p>O site conta, sem cookies e sem identificar você, as visitas, os manuais abertos e as pesquisas que não acharam nada. Isso mostra quais manuais ainda faltam. A contagem é feita pelo serviço GoatCounter.</p></div>`);
  const fim=h.lastIndexOf('</body>');
  h=h.slice(0,fim)+'<script src="contador.js"></script>\n<script data-goatcounter="https://manuaismedicos.goatcounter.com/count" async src="goatcounter.js"></script>\n'+h.slice(fim);
  // fonte guardada no próprio site, sem chamar o Google
  const f=h.indexOf('<link rel="stylesheet" href="https://fonts.googleapis.com'),g=h.indexOf('>',f)+1;
  if(f<0||f>h.indexOf('<body>'))throw Error('fonte não encontrada');
  h=h.slice(0,f)+'<style>@font-face{font-family:"Libre Franklin";src:url(fontes/libre-franklin.woff2) format("woff2");font-weight:400 700;font-display:swap}</style>'+h.slice(g);
  // só entram links https
  const ruim=JSON.parse(h.match(/id="state">([\s\S]*?)<\/script>/)[1]).manuais.filter(m=>!/^https:\/\/[^\s"<>]+$/.test(m.url));
  if(ruim.length)throw Error('link inválido: '+ruim.map(m=>m.url).join(', '));
  // o navegador só aceita código deste site; o script embutido é liberado pela impressão digital
  const app=h.match(/<script id="app">([\s\S]*?)<\/script>/)[1],sha=require('crypto').createHash('sha256').update(app).digest('base64'),GC='https://manuaismedicos.goatcounter.com';
  h=once(h,'<meta charset="utf-8">\n<meta name="viewport"',`<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'sha256-${sha}'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data: ${GC}; connect-src ${GC}; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport"`);
  fs.writeFileSync('index.html',h);
  fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
  fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod></url></urlset>\n`);
  console.log(n,'manuais');
})();
