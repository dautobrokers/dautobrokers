'use strict';
const products=[...document.querySelectorAll('.product')],filters=[...document.querySelectorAll('.filter')],selectButtons=[...document.querySelectorAll('.select-material')],search=document.getElementById('search');
let current='all',selected=new Set(),dialogKey=null,lastTrigger=null;
try{const loaded=JSON.parse(localStorage.getItem('dautobrokers-materials')||'[]');if(Array.isArray(loaded))selected=new Set(loaded.filter(k=>Object.hasOwn(categories,k)));}catch{}
const dialog=document.getElementById('dialog'),dialogSelect=document.getElementById('dialog-select'),list=document.getElementById('material-list'),status=document.getElementById('list-status');
function refresh(){
 const query=search.value.trim().toLowerCase();let count=0;
 products.forEach(p=>{const visible=(current==='all'||p.dataset.key===current)&&p.dataset.search.includes(query);p.hidden=!visible;if(visible)count++;});
 filters.forEach(b=>{const active=b.dataset.filter===current;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 document.getElementById('results').textContent=count+' material '+(count===1?'category':'categories');
 document.getElementById('empty').hidden=count!==0;
 selectButtons.forEach(b=>{const active=selected.has(b.dataset.select);b.textContent=active?'In list ✓':'Add to list +';b.setAttribute('aria-pressed',String(active));});
 document.getElementById('list-count').textContent=selected.size;
 document.getElementById('empty-list').hidden=selected.size!==0;
 document.getElementById('clear-list').disabled=!selected.size;document.getElementById('download-list').disabled=!selected.size;
 list.replaceChildren(...[...selected].map(key=>{const row=document.createElement('li');const title=document.createElement('span');title.textContent=categories[key].title;const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+categories[key].title);remove.addEventListener('click',()=>{toggle(key);document.getElementById('project').focus?.();});row.append(title,remove);return row;}));
 if(dialogKey)dialogSelect.textContent=selected.has(dialogKey)?'Remove from list':'Add to list';
}
function persist(){try{localStorage.setItem('dautobrokers-materials',JSON.stringify([...selected]));}catch{}}
function toggle(key){if(selected.has(key))selected.delete(key);else selected.add(key);persist();status.textContent='';refresh();}
filters.forEach(b=>b.addEventListener('click',()=>{current=b.dataset.filter;refresh();}));
selectButtons.forEach(b=>b.addEventListener('click',()=>toggle(b.dataset.select)));
search.addEventListener('input',refresh);
document.getElementById('reset').addEventListener('click',()=>{current='all';search.value='';refresh();filters[0].focus();});
document.getElementById('clear-list').addEventListener('click',()=>{selected.clear();persist();refresh();status.textContent='Material list cleared.';});
document.getElementById('download-list').addEventListener('click',()=>{
 if(!selected.size)return;
 const text='DAUTOBROKERS — Preliminary material categories\n\n'+[...selected].map(k=>'- '+categories[k].title).join('\n')+'\n\nPlanning list only. No quoted quantities, prices, inventory or technical specifications.\n';
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='dautobrokers-material-list.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status.textContent='Material list download prepared.';
});
document.querySelectorAll('.detail').forEach(b=>b.addEventListener('click',()=>{
 const key=b.dataset.detail;dialogKey=key;lastTrigger=b;
 document.getElementById('dialog-title').textContent=categories[key].title;document.getElementById('dialog-description').textContent=categories[key].description;
 const image=document.getElementById('dialog-image');image.src='assets/'+key+'.webp';image.alt=categories[key].alt;
 document.getElementById('dialog-list').replaceChildren(...categories[key].items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
 refresh();dialog.showModal();dialog.querySelector('.close').focus();
}));
dialogSelect.addEventListener('click',()=>{if(dialogKey)toggle(dialogKey);});dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{dialogKey=null;lastTrigger?.focus();});
const nav=document.getElementById('nav'),menu=document.getElementById('menu');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}menu.addEventListener('click',()=>{if(nav.classList.toggle('open'))menu.setAttribute('aria-expanded','true');else closeMenu();});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
document.getElementById('year').textContent=new Date().getFullYear();refresh();
