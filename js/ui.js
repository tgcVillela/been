(function(){
var d=document,root=d.documentElement,still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

var hdr=d.querySelector('header');
function onScroll(){if(hdr)hdr.classList.toggle('scrolled',window.scrollY>8)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

var groups=[
  ['.hero-copy>*,.top .wrap>*',''],
  ['.pics,.qform','zoomin'],
  ['.strip li',''],
  ['.sh,.why .stick,.faq .stick,.contact h2,.cta .box,.sec h2,.sec .wrap>p,.sec .two>div>p,.sec .two>div>.check,.center',''],
  ['.why dt,.why dd,.faq details','lft'],
  ['.cat,.card,.map,.side,.info>div,ol.steps li','zoomin'],
  ['.two>.photo,.gal>.photo','zoomin'],
  ['footer .wrap>div','']
];
var els=[];
groups.forEach(function(g){d.querySelectorAll(g[0]).forEach(function(el){
  if(el.closest('[hidden]')||el.classList.contains('rv'))return;
  el.classList.add('rv');if(g[1])el.classList.add(g[1]);els.push(el)})});
els.forEach(function(el){
  var sib=Array.prototype.filter.call(el.parentNode.children,function(c){return c.classList.contains('rv')});
  var i=sib.indexOf(el);if(i>0)el.style.setProperty('--d',Math.min(i,6)*0.08+'s')});

if(still||!('IntersectionObserver' in window)){els.forEach(function(el){el.classList.add('in')})}
else{
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var el=e.target;
    if(e.isIntersecting){el.classList.remove('up');el.classList.add('in');if(el.closest('.faq'))io.unobserve(el)}/* preguntas: aparecen una sola vez */
    else if(el.classList.contains('in')){el.classList.remove('in');el.classList.toggle('up',e.boundingClientRect.top<0)}
  })},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el){io.observe(el)});
}

d.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||still||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
  var u=new URL(a.href,location.href);
  if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))return;
  if(u.pathname===location.pathname&&u.search===location.search)return;
  e.preventDefault();root.classList.add('leaving');
  setTimeout(function(){location.href=u.href},300);
});
window.addEventListener('pageshow',function(){root.classList.remove('leaving')});

d.querySelectorAll('form[data-f]').forEach(function(f){
  f.addEventListener('submit',function(){
    f.classList.add('tried');
    var bad=f.querySelector(':invalid:not(.hp)');
    if(bad){var w=bad.closest('.f');if(w){w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')}}
  },true);
  f.addEventListener('reset',function(){f.classList.remove('tried')});
  f.addEventListener('animationend',function(e){if(e.target.classList.contains('shake'))e.target.classList.remove('shake')});
});
})();
