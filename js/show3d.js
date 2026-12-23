/* Sección 3D: bolsa tipo T (sellos arriba y abajo, sello aleta atrás) que gira, crece y desaparece con el scroll;
   el fondo pasa de negro al lienzo crema. Sin WebGL se usa la versión plana (.pouch). */
(function(){
var sec=document.querySelector('.show');if(!sec)return;
var stick=sec.querySelector('.show-stick'),stage=sec.querySelector('.stage'),copy=sec.querySelector('.show-copy'),list=sec.querySelector('.show-feats'),hint=sec.querySelector('.show-hint'),feats=list.querySelectorAll('li');
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var A=[11,8,16],B=[249,248,246];/* negro -> lienzo #f9f8f6 */
function cl(x){return x<0?0:x>1?1:x}
function seg(p,a,b){return cl((p-a)/(b-a))}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}

/* Espacio libre para la bolsa: con el título visible va debajo de él; después usa el hueco sobre los beneficios */
var L={};
function fit(top,bot){var h=Math.max(150,Math.min(bot-top,560,stick.clientWidth*.95));return{h:h,y:(top+bot)/2}}
function measure(){
  var H=stick.clientHeight,gap=Math.max(36,Math.min(64,H*.065));
  L.a=fit(copy.offsetTop+copy.offsetHeight+gap,(still?list.offsetTop:hint.offsetTop)-16);
  L.b=fit(100,list.offsetTop-28);
}

var gl=bag(stage.querySelector('canvas'),function(){stage.classList.add('gl');draw()});
var ticking=false;
function draw(){
  ticking=false;
  var r=sec.getBoundingClientRect(),total=sec.offsetHeight-innerHeight,p=still||total<=0?0:cl(-r.top/total),st=sec.style;
  var intro=still?1:ease(seg(p,0,.14)),spin=ease(seg(p,.08,.66)),grow=ease(seg(p,.64,.94)),fade=seg(p,.78,.96),bg=ease(seg(p,.82,1)),m=ease(seg(p,.16,.32));
  var v={ty:(1-intro)*60,ry:-24+spin*384,rx:8-spin*12+grow*4,s:.82+intro*.18+grow*2.2,h:L.a.h+(L.b.h-L.a.h)*m,y:L.a.y+(L.b.y-L.a.y)*m};
  st.setProperty('--ty',v.ty+'px');
  st.setProperty('--ry',v.ry+'deg');
  st.setProperty('--rx',v.rx+'deg');
  st.setProperty('--s',v.s.toFixed(3));
  st.setProperty('--bh',v.h.toFixed(1)+'px');
  st.setProperty('--by',v.y.toFixed(1)+'px');
  st.setProperty('--o',(intro*(1-fade)).toFixed(3));
  st.setProperty('--fs',(1+grow*.8).toFixed(3));
  if(gl&&r.bottom>0&&r.top<innerHeight)gl(v);
  if(still)return;
  st.setProperty('--co',(1-seg(p,.16,.3)).toFixed(3));
  st.setProperty('--cy',(-seg(p,.16,.3)*30)+'px');
  st.setProperty('--glow',(1-fade).toFixed(3));
  var c=A.map(function(a,i){return Math.round(a+(B[i]-a)*bg)});
  stick.style.setProperty('--showbg','rgb('+c.join(',')+')');
  var idx=p<.3||p>.66?-1:Math.min(2,Math.floor((p-.3)/.12));
  feats.forEach(function(li,i){li.classList.toggle('on',i===idx)});
}
function req(){if(!ticking){ticking=true;requestAnimationFrame(draw)}}
function re(){measure();req()}
addEventListener('scroll',req,{passive:true});addEventListener('resize',re);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(re);
document.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){setTimeout(re,0)})});
measure();draw();

