// Nova Aether V4 — JavaScript do leitor e das demais seções.
'use strict';
// Atalhos para elementos HTML e dados públicos.
const $=id=>document.getElementById(id), data=window.NOVA;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
// Armazenamento local: funciona mesmo quando o navegador bloqueia a gravação.
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,val){try{localStorage.setItem(key,val)}catch{}}
// Sempre começa na capa e no primeiro capítulo, sem restaurar a última página.
// A leitura nunca utiliza progresso antigo, inclusive em sites já publicados.
try{localStorage.removeItem('nova-page')}catch{}
let page=0;
let night=read('nova-night')==='true', busy=false, opened=false;
const stage=$('book').parentElement, leaf=$('flip-leaf'), cover=$('book-cover');
const mobile=()=>matchMedia('(max-width:720px)').matches;
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Aguarda o fim da animação, com fallback caso o navegador não envie o evento.
function waitTurn(node){return new Promise(resolve=>{if(reduced()){resolve();return;}let timer;const done=()=>{clearTimeout(timer);node.removeEventListener('transitionend',end);resolve()};const end=e=>{if(e.target===node&&e.propertyName==='transform')done()};node.addEventListener('transitionend',end);const css=getComputedStyle(stage).getPropertyValue('--flip-ms').trim();const ms=(parseFloat(css)||1250)*(css.endsWith('ms')?1:1000);timer=setTimeout(done,ms+100)})}
// Índice dos capítulos: gerado automaticamente a partir de data/dados.js.
data.capitulos.forEach((c,i)=>{const opt=el('option',`${String(i+1).padStart(2,'0')} · ${c.titulo}`);opt.value=i;$('chapter').append(opt)});
// Renderização independente da ilustração e do texto, usada nas folhas móveis.
function art(a,i){const c=data.capitulos[i];a.replaceChildren();if(c.imagem){const im=el('img');im.src=`assets/images/${c.imagem}.webp`;im.alt=`Arte ilustrativa de ${c.titulo}`;a.append(im,el('span','Arte do projeto · ilustrativa','art-label'))}else a.append(el('span','✦','star'))}
function text(p,i){const c=data.capitulos[i];p.replaceChildren();p.append(el('div',`CAPÍTULO ${String(i+1).padStart(2,'0')}`,'eyebrow'),el('h3',c.titulo),el('div',c.data,'date'));c.texto.forEach(t=>p.append(el('p',t)))}
// Atualiza os botões e o indicador de leitura.
function controls(){
 $('chapter').value=page;
 $('counter').textContent=opened?`${page+1} de ${data.capitulos.length}`:'Capa';
 $('prev').disabled=busy||!opened;
 $('prev').textContent=page===0?'← Capa':'← Anterior';
 $('next').disabled=busy;
 $('next').textContent=!opened?'Abrir livro →':page===data.capitulos.length-1?'Fechar livro →':'Próxima →';
 $('chapter').disabled=busy||!opened;$('mode').disabled=busy;$('close-book').disabled=busy||!opened;
 $('progress').style.width=opened?`${(page+1)/data.capitulos.length*100}%`:'0%';
}
function render(){art($('book-art'),page);text($('page'),page);controls()}
// Modo noturno e preferência persistida.
function mode(){ $('book').classList.toggle('night',night);$('mode').setAttribute('aria-pressed',String(night));$('mode').textContent=night?'Modo claro':'Modo noturno';save('nova-night',night)}
// Animação explícita da capa: não depende de transições CSS antigas ou do cache.
async function animateCover(opening){
 const closed=mobile()?'translateX(0) rotateY(0deg)':'translateX(-50%) rotateY(0deg)';
 const flat='translateX(0) rotateY(0deg)', turned='translateX(0) rotateY(-180deg)';
 const frames=opening?[{transform:closed},{transform:flat,offset:.22},{transform:turned}]:[{transform:turned},{transform:flat,offset:.78},{transform:closed}];
 if(reduced()||!cover.animate)return;
 const animation=cover.animate(frames,{duration:1050,easing:'ease-in-out',fill:'both'});
 try{await animation.finished}catch{}finally{animation.cancel()}
}
async function openBook(){
 if(opened||busy||!data.capitulos.length)return;
 busy=true;page=0;render();cover.hidden=false;
 stage.classList.remove('closed','closing');stage.classList.add('opening');
 await animateCover(true);cover.hidden=true;stage.classList.remove('opening');
 opened=true;busy=false;controls();
}
async function closeBook(){
 if(busy||!opened)return;
 busy=true;controls();cover.hidden=false;
 stage.classList.remove('opening','closed');stage.classList.add('closing');
 await animateCover(false);stage.classList.remove('closing');stage.classList.add('closed');
 opened=false;page=0;busy=false;render();
}
// Uma única navegação para gestos, teclado e botões.
function advance(dir){
 if(busy)return;
 if(!opened){if(dir>0)return openBook();return;}
 if((dir>0&&page===data.capitulos.length-1)||(dir<0&&page===0))return closeBook();
 return turn(page+dir);
}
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
 if(busy||target===page||target<0||target>=data.capitulos.length||Math.abs(target-page)!==1)return;
 if(!opened)return openBook();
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
// Gestos sobre a capa e as páginas: deslizar para a esquerda avança;
// deslizar para a direita volta. O último avanço fecha o livro.
cover.onclick=()=>{if(!suppressClick)openBook()};
$('close-book').onclick=closeBook;$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);
// O índice informa a página atual; nenhuma seleção pode saltar páginas.
$('chapter').onchange=e=>{const target=Number(e.target.value);$('chapter').value=page;if(opened&&target!==page)advance(target>page?1:-1)};$('mode').onclick=()=>{night=!night;mode()};
$('cronicas').addEventListener('keydown',e=>{
 if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
});$('book').tabIndex=0;
// Pointer Events atendem ao toque, mouse e caneta, sem impedir rolagem vertical.
let gesture=null,suppressClick=false;
// Compatibilidade com versões antigas do CSS: gestos horizontais não viram rolagem.
stage.style.touchAction='pan-y';stage.style.userSelect='none';cover.style.touchAction='pan-y';
stage.querySelectorAll('img').forEach(img=>img.draggable=false);
stage.addEventListener('pointerdown',e=>{
 if(busy||!e.isPrimary||e.button!==0)return;
 suppressClick=false;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
});
stage.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3){
  suppressClick=true;
  if(!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);
 }
});
stage.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){suppressClick=true;advance(dx<0?1:-1);}
 if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
 setTimeout(()=>{suppressClick=false},350);
});
stage.addEventListener('pointercancel',()=>{gesture=null;suppressClick=false});
stage.addEventListener('dragstart',e=>e.preventDefault());
// A capa é sempre o estado inicial, inclusive após atualizar a página.
// Reinicialização explícita: nunca herda estado de abertura ou página anterior.
function resetBook(){if(busy)return;opened=false;page=0;cover.hidden=false;leaf.hidden=true;stage.classList.remove('opening','closing','cover-reset');stage.classList.add('closed');render();}
resetBook();mode();
window.addEventListener('pageshow',e=>{if(e.persisted)resetBook()});
// Compatibilidade com o HTML V4 original, sem substituir o arquivo do usuário.
const hint=$('cronicas').querySelector('.book-extra .fine');if(hint)hint.textContent='Deslize para a esquerda para abrir, avançar e fechar no final. Para voltar, deslize à direita.';
const note=$('cronicas').querySelector('p.fine:last-child');if(note)note.textContent='O livro sempre abre na primeira página. Use os gestos ou os botões.';
// Habitantes: somente fichas públicas. Não coloque dados privados no repositório.
data.jogadores.filter(j=>!j.privado).forEach(j=>{const card=el('article');const av=el('div',j.tipo==='x4'?'🐧':j.nick[0],'avatar');av.setAttribute('aria-hidden','true');card.append(av,el('h3',j.nick),el('span',j.cargo,'tag'),el('p',j.bio),el('p',j.feito,'fine'));$('players').append(card)});

// Galeria: abre a imagem em uma janela modal.
data.memoria.forEach(m=>{const b=el('button');b.type='button';const img=el('img');img.src=`assets/images/${m.imagem}.webp`;img.alt=m.titulo;img.loading='lazy';const t=el('span',m.titulo);t.append(el('small',m.nota));b.append(img,t);b.onclick=()=>{$('large').src=img.src;$('large').alt=m.titulo;$('large-caption').textContent=m.nota;$('lightbox').showModal()};$('gallery').append(b)});$('close').onclick=()=>$('lightbox').close();$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});

// Regras: cria a lista numerada.
data.regras.forEach((r,i)=>{const d=el('div',null,'rule');d.append(el('b',String(i+1).padStart(2,'0')),el('span',r));$('rules').append(d)});

