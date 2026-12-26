// Contagem anônima de acessos (GoatCounter, sem cookies).
// Além das visitas, conta manuais abertos e pesquisas que não acharam nada.
{
  const send=(path,title)=>window.goatcounter?.count?.({path,title,event:true});
  const list=document.getElementById('list'),q=document.getElementById('q'),seen=new Set();
  const open=e=>{
    const a=e.target.closest('a');if(!a||e.button>1)return;
    const li=a.closest('li'),mk=li?.querySelector('.mk')?.textContent,md=li?.querySelector('b')?.textContent;
    if(mk&&md)send('manual: '+mk+' '+md,mk+' '+md);
  };
  list.addEventListener('click',open);list.addEventListener('auxclick',open);
  let t;
  q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{
    const s=q.value.trim().toLowerCase().replace(/\s+/g,' ');
    // ignora textos longos, e-mails e números que possam ser documento ou telefone
    if(s.length<3||s.length>50||s.includes('@')||/\d{8,}/.test(s.replace(/[\s().-]/g,''))||seen.has(s)||!list.querySelector('.none')||document.getElementById('lang').value)return;
    seen.add(s);send('sem resultado: '+s,s);
  },2000)});
}
