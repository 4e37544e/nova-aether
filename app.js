// Nova Aether V2 — JavaScript do leitor e das demais seções.
'use strict';
// Atalhos para elementos HTML e dados públicos.
const $=id=>document.getElementById(id), data=window.NOVA;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
// Armazenamento local: funciona mesmo quando o navegador bloqueia a gravação.
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,val){try{localStorage.setItem(key,val)}catch{}}
let page=Math.max(0,Math.min(data.capitulos.length-1,Math.floor(Number(read('nova-page'))||0)));
let night=read('nova-night')==='true', busy=false, opened=false;
const stage=$('book').parentElement, leaf=$('flip-leaf'), cover=$('book-cover');
const mobile=()=>matchMedia('(max-width:720px)').matches;
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Aguarda o fim da animação, com fallback caso o navegador não envie o evento.
function waitTurn(node){return new Promise(resolve=>{if(reduced()){resolve();return;}let timer;const done=()=>{clearTimeout(timer);node.removeEventListener('transitionend',end);resolve()};const end=e=>{if(e.target===node&&e.propertyName==='transform')done()};node.addEventListener('transitionend',end);const ms=parseFloat(getComputedStyle(stage).getPropertyValue('--flip-ms'))||850;timer=setTimeout(done,ms+100)})}
// Índice dos capítulos: gerado automaticamente a partir de dados.js.
data.capitulos.forEach((c,i)=>{const opt=el('option',`${String(i+1).padStart(2,'0')} · ${c.titulo}`);opt.value=i;$('chapter').append(opt)});
// Renderização independente da ilustração e do texto, usada nas folhas móveis.
function art(a,i){const c=data.capitulos[i];a.replaceChildren();if(c.imagem){const im=el('img');im.src=`assets/${c.imagem}.webp`;im.alt=`Arte ilustrativa de ${c.titulo}`;a.append(im,el('span','Arte do projeto · ilustrativa','art-label'))}else a.append(el('span','✦','star'))}
function text(p,i){const c=data.capitulos[i];p.replaceChildren();p.append(el('div',`CAPÍTULO ${String(i+1).padStart(2,'0')}`,'eyebrow'),el('h3',c.titulo),el('div',c.data,'date'));c.texto.forEach(t=>p.append(el('p',t)))}
// Atualiza os botões e o indicador de leitura.
function controls(){ $('chapter').value=page;$('counter').textContent=`${page+1} de ${data.capitulos.length}`;$('prev').disabled=busy||!opened||page===0;$('next').disabled=busy||!opened||page===data.capitulos.length-1;$('chapter').disabled=busy;$('mode').disabled=busy;$('close-book').disabled=busy||!opened;$('progress').style.width=`${(page+1)/data.capitulos.length*100}%`;}
function render(){art($('book-art'),page);text($('page'),page);controls();save('nova-page',page)}
// Modo noturno e preferência persistida.
function mode(){ $('book').classList.toggle('night',night);$('mode').setAttribute('aria-pressed',String(night));$('mode').textContent=night?'Modo claro':'Modo noturno';save('nova-night',night)}
// Capa: abre para a esquerda; fechar retorna à capa sem perder o capítulo.
async function openBook(){if(opened||busy)return;busy=true;controls();stage.classList.remove('closed');stage.classList.add('opening');await waitTurn(cover);cover.hidden=true;stage.classList.remove('opening');opened=true;busy=false;controls()}
function closeBook(){if(busy)return;opened=false;cover.hidden=false;stage.classList.add('closed');controls();cover.focus({preventScroll:true})}
// Cria frente e verso da folha. No celular, cada face representa o capítulo inteiro.
function face(id,i,kind,isMobile){const f=$(id);f.replaceChildren();f.classList.toggle('mobile-face',isMobile);if(kind==='art'||isMobile){const a=el('div',null,'book-art');art(a,i);f.append(a)}if(kind==='text'||isMobile){const p=el('article',null,'page');text(p,i);f.append(p)}}
// Folheamento curvo: cada faixa é uma seção da MESMA folha de papel.
// A posição de cada faixa é calculada a partir da tangente da curva.
// Não há troca de quadros: requestAnimationFrame atualiza a geometria continuamente.
function curl(forward, m){
 const book=$('book'), front=$('flip-front'), back=$('flip-back');
 const w=m?book.clientWidth:book.clientWidth/2, h=book.clientHeight;
 const n=32, dw=w/n, strips=[];
 leaf.style.width=w+'px'; leaf.style.height=h+'px';
 leaf.style.transform='none';leaf.style.transition='none';
 // Copia as duas faces como uma impressão contínua, recortada em faixas.
 for(let j=0;j<n;j++){
  const strip=el('div',null,'paper-strip');strip.style.width=(dw+.6)+'px';
  for(const [source,reverse] of [[front,false],[back,true]]){
   const side=el('div',null,'paper-side'+(reverse?' reverse':''));
   const content=source.cloneNode(true);content.removeAttribute('id');
   content.classList.remove('flip-back');content.classList.add('paper-print');
   content.style.width=w+'px';content.style.height=h+'px';
   content.style.left=-(reverse?n-1-j:j)*dw+'px';
   side.append(content,el('div',null,'paper-shade'));strip.append(side);
  }
  leaf.append(strip);strips.push(strip);
 }
 // Velocidade definida no CSS. A curvatura desaparece nos extremos.
 const css=getComputedStyle(stage).getPropertyValue('--flip-ms').trim();
 const duration=(parseFloat(css)||1250)*(css.endsWith('ms')?1:1000);
 return new Promise(resolve=>{
  let start;
  function frame(now){
   if(start===undefined)start=now;
   const raw=Math.min(1,(now-start)/duration), eased=raw*raw*(3-2*raw);
   const t=forward?eased:1-eased;
   const bend=1.65*Math.sin(Math.PI*t);let x=0,z=0;
   for(let j=0;j<n;j++){
    const u=(j+.5)/n;
    const a=-Math.PI*t+bend*(.5-u);
    const strip=strips[j];
    strip.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${a}rad)`;
    const shade=Math.abs(Math.sin(a))*.25+Math.sin(Math.PI*t)*u*.09;
    strip.querySelectorAll('.paper-shade').forEach(v=>v.style.opacity=shade);
    x+=dw*Math.cos(a);z-=dw*Math.sin(a);
   }
   book.style.setProperty('--turn-shadow',String(Math.sin(Math.PI*t)*.28));
   if(raw<1)requestAnimationFrame(frame);else{strips.forEach(v=>v.remove());book.style.removeProperty('--turn-shadow');resolve()}
  }
  requestAnimationFrame(frame);
 });
}
// A página de destino fica sob a folha; a outra permanece imóvel até o fim.
async function turn(target){
 if(busy||target===page||target<0||target>=data.capitulos.length)return;
 if(!opened){await openBook();if(!opened||busy)return}
 busy=true;controls();const forward=target>page,m=mobile();
 if(reduced()){page=target;busy=false;render();return}
 const old=page,book=$('book');
 // Congela a altura durante o movimento para evitar saltos de layout.
 book.style.height=book.offsetHeight+'px';
 if(forward){face('flip-front',old,'text',m);face('flip-back',target,'art',m);if(m)art($('book-art'),target);text($('page'),target)}
 else{face('flip-front',target,'text',m);face('flip-back',old,'art',m);art($('book-art'),target);if(m)text($('page'),target)}
 leaf.hidden=false;await curl(forward,m);leaf.hidden=true;
 book.style.height='';page=target;busy=false;render();
}
// Navegação por botões, índice, teclado e toque horizontal.
cover.onclick=openBook;$('close-book').onclick=closeBook;$('prev').onclick=()=>turn(page-1);$('next').onclick=()=>turn(page+1);$('chapter').onchange=e=>turn(Number(e.target.value));$('mode').onclick=()=>{night=!night;mode()};
$('cronicas').addEventListener('keydown',e=>{if(!opened||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(page+(e.key==='ArrowRight'?1:-1))}});$('book').tabIndex=0;
let start=null;$('book').addEventListener('touchstart',e=>{const t=e.changedTouches[0];start={x:t.clientX,y:t.clientY}},{passive:true});$('book').addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(opened&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)turn(page+(dx<0?1:-1))},{passive:true});
// Estado inicial: capa fechada, conteúdo preparado e progresso recuperado.
stage.classList.add('closed');render();mode();
// Habitantes: somente fichas públicas. Não coloque dados privados no repositório.
data.jogadores.filter(j=>!j.privado).forEach(j=>{const card=el('article');const av=el('div',j.tipo==='x4'?'🐧':j.nick[0],'avatar');av.setAttribute('aria-hidden','true');card.append(av,el('h3',j.nick),el('span',j.cargo,'tag'),el('p',j.bio),el('p',j.feito,'fine'));$('players').append(card)});

// Galeria: abre a imagem em uma janela modal.
data.memoria.forEach(m=>{const b=el('button');b.type='button';const img=el('img');img.src=`assets/${m.imagem}.webp`;img.alt=m.titulo;img.loading='lazy';const t=el('span',m.titulo);t.append(el('small',m.nota));b.append(img,t);b.onclick=()=>{$('large').src=img.src;$('large').alt=m.titulo;$('large-caption').textContent=m.nota;$('lightbox').showModal()};$('gallery').append(b)});$('close').onclick=()=>$('lightbox').close();$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});

// Regras: cria a lista numerada.
data.regras.forEach((r,i)=>{const d=el('div',null,'rule');d.append(el('b',String(i+1).padStart(2,'0')),el('span',r));$('rules').append(d)});

// SOLICITAÇÕES: envio POST ao FormSubmit, sem abrir aplicativo de e-mail.
// O serviço apresenta seu próprio CAPTCHA e confirmação; não simulamos sucesso.
const joinForm = $('join-form');
const sendRequest = $('send-request');
const nickField = $('nick');
const agreeField = $('agree');
// O destinatário pode ser substituído pelo identificador recebido na ativação.
joinForm.action = 'https://formsubmit.co/' + encodeURIComponent(data.destinatarioSolicitacoes);
$('join-url').value = location.protocol === 'https:' || location.protocol === 'http:' ? location.href.split('#')[0] : '';
// Só habilita o botão quando houver nick e concordância expressa.
function checkJoin(){
  sendRequest.disabled = !agreeField.checked || !nickField.value.trim();
}
agreeField.addEventListener('change',checkJoin);
nickField.addEventListener('input',checkJoin);
joinForm.addEventListener('submit',event=>{
  nickField.value=nickField.value.trim();
  if(!nickField.value || !agreeField.checked){
    event.preventDefault();
    checkJoin();
    $('feedback').textContent='Informe seu nick e aceite as regras.';
    return;
  }
  if(!['http:','https:'].includes(location.protocol)){
    event.preventDefault();
    $('feedback').textContent='Publique o site no GitHub Pages antes de testar o envio.';
    return;
  }
  sendRequest.disabled=true;
  $('feedback').textContent='Encaminhando ao serviço de envio. Conclua a verificação, se solicitada.';
});
// Reativa o botão se o visitante retornar pela navegação do navegador.
window.addEventListener('pageshow',checkJoin);
checkJoin();