/* ---------- Malla y material de la bolsa (WebGL2, sin librerías) ---------- */
function bag(cv,ready){
  var g=cv.getContext&&cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!g)return null;
  var W=.667,D=.125,SEAL=.875,NX=96,NY=128;/* medio ancho, medio grosor, inicio del sello; la media altura es 1 */
  function sm(a,b,x){x=cl((x-a)/(b-a));return x*x*(3-2*x)}
  function pt(u,v,side){
    var av=Math.abs(v),puff=Math.pow(cl(1-Math.pow(av/SEAL,3.2)),.62);
    var z=D*puff*Math.pow(cl(1-Math.pow(Math.abs(u),2.6)),.6);
    var near=sm(.42,SEAL-.03,av)*(1-sm(SEAL-.05,SEAL,av));/* pliegues que nacen en los sellos */
    z+=near*(1-u*u)*(.011*Math.sin(u*15+v*3+side)+.007*Math.sin(u*27-v*5+side*2));
    z+=.004*puff*Math.sin(u*5+v*7+side*1.7)*(1-u*u);
    z=Math.max(z,0)+.003;
    if(side<0){var fin=sm(-.03,0,-u)*(1-sm(.15,.165,-u));z+=fin*.014*(1-sm(SEAL,SEAL+.02,av))}
    return[u*W*(1-.055*puff),v,side*z];
  }
  var data=[],idx=[],n=0;
  [1,-1].forEach(function(side){
    for(var j=0;j<=NY;j++)for(var i=0;i<=NX;i++){
      var u=i/NX*2-1,v=j/NY*2-1,e=.004,a=pt(u,v,side);
      var x0=pt(Math.max(-1,u-e),v,side),x1=pt(Math.min(1,u+e),v,side),y0=pt(u,Math.max(-1,v-e),side),y1=pt(u,Math.min(1,v+e),side);
      var ax=x1[0]-x0[0],ay=x1[1]-x0[1],az=x1[2]-x0[2],bx=y1[0]-y0[0],by=y1[1]-y0[1],bz=y1[2]-y0[2];
      var nx=(ay*bz-az*by)*side,ny=(az*bx-ax*bz)*side,nz=(ax*by-ay*bx)*side,l=Math.hypot(nx,ny,nz)||1;
      data.push(a[0],a[1],a[2],nx/l,ny/l,nz/l,u,v,side);
    }
    for(j=0;j<NY;j++)for(i=0;i<NX;i++){var q=n+j*(NX+1)+i;idx.push(q,q+1,q+NX+1,q+1,q+NX+2,q+NX+1)}
    n+=(NX+1)*(NY+1);
  });
  var vs='#version 300 es\nin vec3 p,n;in vec3 t;uniform vec2 res,c;uniform vec4 r;uniform float k;out vec3 N,T,P;'+
  'vec3 rot(vec3 a){a=vec3(a.x*r.x+a.z*r.y,a.y,a.z*r.x-a.x*r.y);return vec3(a.x,a.y*r.z-a.z*r.w,a.y*r.w+a.z*r.z);}'+
  'void main(){vec3 q=rot(p);N=rot(n);T=t;P=q;float w=1.-q.z/7.;vec2 s=(c+q.xy*k/w)/res*2.-1.;gl_Position=vec4(s*w,-q.z*.3*w,w);}';
  var fs='#version 300 es\nprecision highp float;in vec3 N,T,P;uniform sampler2D a,b;uniform vec4 r;out vec4 o;'+
  'vec3 rot(vec3 a){a=vec3(a.x*r.x+a.z*r.y,a.y,a.z*r.x-a.x*r.y);return vec3(a.x,a.y*r.z-a.z*r.w,a.y*r.w+a.z*r.z);}'+
  'void main(){float u=T.x,v=T.y,s=T.z,av=abs(v);'+
  'if(av>1.-.014*abs(fract(u*24.)*2.-1.))discard;'+/* orilla dentada */
  'vec2 uv=vec2(.5+.5*u*s,.5-.5*v);vec3 col=s>0.?texture(a,uv).rgb:texture(b,uv).rgb;'+
  'float seal=smoothstep(.872,.882,av),fin=s<0.?smoothstep(.0,.01,-u)*(1.-smoothstep(.15,.16,-u))*(1.-seal):0.;'+
  'vec3 n=normalize(N);'+
  'n=normalize(n+seal*rot(vec3(0.,cos((av-.875)*330.)*.5,0.))+fin*rot(vec3(cos(u*300.)*.28,0.,0.)));'+/* estrías de los sellos */
  'if(s<0.){float d=-u-.16;col*=1.-.5*smoothstep(.045,0.,d)*step(0.,d)*(1.-seal);col*=1.-.35*smoothstep(.012,0.,abs(u))*(1.-seal);}'+
  'vec3 V=normalize(vec3(-P.xy*.14,1.)),K=normalize(vec3(-.45,.6,.75)),F=normalize(vec3(.8,.1,.5));'+
  'float dif=.42+.62*max(dot(n,K),0.)+.2*max(dot(n,F),0.);'+
  'vec3 R=reflect(-V,n);float sp=pow(max(dot(R,K),0.),26.)*.38+pow(max(dot(R,F),0.),14.)*.12;'+
  'float strip=smoothstep(.14,0.,abs(R.x+.42))*smoothstep(-.5,.5,R.y+.3)*.13;'+/* reflejo de luz de estudio */
  'float rim=pow(1.-max(dot(n,V),0.),3.)*.22;'+
  'col=col*dif+sp+strip+rim*vec3(.75,.6,1.);o=vec4(min(col,1.),1.);}';
  function sh(t,s){var x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);g.attachShader(pr,x)}
  var pr=g.createProgram();sh(g.VERTEX_SHADER,vs);sh(g.FRAGMENT_SHADER,fs);g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),g.STATIC_DRAW);
  ['p','n','t'].forEach(function(k,i){var l=g.getAttribLocation(pr,k);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,36,i*12)});
  g.enable(g.DEPTH_TEST);
  function U(k){return g.getUniformLocation(pr,k)}
  var uR=U('res'),uC=U('c'),uRot=U('r'),uK=U('k'),left=2,ok=false,an=g.getExtension('EXT_texture_filter_anisotropic');
  g.uniform1i(U('a'),0);g.uniform1i(U('b'),1);
  ['img/bolsa-t-arte-frente.webp','img/bolsa-t-arte-reverso.webp'].forEach(function(src,i){
    var im=new Image();im.onload=function(){
      try{
        g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
        g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
        if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
      }catch(e){return}/* p. ej. al abrir el archivo con doble clic (file://): queda la versión plana */
      if(!--left){ok=true;ready()}
    };im.src=src;
  });
  cv.addEventListener('webglcontextlost',function(){ok=false;stage.classList.remove('gl')});
  return function(v){
    if(!ok)return;
    var q=Math.min(window.devicePixelRatio||1,2),w=Math.round(stick.clientWidth*q),h=Math.round(stick.clientHeight*q),R=Math.PI/180;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform2f(uR,w,h);g.uniform2f(uC,w/2,h-(v.y+v.ty)*q);g.uniform1f(uK,v.h/2*v.s*q);
    g.uniform4f(uRot,Math.cos(v.ry*R),Math.sin(v.ry*R),Math.cos(v.rx*R),Math.sin(v.rx*R));
    g.drawElements(g.TRIANGLES,idx.length,g.UNSIGNED_SHORT,0);
  };
}
})();
