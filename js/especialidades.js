/* Especialidades: lista desplegable con estilo propio y pills que llenan el formulario.
   El <select> original sigue siendo el que valida y envía el dato. */
(function(){
var s=document.getElementById('sp');if(!s)return;
var pills=document.querySelectorAll('[data-pick]'),label=document.querySelector('label[for=sp]');
var box=document.createElement('div'),btn=document.createElement('button'),list=document.createElement('ul'),act=0;
box.className='sel';s.parentNode.insertBefore(box,s);box.appendChild(s);
label.id='sp-label';
btn.type='button';btn.className='sel-btn';btn.id='sp-btn';
btn.setAttribute('role','combobox');btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','sp-list');btn.setAttribute('aria-labelledby','sp-label sp-btn');
list.className='sel-list';list.id='sp-list';list.hidden=true;list.setAttribute('role','listbox');list.setAttribute('aria-labelledby','sp-label');
box.appendChild(btn);box.appendChild(list);
var veil=document.createElement('div');veil.className='sel-veil';s.form.appendChild(veil);/* difuminado detrás de la lista abierta */
s.tabIndex=-1;s.setAttribute('aria-hidden','true');
s.addEventListener('focus',function(){btn.focus()});
label.addEventListener('click',function(e){e.preventDefault();btn.focus()});

var opts=[].filter.call(s.options,function(o){return o.value});
var items=opts.map(function(o,i){
  var li=document.createElement('li');li.id='sp-o'+i;li.setAttribute('role','option');list.appendChild(li);
  li.addEventListener('click',function(){pick(o.value);close();btn.focus()});
  li.addEventListener('mousemove',function(){if(act!==i)mark(i)});
  return li});

function sync(){
  btn.textContent=s.options[s.selectedIndex].text;
  items.forEach(function(li,i){li.textContent=opts[i].text;li.setAttribute('aria-selected',opts[i].selected)});
  pills.forEach(function(p){p.setAttribute('aria-pressed',p.dataset.pick===s.value)});
}
function pick(v){s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}
function mark(i){act=i;items.forEach(function(li,n){li.classList.toggle('act',n===i)});btn.setAttribute('aria-activedescendant',items[i].id)}
function open(){list.hidden=false;s.form.classList.add('sel-on');btn.setAttribute('aria-expanded','true');mark(Math.max(0,opts.indexOf(s.options[s.selectedIndex])));list.scrollIntoView({block:'nearest'})}
function close(){list.hidden=true;s.form.classList.remove('sel-on');btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-activedescendant')}

btn.addEventListener('click',function(){list.hidden?open():close()});
btn.addEventListener('keydown',function(e){
  var k=e.key,n=items.length;
  if(list.hidden){if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();open()}return}
  if(k==='ArrowDown')mark((act+1)%n);
  else if(k==='ArrowUp')mark((act+n-1)%n);
  else if(k==='Home')mark(0);
  else if(k==='End')mark(n-1);
  else if(k==='Enter'||k===' '){pick(opts[act].value);close()}
  else if(k==='Escape')close();
  else{if(k==='Tab')close();return}
  e.preventDefault();
});
document.addEventListener('click',function(e){if(!box.contains(e.target))close()});
pills.forEach(function(p){p.addEventListener('click',function(){pick(p.dataset.pick===s.value?'':p.dataset.pick)})});
s.addEventListener('change',sync);
s.form.addEventListener('reset',function(){setTimeout(sync,0)});
/* al cambiar ES/EN se reescriben las opciones */
new MutationObserver(sync).observe(s,{childList:true,characterData:true,subtree:true});
sync();
})();
