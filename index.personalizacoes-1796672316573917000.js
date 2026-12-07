/* Motor de personalizações: executado depois dos scripts originais. Não substitui o layout importado. */
window.StudioApply=function(doc,ops){
 const get=s=>{try{return doc.querySelector(s)}catch{return null}};
 for(const op of ops){const e=get(op.target);if(!e)continue;
  switch(op.kind){
   case 'style':for(const [k,v] of Object.entries(op.values))e.style.setProperty(k,v,'important');break;
   case 'text':{const nodes=[...e.childNodes].filter(n=>n.nodeType===3);if(nodes.length){nodes[0].nodeValue=op.value;nodes.slice(1).forEach(n=>n.nodeValue='')}else e.prepend(doc.createTextNode(op.value));break;}
   case 'attr':e.setAttribute(op.name,op.value);break;
   case 'remove':e.remove();break;
   case 'move':{const p=get(op.parent),b=op.before?get(op.before):null;if(p&&p!==e&&!e.contains(p))p.insertBefore(e,b&&b.parentElement===p?b:null);break;}
   case 'add':{const n=doc.createElement(op.tag);n.setAttribute('data-studio-id',op.id);if(op.tag==='img'){n.src=op.src||'';n.alt='Imagem';n.style.maxWidth='100%'}else if(op.tag==='article'){n.innerHTML='<h3>Novo card</h3><p>Descrição do card</p>';n.style.cssText='padding:20px;border:1px solid currentColor;border-radius:12px'}else n.textContent=op.value||'';e.append(n);break;}
   case 'duplicate':{const n=e.cloneNode(true);[n,...n.querySelectorAll('*')].forEach(x=>{x.removeAttribute('id');x.removeAttribute('data-studio-id')});n.dataset.studioId=op.id;e.after(n);break;}
  }
 }
};

window.addEventListener("load",()=>window.StudioApply(document,[{"kind": "add", "target": "#rules", "tag": "img", "id": "4ee8b666-fae7-4b5b-8bb0-a0fd7cb5083e", "value": ""}, {"kind": "attr", "target": "[data-studio-id=\"\\34 ee8b666-fae7-4b5b-8bb0-a0fd7cb5083e\"]", "name": "src", "value": "assets/personalizadas/1796672302256265300.webp"}]));
