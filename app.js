import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const ST=window.SCENE.style||'',XP=!!window.SCENE.layers,LIFT=XP||!!ST||!!window.SCENE.lift,FILM=LIFT&&!XP&&(!ST||ST==='build'),INNER=LIFT||!!window.SCENE.inner;                            // Test 2: the inner tent and frame without the cover

const O=new Set(window.FAST||[]),on=k=>O.has(k);                 // speed techniques, chosen in index.html
const $=i=>document.getElementById(i), lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Q=new URLSearchParams(location.search);              // ?shot etc. are only for local testing
const S=window.SCENE,MDW=S.theme==='meadow',D=S.dir+'/';     // which tent, chosen in index.html from the address
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone=Math.min(screen.width,screen.height)<700;

/* ---------- loading ---------- */
const SZ={"m/gN.webp":108550,"m/sheet.json":714018,"m/scene.json":2484886,"m/xscene.json":2035515,"m/xsheet.json":100712,"m/warm.webp":23688,"m/xrest.json":18792,"m/gMi.webp":18816,"m/env.webp":27404,"m/gM.webp":20574,"m/xinner.json":1124750,"m/xlift.json":1355569,"m/floor.webp":650,"m/floor4.webp":494,"m/glow.webp":7372,"m/view.webp":661732,"m/lift.json":1796706,"m/views.webp":302630,"m/inner.json":2381294,"m/rest.json":22740,"c/gN.webp":111704,"c/sheet.json":718362,"c/scene.json":1919942,"c/xscene.json":1542645,"c/xsheet.json":105856,"c/warm.webp":13500,"c/xrest.json":14292,"c/gMi.webp":12220,"c/env.webp":21296,"c/gM.webp":13142,"c/xinner.json":562923,"c/xlift.json":1066378,"c/floor.webp":534,"c/floor4.webp":440,"c/glow.webp":6906,"c/view.webp":610002,"c/lift.json":1423014,"c/views.webp":258262,"c/inner.json":2301822,"c/rest.json":17144,"l/crumple.webp":16258,"l/turf_d.webp":166626,"l/gN.webp":431594,"l/soil_n.webp":155014,"l/sheet.json":717342,"l/scene.json":2330638,"l/snow_n.webp":35446,"l/rD_d.webp":72578,"l/xscene.json":2053327,"l/slab_d.webp":194984,"l/xsheet.json":101476,"l/view4s.webp":228134,"l/rC_d.webp":76404,"l/speck.webp":407046,"l/rB_n.webp":183122,"l/warm.webp":11652,"l/rD_n.webp":70874,"l/slab_n.webp":59174,"l/xrest.json":18004,"l/rA_n.webp":204214,"l/gMi.webp":136136,"l/view4.webp":563914,"l/env.webp":8516,"l/gM.webp":132850,"l/xinner.json":1026922,"l/rA_d.webp":140676,"l/xlift.json":1342493,"l/rB_d.webp":236978,"l/floor.webp":686,"l/floor4.webp":496,"l/glow.webp":11212,"l/rC_n.webp":82338,"l/soil_d.webp":136544,"l/lift.json":1785502,"l/inner.json":2392382,"l/rest.json":21728};let TOTAL=0;const T0=0;let done=0;const TOTAL_=S.bytes+(INNER?({l:2528518,m:2400110,c:2314042})[S.dir]:0)+(XP?({l:872416,m:757826,c:749088})[S.dir]:0)+(LIFT&&!XP?({l:1919038,m:1817930,c:1436690})[S.dir]:0);const tick=n=>{done+=n;$('bar').style.setProperty('--p',Math.min(100,done/TOTAL*100)+'%')};
async function bytes(u){
  TOTAL+=SZ[u]||0;const r=await(window.PRE?.[u]||fetch(u));if(!r.ok)throw Error(u+' '+r.status);
  if(!r.body){const b=await r.arrayBuffer();tick(b.byteLength);return b}
  const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done:d,value:v}=await rd.read();if(d)break;c.push(v);n+=v.length;tick(v.length)}
  const o=new Uint8Array(n);let k=0;for(const v of c){o.set(v,k);k+=v.length}return o.buffer;
}
async function bitmap(f){return createImageBitmap(new Blob([await bytes(f)]),{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
async function tex(f,{srgb=false,rep=true,mip=true}={}){
  const t=new T.Texture(await bitmap(f));t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.generateMipmaps=mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=mip?(phone?4:8):1;t.needsUpdate=true;return t;
}

/* ---------- shared state ---------- */
const U={night:{value:0},envT:{value:new T.Vector3(1,1,1)},lampC:{value:new T.Vector3()},lampW:{value:new T.Vector3(1,0,0)},sharpP:{value:0},focusD:{value:6},time:{value:0},wind:{value:.35},storm:{value:0},gust:{value:0},snow:{value:1},cov:{value:0},up:{value:0},gone:{value:1},front:{value:9},white:{value:0},push:{value:0},camM:{value:new T.Matrix4()},nz:{value:null},cut:{value:9},bp:{value:9},bld:{value:9},pol:{value:9},shd:{value:1}};
const NZ=on('noise');
const YAW=S.yaw*Math.PI/180;                                   // turns the real panorama so the massif sits behind the opening view
const sunAz=S.sun[0]*Math.PI/180, sunEl=S.sun[1]*Math.PI/180;
const v3=a=>`vec3(${a.map(x=>x.toFixed(4))})`;
const SUN=new T.Vector3(Math.sin(sunAz)*Math.cos(sunEl),Math.sin(sunEl),-Math.cos(sunAz)*Math.cos(sunEl));

/* patch a standard material */
const G1=S.innerGlow||[1.7,1.62,1.5];if(INNER&&!LIFT)S.glow=G1;
/* the white comes in from the far sky, over the hills, and closes on the tent with a torn, misty edge */
const WH=LIFT?`uniform float front,white,cov,up;float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}${NZ?'uniform sampler2D nz;':''}float wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);${NZ?'return textureLod(nz,(i+f+.5)/256.,0.).g;':''}return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
  float wn(vec2 p){return (.5*wv(p)+.27*wv(p*2.3+7.)+.15*wv(p*5.1+3.)+.08*wv(p*11.+1.)-.5)*.30;}float wr(vec2 p){float r=length(p);return .7*r/(r+3.)+wn(p*.75)*(.25+.75*smoothstep(1.,5.,r));}
  float wm(vec3 p){return front>1.6?0.:smoothstep(-.035,.045,wr(p.xz)-front);}`:'';
let PUSH=false,PART=0;                                  // 1 cover side, 2 inner tent
let pk=0;
function patch(m,{vp='',v='',fp='',color='',rough='',normal='',ao='',emis='',extra={},solid=false,lit='',shift=0,last='',floor=false,draws=false,build=ST==='build'?'if(wq.y+.05*sin(wq.x*2.)+.03*sin(wq.z*5.)>bld)discard;':''}){
  const key='p'+(++pk),pushed=PUSH,part_=ST?PART:0;m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,extra);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vp).replace('#include <begin_vertex>','#include <begin_vertex>\n'+v).replace('#include <shadowmap_vertex>',(shift?'worldPosition.xyz+='+v3([SUN.x*shift,SUN.y*shift,SUN.z*shift])+';\n':'')+'#include <shadowmap_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+WH+'uniform mat4 camM;uniform float time,wind,storm,night,sharpP,focusD,cut,bp,bld,pol,shd;uniform vec3 envT,lampC,lampW;const vec3 TR='+v3(S.TR)+';\n'+fp)
      .replace('#include <color_fragment>',(solid?'':'if(vViewPosition.z>focusD+3.9)discard;\n')+(part_?'vec3 wq=(camM*vec4(-vViewPosition,1.)).xyz;'+(part_===1?'if(wq.x>cut)discard;'+(ST==='drawing'&&!draws?'if(wq.x>bp)discard;':''):'if(wq.x>bp)discard;'+build):'')+'\n#include <color_fragment>\n'+color)
      .replace('#include <dithering_fragment>',solid?'gl_FragColor.a=1.;'+last:'{float f=smoothstep(focusD+1.7,focusD+3.9,vViewPosition.z);'+(LIFT?'vec3 wp=(camM*vec4(-vViewPosition,1.)).xyz;f=max(f,wm(wp));'+(floor?'':'if(f>.985)discard;'):'')+'gl_FragColor=vec4(gl_FragColor.rgb*(1.-f),1.-f);'+(LIFT&&floor?'{float a=max(0.,.955-texture2D(flr,wp.xz/6.+.5).r)/.955;gl_FragColor.a=max(gl_FragColor.a,shd*white*min(.80,a*.95+a*a*.3)*f);}':'')+'}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n'+lit)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+emis)
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=envT;reflectedLight.indirectSpecular*=envT;\n'+ao);
    if(pushed)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float push;').replace('#include <project_vertex>','#include <project_vertex>\n{float zz=mvPosition.z-push;gl_Position.z=(projectionMatrix[2][2]*zz+projectionMatrix[3][2])/(-zz)*gl_Position.w;}');
  };return m;
}
const GLOW=`uniform sampler2D glowT;vec3 glowAt(vec2 u){vec3 g=texture2D(glowT,u).rgb;return lampC*${LIFT?`mix(${v3(S.glow)},${v3(G1)},cov)`:v3(S.glow)}*dot(g*g*.25,lampW);}`;
const GM=LIFT?'gmx(':'texture2D(gM,',GMD=LIFT?'uniform sampler2D gM0;vec4 gmx(vec2 u){vec4 a=mix(texture2D(gM0,u),texture2D(gM,u),cov);'+(XP?'a.r=mix(a.r,max(a.r,.62),smoothstep(.02,.45,up));':'')+'return a;}vec4 gmx(vec2 u,float b){vec4 a=mix(texture2D(gM0,u,b),texture2D(gM,u,b),cov);'+(XP?'a.r=mix(a.r,max(a.r,.62),smoothstep(.02,.45,up));':'')+'return a;}uniform sampler2D flr;':'';
const IW=on('grass')?'float iw(float x){float b=abs(x),a=min(b*.2,pow(b*.025,.2)*.94);for(int i=0;i<2;i++){float a2=a*a;a-=(5.*a+40.*a2*a2*a-b)/(5.+200.*a2*a2);}return a*.5*sign(x)+.5;}':'float iw(float x){float a=x*.12;for(int i=0;i<7;i++){float a2=a*a;a-=(5.*a+40.*a2*a2*a-x)/(5.+200.*a2*a2);}return a*.5+.5;}';
const NOISE=`${NZ&&!LIFT?'uniform sampler2D nz;':''}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);${NZ?'return textureLod(nz,(i+f+.5)/256.,0.).r;':''}return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.27*vn(p*2.1+7.)+.15*vn(p*4.3+3.)+.08*vn(p*8.7);}
`;

const RG=({c:'.50',m:'.68'})[S.dir]||'1.';
async function main(){
  const X={},key=n=>n.split('/').pop().split('.')[0];
  const names=['l/crumple.webp','l/slab_n.webp',...(MDW&&on('lean')?[]:['l/speck.webp','l/rA_n.webp','l/rB_n.webp','l/rC_n.webp','l/rD_n.webp']),...(MDW?[]:['l/soil_n.webp','l/snow_n.webp'])];
  const cols=['l/slab_d.webp','l/rA_d.webp','l/rB_d.webp','l/rC_d.webp','l/rD_d.webp',MDW?'l/turf_d.webp':'l/soil_d.webp'];
  const unpack=async b=>{const c=JSON.parse(new TextDecoder().decode(b)).map(atob),o=new Uint8Array(c.reduce((n,x)=>n+x.length,0));let k=0;for(const x of c)for(let i=0;i<x.length;i++)o[k++]=x.charCodeAt(i);return new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
  const xm=on('models')?'x':'';const [bin,bin2,mod,bin3,bin4]=await Promise.all([bytes(D+xm+'scene.json').then(unpack),INNER?bytes(D+xm+'inner.json').then(unpack):null,INNER?import('./inner.js'):null,LIFT?bytes(D+xm+(FILM?'lift.json':'rest.json')).then(unpack):null,XP?bytes(D+xm+'sheet.json').then(unpack):null,
    LIFT?(async()=>{X.flr=await tex(D+(XP?'floor4.webp':'floor.webp'),{rep:false,mip:false});X.gM0=await tex(D+'gM.webp',{rep:false})})():null,
    ...names.map(async n=>X[key(n)]=await tex(n)),...cols.map(async n=>X[key(n)]=await tex(n,{srgb:true})),
    ...['gN','gM','glow'].map(async n=>X[n]=await tex(D+(INNER&&n==='gM'?'gMi':n)+'.webp',{rep:false})),
    (async()=>{X.view=await tex(D+(on('images')?S.view.replace('.webp','s.webp'):S.view),{mip:false});X.view.wrapT=T.ClampToEdgeWrapping})(),(async()=>{X.warm=await tex(D+'warm.webp',{mip:false})})(),
    (async()=>X.env=await bitmap(D+'env.webp'))(),
    document.fonts?.load('600 60px "Hanken Grotesk"').catch(()=>{})]);
  const jl=new Uint32Array(bin,0,1)[0],info=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,jl))),b0=4+jl;
  const TY={float32:Float32Array,int8:Int8Array,uint8:Uint8Array,int16:Int16Array,uint32:Uint32Array};
  TY.uint16=Uint16Array;
  /* scale > 0 : stored as small integers; delta : stored as differences */
  const B=n=>{if(info.v===2)return dec2(bin,b0,info.b[n],info,n);const[o,c,t,sc,dl]=info.b[n],a=new TY[t](bin,b0+o,c);if(!sc&&!dl)return a;if(dl){const q=new Uint32Array(c);let p=0;for(let i=0;i<c;i++){p=(p+a[i])&0xffff;q[i]=p}return q}const q=new Float32Array(c);for(let i=0;i<c;i++)q[i]=a[i]*sc;return q};

  /* second format: numbers stored column by column as small differences, which squeezes much further */
  function dec2(b,z,[o,c,t,sc,cd,k],inf,n){const A=new Uint8Array(b,z+o),W=t==='int16',v=cd===0?new TY[t](b,z+o,c):cd===2||cd===1?new Uint16Array(c):new TY[t](c);
    if(cd===1){const q=new Uint16Array(b,z+o,c);let p=0;for(let i=0;i<c;i++)v[i]=p=(p+q[i])&0xffff}
    if(cd===2){const m=c/3;let h=0;for(let i=0;i<m;i++)for(let j=0;j<3;j++){const u=A[j*m+i]|A[c+j*m+i]<<8,x=h-u;v[i*3+j]=x;if(u===0)h++}}
    if(cd===5){const m=c/k;let p=0;for(let j=0;j<k;j++){let q=0;for(let i=0;i<m;i++){const u=A[p+i]|A[p+m+i]<<8;q+=(u>>>1)^-(u&1);v[i*k+j]=q}p+=2*m}}
    if(cd===3&&n!=='tModes'){const m=c/k;for(let j=0;j<k;j++){let q=0;for(let i=0;i<m;i++){q+=A[j*m+i];v[i*k+j]=q}}}
    if(n==='tModes'){const K=inf.modes,m=c/K/3,r=new Float32Array(c);let p=0,q=0;for(let a=0;a<K;a++)for(let j=0;j<3;j++)for(let i=0;i<m;i++){q=cd===3?(q+A[p])&255:cd===4?A[p]:0;r[(a*m+i)*3+j]=(cd===0?v[(a*m+i)*3+j]:q<<24>>24)*inf.mq[a];p++}return r}
    if(sc){const r=new Float32Array(c);for(let i=0;i<c;i++)r[i]=v[i]*sc;return r}return v}
  const open_=b=>{const l=new Uint32Array(b,0,1)[0],inf=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),z=4+l;if(inf.v===2)return{info:inf,B:n=>dec2(b,z,inf.b[n],inf,n)};return{info:inf,B:n=>{const[o,c,t,sc,dl]=inf.b[n],a=new TY[t](b,z+o,c);if(!sc&&!dl)return a;if(dl){const q=new Uint32Array(c);let p=0;for(let i=0;i<c;i++){p=(p+a[i])&0xffff;q[i]=p}return q}const q=new Float32Array(c);for(let i=0;i<c;i++)q[i]=a[i]*sc;return q}}};
  const D2=INNER?open_(bin2):null,D3=LIFT?open_(bin3):null,D4=XP?open_(bin4):null;
  /* where the layers come to rest, in metres above the ground */
  const YS=.17,YI=.64,YC=1.86;

  /* ---------- renderer ---------- */
  const R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
  R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;R.info.autoReset=false;
  /* the two random patterns, worked out once by the graphics chip and kept as one small picture */
  if(NZ){const rt=new T.WebGLRenderTarget(256,256,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false}),q=new T.Scene();q.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 i=floor(gl_FragCoord.xy);i-=256.*step(128.,i);gl_FragColor=vec4(h21(i),wh(i),0.,1.);}'})));R.setRenderTarget(rt);R.render(q,new T.Camera());R.setRenderTarget(null);U.nz.value=rt.texture}
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,160);
  scene.fog=new T.FogExp2(0x9aa3ad,.002);

  let envAvg=[1,1,1];
  /* image-based light, taken from the same sky and mountains you see */
  {const c=document.createElement('canvas');c.width=X.env.width;c.height=X.env.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(X.env,0,0);
   const w=c.width,h=c.height,s=g.getImageData(0,0,w,h).data,d=new Float32Array(w*h*4),off=Math.round((.25-YAW/(2*Math.PI))*w);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=((h-1-y)*w+(x+off+w)%w)*4,o=(y*w+x)*4;for(let k=0;k<3;k++){const e=Math.pow(s[a+k]/255,2.2);d[o+k]=e/(1-Math.min(e,.97))}d[o+3]=1}
   const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;
   const pm=new T.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(t).texture;{let a=[0,0,0],W=0;for(let y=0;y<h;y++){const q=Math.cos((y+.5)/h*Math.PI-Math.PI/2);for(let x=0;x<w;x+=3){const o=(y*w+x)*4;for(let k=0;k<3;k++)a[k]+=Math.min(d[o+k],4)*q;W+=q}}envAvg=a.map(v=>v/W)}t.dispose();}
  const sun=new T.DirectionalLight(new T.Color(...S.sunC),2.1);sun.position.copy(SUN).multiplyScalar(14);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:4.5,bottom:-3.5,near:1,far:30});sun.shadow.mapSize.set(phone?1536:2048,phone?1536:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=INNER?.012:MDW?.055:.02;sun.shadow.radius=5;scene.add(sun);

  const skyU={iv:{value:new T.Matrix4()},ip:{value:new T.Matrix4()},fogc:{value:new T.Color()}};

  const stat=[];let ground=null,bare_=false;                        // everything around the tent
  /* ---------- ground ---------- */
  {const n=info.gn,H=B('gH'),g=new T.BufferGeometry(),P=new Float32Array(n*n*3),uv=new Float32Array(n*n*2),I=new Uint32Array((n-1)*(n-1)*6);
   const gs=info.gs||1,f=s=>5*s+40*s**5;let k=0;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=j*n+i,a=.5+(i/(n-1)-.5)*gs,b=.5+(j/(n-1)-.5)*gs;P[o*3]=f(a*2-1);P[o*3+1]=H[o];P[o*3+2]=f(b*2-1);uv[o*2]=a;uv[o*2+1]=b;
     if(i<n-1&&j<n-1){I[k++]=o;I[k++]=o+n;I[k++]=o+1;I[k++]=o+1;I[k++]=o+n;I[k++]=o+n+1}}
   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(info.b.gI?B('gI'):I,1));g.computeVertexNormals();
   const m=!MDW?patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),{floor:true,
    vp:'varying vec2 vU;varying vec3 vW;',v:'vU=uv;vW=position;',
    fp:`varying vec2 vU;varying vec3 vW;uniform sampler2D gN,gM,slabD,slabN,soilD,soilN,snowN;${GMD}float gAO,gS,gWet;vec3 gNw;${NOISE}${GLOW}`,
    color:`{float dB=smoothstep(focusD+.9,focusD+3.7,vViewPosition.z)*4.6;vec4 gn=texture2D(gN,vU,dB);vec4 gm=${GM}vU,dB);vec2 p=vW.xz;
      vec2 rp=mat2(.8,.6,-.6,.8)*p;
      vec3 sa=texture2D(slabD,p*.42,dB).rgb,sb=texture2D(slabD,rp*1.35+.3,dB).rgb;float far=smoothstep(3.,14.,length(p));
      vec3 slab=sa*(.45+sb*5.2);slab=mix(vec3(dot(slab,vec3(.3,.6,.1))),slab,.38)*vec3(.98,1.,1.03);slab*=.95+.6*fb(p*.9);
      vec3 so=texture2D(soilD,p*.62,dB).rgb,so2=texture2D(soilD,rp*.23,dB).rgb;vec3 soil=mix(so,so2,.35)*(.75+.6*fb(p*1.7+4.));soil=mix(vec3(dot(soil,vec3(.3,.6,.1))),soil,.45)*.85;
      soil=mix(soil,vec3(.15,.105,.055)*(.5+so.g*4.),.30*smoothstep(.45,.7,fb(p*1.3+20.)));
      float rk=smoothstep(.3,.7,gm.b+(sb.g*4.-.42)*.25);vec3 alb=mix(soil,slab,rk);
      vec3 sn1=texture2D(snowN,p*.55,dB).xyz*2.-1.,sn2=texture2D(snowN,rp*1.9,dB).xyz*2.-1.;
      float ragged=(texture2D(slabD,rp*2.2,dB).g*5.-.55)*.42+(vn(p*38.)-.5)*.32;
      float cd=length(vW-cameraPosition),near=1.-smoothstep(2.5,7.5,cd),mid=1.-smoothstep(7.,16.,cd);
      float md=texture2D(slabD,rp*2.3+.17,dB).g*8.8,ms=texture2D(soilD,p*1.9,dB).g*7.;alb*=mix(1.,mix(.35+.65*ms,.18+.82*md,rk),mid*.9);
      float fd=texture2D(slabD,p*5.1,dB).g*8.5,fs=texture2D(soilD,rp*3.7,dB).g*7.;alb*=mix(1.,mix(.35+.65*fs,.45+.55*fd,rk),near);
      vec2 nd=mix((texture2D(soilN,rp*3.7,dB).xy*2.-1.)*.9,(texture2D(slabN,p*5.1,dB).xy*2.-1.)*.9,rk)*near+mix((texture2D(soilN,p*1.9,dB).xy*2.-1.)*.7,(texture2D(slabN,rp*2.3+.17,dB).xy*2.-1.)*1.0,rk)*mid;
      gS=smoothstep(.40-.05*dB,.62+.05*dB,gn.b+ragged*(1.-gn.b)*1.4+.05);
      float dust=smoothstep(.62,.82,fb(p*2.3+11.)*.75+gn.b*.35+(vn(p*60.)-.5)*.2)*.55;gS=max(gS,dust*(1.-gS));
      vec3 snowC=vec3(.80,.83,.87)*(.93+.1*fb(p*5.));
      vec2 sl=(texture2D(slabN,p*.42,dB).xy*2.-1.)*.9+(texture2D(slabN,rp*1.35+.3,dB).xy*2.-1.)*.7,sg=(texture2D(soilN,p*.62,dB).xy*2.-1.)*1.1;
      vec2 dn=mix(mix(sg,sl,rk)+nd,sn1.xy*.55+sn2.xy*.4,gS);
      vec2 bn=(gn.rg*2.-1.)*mix(1.25,1.,gS);float by=sqrt(max(.05,1.-dot(bn,bn)));
      gNw=normalize(vec3(bn.x+dn.x*.75,by,bn.y-dn.y*.75));
      gAO=pow(gm.r,mix(1.45,.85,gS));gWet=fb(p*1.1+30.);
      diffuseColor.rgb=mix(alb,snowC,gS);}`,
    rough:`roughnessFactor=mix(mix(.92,.62,smoothstep(.5,.75,gWet)*.7),.72,gS);`,
    normal:`normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);`,emis:`totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vU);`,
    ao:`{vec3 a=mix(vec3(gAO),pow(vec3(gAO),vec3(1.15,1.,.86)),gS);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=gAO*gAO*mix(.55,.8,gS);reflectedLight.directDiffuse*=smoothstep(0.,.55,gAO);}`,
    extra:{glowT:{value:X.glow},gN:{value:X.gN},gM:{value:X.gM},gM0:{value:X.gM0},flr:{value:X.flr},slabD:{value:X.slab_d},slabN:{value:X.slab_n},soilD:{value:X.soil_d},soilN:{value:X.soil_n},snowN:{value:X.snow_n}}}):patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),{floor:true,vp:'varying vec2 vU;varying vec3 vW;',v:'vU=uv;vW=position;',
    fp:`varying vec2 vU;varying vec3 vW;uniform sampler2D gN,gM,turfD;${GMD}float gAO;vec3 gNw;${NOISE}${GLOW}`,
    color:`{vec4 gn=texture2D(gN,vU);gAO=${GM}vU).r;vec2 p=vW.xz,rp=mat2(.8,.6,-.6,.8)*p;vec3 a=texture2D(turfD,p*.8).rgb,b=texture2D(turfD,rp*.31).rgb;vec3 c=mix(a,b,.4);float l=dot(c,vec3(.3,.6,.1));
      diffuseColor.rgb=mix(vec3(l),c,1.1)*vec3(.62,.64,.40)*(.5+.6*fb(p*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,${v3(S.blade)}*.26,.88);diffuseColor.rgb*=vec3(.26,.40,.22)${INNER?'*1.45':''}${LIFT?'*(1.+2.2*white)':''};vec2 bn=gn.rg*2.-1.;gNw=normalize(vec3(bn.x,sqrt(max(.05,1.-dot(bn,bn))),bn.y));}`,
    normal:`normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);`,emis:`totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vU);`,ao:`reflectedLight.indirectDiffuse*=gAO*.7;reflectedLight.indirectSpecular*=gAO*.2;reflectedLight.directDiffuse*=.16;reflectedLight.directSpecular*=0.;`,
    extra:{glowT:{value:X.glow},gN:{value:X.gN},gM:{value:X.gM},gM0:{value:X.gM0},flr:{value:X.flr},turfD:{value:X.turf_d}}});
   const me=new T.Mesh(g,m);me.receiveShadow=true;me.layers.enable(1);scene.add(me);ground=me;stat.push(me);
   if(LIFT)me.userData={full:m,lite:new T.ShaderMaterial({uniforms:{flr:{value:X.flr},white:U.white,shd:U.shd},vertexShader:'varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 w;uniform sampler2D flr;uniform float white,shd;void main(){float a=max(0.,.955-texture2D(flr,w/6.+.5).r)/.955;gl_FragColor=vec4(0.,0.,0.,shd*white*min(.80,a*.95+a*a*.3));}'})}}

  /* ---------- photoscanned rocks ---------- */
  for(const r of ['rA','rB','rC','rD']){if(!info.b[r+'P'])continue;
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(B(r+'P'),3));g.setAttribute('normal',new T.BufferAttribute(B(r+'N'),4,true));g.setAttribute('uv',new T.BufferAttribute(B(r+'U'),2));g.setAttribute('aA',new T.BufferAttribute(B(r+'A'),1,true));g.setAttribute('aG',new T.BufferAttribute(B(r+'G'),4,true));g.setIndex(new T.BufferAttribute(B(r+'I'),1));
   const m=patch(new T.MeshStandardMaterial({map:X[r+'_d'],normalMap:MDW?null:X[r+'_n'],normalScale:new T.Vector2(1.15,-1.15),roughness:.86}),{shift:MDW?.4:0,
    vp:'attribute float aA;attribute vec4 aG;varying vec3 vG;varying float vA;varying vec3 vW,vNw;',v:'vA=aA;vG=aG.rgb*aG.rgb*.25;vW=position;vNw=normal;',
    fp:`varying vec3 vG;varying float vA;varying vec3 vW,vNw;uniform sampler2D slabD,slabN;float rS,rNear;${NOISE}`,
    color:`{vec3 w=abs(vNw);w/=w.x+w.y+w.z;vec3 dt=texture2D(slabD,vW.zy*1.6).rgb*w.x+texture2D(slabD,vW.xz*1.6).rgb*w.y+texture2D(slabD,vW.xy*1.6).rgb*w.z;
      float dl=dt.g*9.;diffuseColor.rgb*=.42+.62*dl;diffuseColor.rgb=mix(diffuseColor.rgb,dt*1.3,.25);
      float cd=length(vW-cameraPosition),rMid=1.-smoothstep(8.,18.,cd);rNear=1.-smoothstep(3.,9.,cd);
      if(rMid>.01){float md=texture2D(slabD,vW.zy*2.7+.3).g*w.x+texture2D(slabD,vW.xz*2.7+.3).g*w.y+texture2D(slabD,vW.xy*2.7+.3).g*w.z;diffuseColor.rgb*=mix(1.,.16+7.4*md,rMid*.85);}if(rNear>.01){float fd=texture2D(slabD,vW.zy*6.3).g*w.x+texture2D(slabD,vW.xz*6.3).g*w.y+texture2D(slabD,vW.xy*6.3).g*w.z;diffuseColor.rgb*=mix(1.,.38+5.6*fd,rNear*.85);}
      float up=normalize(vNw).y;float n=fb(vW.xz*3.1+vW.y*2.),n2=vn(vW.xz*46.+vW.y*30.);
      rS=smoothstep(.98,1.16,up*.72+n*.62+(n2-.5)*.22-(dl-1.)*.10-(1.-vA)*.2);rS=max(rS,.75*smoothstep(.72,.86,n2)*smoothstep(.55,.9,up)*smoothstep(.45,.7,n));${MDW?`rS=0.;diffuseColor.rgb*=vec3(1.75,1.68,1.55);float li=smoothstep(.56,.70,fb(vW.xz*9.+vW.y*7.)+(n2-.5)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.35,.30)*(.6+.5*dl),li*.5);float ms=smoothstep(.62,.8,fb(vW.xz*4.+9.)+.25*(1.-vA)+(n2-.5)*.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.062,.014)*(.5+dl),ms*.7);`:''}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.87),rS);}`,
    rough:`roughnessFactor=mix(.80,.74,rS);`,
    normal:`{vec2 q=(texture2D(slabN,vW.xz*1.6).xy*2.-1.);normal=normalize(normal+(viewMatrix*vec4(q.x,0.,-q.y,0.)).xyz*.35*(1.-rS));{vec2 f=(texture2D(slabN,vW.xz*6.3).xy*2.-1.)*abs(vNw.y)+(texture2D(slabN,vW.xy*6.3).xy*2.-1.)*(1.-abs(vNw.y));normal=normalize(normal+(viewMatrix*vec4(f.x,f.y*.5,-f.y,0.)).xyz*.55*rNear*(1.-rS));f=(texture2D(slabN,vW.xz*2.7+.3).xy*2.-1.)*abs(vNw.y)+(texture2D(slabN,vW.xy*2.7+.3).xy*2.-1.)*(1.-abs(vNw.y));normal=normalize(normal+(viewMatrix*vec4(f.x,f.y*.5,-f.y,0.)).xyz*.60*(1.-smoothstep(8.,18.,length(vW-cameraPosition)))*(1.-rS));}normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vNw),0.)).xyz),rS*.7));}`,
    emis:`totalEmissiveRadiance+=diffuseColor.rgb*lampC*${LIFT?`mix(${v3(S.glow)},${v3(G1)},cov)`:v3(S.glow)}*dot(max(vG,0.),lampW);`,ao:`${MDW?"reflectedLight.directDiffuse*=smoothstep(.03,.34,dot(normalize(vNw),"+v3([SUN.x,SUN.y,SUN.z])+"));/*sunR*/":""}reflectedLight.indirectDiffuse*=pow(clamp(vA,0.,1.),1.35);reflectedLight.indirectSpecular*=vA*vA*.6;`,
    extra:{slabD:{value:X.slab_d},slabN:{value:X.slab_n}}});
   const me=new T.Mesh(g,m);me.castShadow=!MDW;me.receiveShadow=true;me.layers.enable(1);scene.add(me);stat.push(me);
   /* a slightly smaller twin throws the shadow, so the low sun can't draw the rock's own facets on it */
   if(MDW){const h=g.clone(),p=h.attributes.position=g.attributes.position.clone(),n=g.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)-n.getX(i)*.07,p.getY(i)-n.getY(i)*.07-.015,p.getZ(i)-n.getZ(i)*.07);const c=new T.Mesh(h,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));c.castShadow=true;c.layers.enable(1);scene.add(c);stat.push(c)}}

  /* ---------- meadow: the same turf and flowers as the distance, in three weights by nearness ---------- */
  let turf=null,Lf=0,sp=0;
  if(MDW){
   const CR=INNER&&(D2.info.clear||(D2.info.foot?[-D2.info.foot[0],-D2.info.foot[1],...D2.info.foot]:null));
   const mk=(k)=>patch(new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}),{
     vp:(CR?'varying float vRg;':'')+'attribute vec3 aC;varying vec3 vC;varying vec2 vGu;uniform float time,wind;'+WH+''+IW,
     v:`vC=aC;${CR?`{vec2 q=instanceMatrix[3].xz,e=max(vec2(0.),max(vec2(${CR[0].toFixed(3)},${CR[1].toFixed(3)})-q,q-vec2(${CR[2].toFixed(3)},${CR[3].toFixed(3)})));vRg=mix(${RG},1.,smoothstep(.40,.95,length(e)+.10*sin(q.x*9.+q.y*7.)));}`:''}{mat3 im=mat3(instanceMatrix);vec3 o=instanceMatrix[3].xyz+im*position;${on('grass')?'vGu=vec2(iw(instanceMatrix[3].x),iw(instanceMatrix[3].z));':'vGu=vec2(iw(o.x),iw(o.z));'}
        /* gusts travel across the meadow as waves */
        float g=sin(dot(o.xz,vec2(1.5,.85))-time*(1.4+wind*4.))*.5+sin(dot(o.xz,vec2(3.7,-1.9))-time*(2.6+wind*5.)+1.3)*.3+sin(time*(4.+wind*8.)+position.x*55.+position.z*40.)*.2;
        float fw=step(2.5,aC.z);g=mix(g,sin(dot(instanceMatrix[3].xz,vec2(1.5,.85))-time*(1.4+wind*4.))*.6,fw);float k=aC.x*aC.x*(.006+.085*wind)*(.75+.8*g);k=mix(k/(1.+k*3.2),k*.30,fw);vec3 wd=transpose(im)*vec3(.88,0.,.47)/dot(im[0],im[0]);if(fw>.5){float hh=max(o.y-instanceMatrix[3].y,0.);k=(.02+.42*wind)*(.75+.6*g);wd=transpose(im)*vec3(.88,0.,.47)/dot(im[0],im[0]);transformed+=wd*k*hh*min(1.,hh*7.);transformed.y-=k*k*hh*.5/length(im[0]);}else{transformed+=wd*k;transformed.y-=k*k*4.;}}${LIFT?'transformed*=1.-smoothstep(-.06,-.012,wr(instanceMatrix[3].xz)-front);':''}`,
     fp:`${CR?'varying float vRg;':''}varying vec3 vC;varying vec2 vGu;float tA;uniform sampler2D gM;${GMD}${GLOW}`,extra:{glowT:{value:X.glow},gM:{value:X.gM},gM0:{value:X.gM0},flr:{value:X.flr}},
     color:`{float c=floor(vC.z+.5);vec3 a=mix(vec3(.020,.030,.007),${v3(S.blade)},vC.x)*vC.y*1.08;if(c==1.)a=mix(a,vec3(.34,.25,.10)*vC.y,.75*smoothstep(0.,.5,vC.x));
        if(c==3.)a=${v3(S.lupin)}*vC.y;if(c==4.)a=vec3(.80,.52,.02)*vC.y;if(c==5.)a=vec3(.62,.16,.34)*vC.y;if(c==6.)a=vec3(.75,.74,.68)*min(vC.y,1.);diffuseColor.rgb=a${CR?'*vRg':''};tA=(.38+.72*smoothstep(0.,.8,vC.x))*${GM}vGu).r;}`,
     normal:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.55);',
     lit:`{vec3 V=normalize(vViewPosition);float back=pow(max(0.,dot(-V,directionalLights[0].direction)),3.);reflectedLight.directDiffuse=directLight.color*material.diffuseColor*RECIPROCAL_PI*(.40+.75*back)*smoothstep(.08,.85,vC.x);reflectedLight.directSpecular*=.25;}`,
     emis:'totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vGu)*5.;',ao:'reflectedLight.indirectDiffuse*=tA;reflectedLight.indirectSpecular*=tA*.25;'});
   /* a tuft for further off: under half the blades, each a little wider, so it covers the same ground */
   const thin=g=>{const P=g.attributes.position,I=g.index.array,n=P.count,id=new Int32Array(n).fill(-1),r=new Int32Array(n).map((_,i)=>i),F=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i};for(let i=0;i<I.length;i+=3){r[F(I[i])]=F(I[i+1]);r[F(I[i+1])]=F(I[i+2])}
     const part=new Map();for(let i=0;i<n;i++){const q=F(i);if(!part.has(q))part.set(q,[]);part.get(q).push(i)}let k=0;const keep=new Uint8Array(n);for(const v of part.values()){if((k++*.42)%1>=.42)continue;let cx=0,cz=0;for(const i of v){cx+=P.getX(i);cz+=P.getZ(i);keep[i]=1}cx/=v.length;cz/=v.length;let wx=P.getX(v[1])-P.getX(v[0]),wz=P.getZ(v[1])-P.getZ(v[0]);const l=Math.hypot(wx,wz)||1;wx/=l;wz/=l;for(const i of v){const d=((P.getX(i)-cx)*wx+(P.getZ(i)-cz)*wz)*.55;P.setX(i,P.getX(i)+wx*d);P.setZ(i,P.getZ(i)+wz*d)}}
     const q=[];for(let i=0;i<I.length;i+=3)if(keep[I[i]])q.push(I[i],I[i+1],I[i+2]);g.setIndex(q);return g};
   const m=mk(),geo=n=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(B(n+'P'),3));g.setAttribute('aC',new T.BufferAttribute(B(n+'A'),3));g.setIndex(new T.BufferAttribute(B(n+'I'),1));g.computeVertexNormals();return g};
   const inst=(g,n)=>{const me=new T.InstancedMesh(g,m,n);me.instanceMatrix.setUsage(T.DynamicDrawUsage);me.receiveShadow=true;me.frustumCulled=false;me.count=0;me.layers.set(1);scene.add(me);stat.push(me);return me};
   let grow=1,grown=-1,nOut=1e9;const set=(a,k,t,i,g=1)=>{const s=t[i+3]*g,c=Math.cos(t[i+4])*s,q=Math.sin(t[i+4])*s;k*=16;a[k]=c;a[k+1]=0;a[k+2]=-q;a[k+3]=0;a[k+4]=0;a[k+5]=s;a[k+6]=0;a[k+7]=0;a[k+8]=q;a[k+9]=0;a[k+10]=c;a[k+11]=0;a[k+12]=t[i];a[k+13]=t[i+1];a[k+14]=t[i+2];a[k+15]=1};
   const pt=D2?.info.b.turf?(()=>{const cl=D2.info.clear||(D2.info.foot?[-D2.info.foot[0],-D2.info.foot[1],...D2.info.foot]:null),a=((t)=>{if(!cl)return t;const q=[];for(let i=0;i<t.length;i+=5)if(Math.hypot(Math.max(cl[0]-t[i],0,t[i]-cl[2]),Math.max(cl[1]-t[i+2],0,t[i+2]-cl[3]))>.36*t[i+3])for(let k=0;k<5;k++)q.push(t[i+k]);return new Float32Array(q)})(B('turf')),b0=D2.B('turf'),b=(()=>{const q=[];for(let i=0;i<b0.length;i+=5)for(let c=0;c<3;c++){const g=b0[i+4]+c*2.1,x=b0[i]+(c?Math.cos(g)*.10:0),z=b0[i+2]+(c?Math.sin(g)*.10:0),s=b0[i+3]*(c?.86:1);if(!cl||Math.hypot(Math.max(cl[0]-x,0,x-cl[2]),Math.max(cl[1]-z,0,z-cl[3]))>.33*s)q.push(x,b0[i+1],z,s,g)}if(cl){const src=[];for(const t of[a,b0])for(let i=0;i<t.length;i+=5)src.push([t[i],t[i+1],t[i+2]]);let sd=7;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let x=cl[0]-.62;x<cl[2]+.62;x+=.105)for(let z=cl[1]-.62;z<cl[3]+.62;z+=.105){const X=x+(rr()-.5)*.09,Z=z+(rr()-.5)*.09,d=Math.hypot(Math.max(cl[0]-X,0,X-cl[2]),Math.max(cl[1]-Z,0,Z-cl[3])),g=rr()*6.283,k=rr();if(d<.075||d>.6)continue;let w=0,h=0;for(const p of src){const e=(p[0]-X)**2+(p[2]-Z)**2;if(e<.2){const v=1/(e+.002);w+=v;h+=v*p[1]}}if(w)q.push(X,h/w,Z,Math.min(.66+.42*k,(d+.012)/.30),g)}}return new Float32Array(q)})(),o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);nOut=a.length/5;return o})():B('turf'),np=pt.length/5,L=[0,1,2].map(i=>inst(geo('g'+i),np)).concat(on('grass')?[inst(thin(geo('g2')),np)]:[]),fl=info.kinds.map(k=>{const t=B(`f${k}T`);return{t,me:inst(geo('f'+k),t.length/5)}});
   const LG=on('grass'),near=LG?(phone?[1.6,4.0]:[2.4,5.4]):phone?[1.9,4.6]:[2.8,6.4],f=new T.Vector3();let last=new T.Vector3(9,9,9),lf=new T.Vector3();
   let lastC=null;turf=(cam,far,cut=null,force=false)=>{if(LIFT)grow=lerp(.12,1,sst(26,64,Lf));cam.getWorldDirection(f);if(!force&&!cut&&!lastC&&grow===grown&&last.distanceTo(cam.position)<.012&&lf.distanceTo(f)<.004)return;last.copy(cam.position);lf.copy(f);grown=grow;lastC=cut;
     const h=Math.hypot(f.x,f.z),fx=f.x/h,fz=f.z/h,tn=Math.tan(cam.fov*Math.PI/360)*cam.aspect*1.06,cx=cam.position.x,cz=cam.position.z,n=[0,0,0,0];
     const see=(x,z)=>{const dx=x-cx,dz=z-cz,a=dx*fx+dz*fz;if(a<-.45||a>far)return-1;const sd=-dx*fz+dz*fx;if(cut){const t0=Math.tan(cam.fov*Math.PI/360)*cam.aspect,m=.42;if(sd<a*t0*(cut[0]*2-1)-m||sd>a*t0*(cut[1]*2-1)+m)return-1}return Math.abs(sd)<a*tn+.75?Math.hypot(dx,dz,cam.position.y*.8):-1};
     for(let i=0;i<np;i++){const o=i*5,d=see(pt[o],pt[o+2]);if(d<.28)continue;const j=d*(.93+.14*((i*.618)%1)),l=j<near[0]?0:j<near[1]?1:LG&&j>near[1]*1.6?3:2;if(LG&&l===3&&i<nOut&&d>U.focusD.value*.95&&i%3===0)continue;set(L[l].instanceMatrix.array,n[l]++,pt,o,i<nOut?1:grow)}
     L.forEach((me,i)=>{me.count=n[i];me.instanceMatrix.clearUpdateRanges();me.instanceMatrix.addUpdateRange(0,n[i]*16);me.instanceMatrix.needsUpdate=true});
     for(const{t,me}of fl){let k=0;for(let i=0;i<t.length;i+=5)if(see(t[i],t[i+2])>1.0)set(me.instanceMatrix.array,k++,t,i);me.count=k;me.instanceMatrix.clearUpdateRanges();me.instanceMatrix.addUpdateRange(0,k*16);me.instanceMatrix.needsUpdate=true}};
  }
  /* ---------- frozen grass ---------- */
  if(!MDW){const P=[],N=[],C=[],I=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
   for(let b=0;b<24;b++){const a=r()*6.283,rad=.045*Math.sqrt(r()),L=.07+.13*r()**1.3,ln=.25+1.0*r(),w=.0011+.0012*r(),bx=Math.cos(a)*rad,bz=Math.sin(a)*rad,da=a+(r()-.5)*1.6,dx=Math.cos(da),dz=Math.sin(da),k0=P.length/3,tone=.6+.7*r();
     for(let i=0;i<=4;i++){const t=i/4,bend=ln*t*t*L*.75,y=L*(t-.28*ln*t*t),ww=w*(1-t*.85);for(const e of[-1,1]){P.push(bx+dx*bend-dz*ww*e,y,bz+dz*bend+dx*ww*e);N.push(dx*.35,.9,dz*.35);C.push(t,tone,b/34)}}
     for(let i=0;i<4;i++){const q=k0+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aC',new T.Float32BufferAttribute(C,3));g.setIndex(I);
   const m=patch(new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}),{vp:'attribute vec3 aC;varying vec3 vC;varying vec2 vGu;uniform float time,wind;'+WH+''+IW,
     v:`vC=aC;vGu=vec2(iw(instanceMatrix[3].x),iw(instanceMatrix[3].z));{vec3 o=instanceMatrix[3].xyz;float g=sin(time*(5.+wind*9.)+o.x*2.3+o.z*3.1+aC.z*9.)*.35+sin(time*2.1-o.x*1.1)*.65;float k=aC.x*aC.x*(.012+.10*wind)*(1.+.7*g);vec3 wd=inverse(mat3(instanceMatrix))*vec3(.88,0.,.47);transformed+=wd*k;transformed.y-=k*k*3.;}${LIFT?'transformed*=1.-smoothstep(-.06,-.012,wr(instanceMatrix[3].xz)-front);':''}`,
     fp:`varying vec3 vC;varying vec2 vGu;${GLOW}`,extra:{glowT:{value:X.glow}},emis:'totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vGu)*2.2;',color:`diffuseColor.rgb=mix(vec3(.10,.062,.028),mix(vec3(.40,.25,.10),vec3(.55,.42,.24),vC.z),smoothstep(0.,.55,vC.x))*vC.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),smoothstep(.93,.97,vC.z)*.6);`,
     normal:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz*.7+normal*.5);',ao:'{float a=.35+.65*smoothstep(0.,.6,vC.x);reflectedLight.indirectDiffuse*=a;reflectedLight.directDiffuse*=a;}'});
   const t=B('tuft'),n=t.length/4,me=new T.InstancedMesh(g,m,n),o=new T.Object3D();for(let i=0;i<n;i++){o.position.set(t[i*4],t[i*4+1],t[i*4+2]);o.rotation.set((r()-.5)*.3,r()*6.28,(r()-.5)*.3);o.scale.setScalar(t[i*4+3]);o.updateMatrix();me.setMatrixAt(i,o.matrix)}
   me.receiveShadow=true;me.frustumCulled=false;if(phone)me.layers.set(1);else me.layers.enable(1);scene.add(me);stat.push(me);}

  /* ---------- the fly: simulated cloth, played back as blended modes ---------- */
  const nv=info.N,K=info.modes,nf=info.frames,mean=B('tMean'),modes=B('tModes'),coef=B('tCoef'),idx=B('tIdx'),cs=info.cmax/32767/127;
  /* the same sums as below, compiled to machine code that does four at a time */
  const WA=on('maths')?await(async()=>{try{const e=(await WebAssembly.instantiate(Uint8Array.from(atob('AGFzbQEAAAABHgRgAX8Bf2AGf39/f39/AGAEf399fwBgBX9/f39/AAMFBAABAgMEBQFwAQEBBQMBAAEGBwF/AUGQKAsHKwUGbWVtb3J5AgAFYWxsb2MAAAVibGVuZAABBGFkZDMAAgdub3JtYWxzAAMKoBUEUQECf0EAQQAoAoCIgIAAIgFBkKiAgAAgARtBD2pBcHEiASAAaiIAQRBqNgKAiICAAAJAIABBj4AEakEQdiIAPwAiAk0NACAAIAJrQAAaCyABC+YLAxp/BHsEfwJAIAVBAUgNACAFQX9qQQJ2QQFqIgZBA3EhB0EAIQgCQCAFQQ1JDQAgBkH8////B3EiCUECdCEIQQAhBgNAIAAgBmoiCiABIAZqIgv9AAAA/QsAACAKQRBqIAtBEGr9AAAA/QsAACAKQSBqIAtBIGr9AAAA/QsAACAKQTBqIAtBMGr9AAAA/QsAACAGQcAAaiEGIAlBfGoiCQ0ACwsgB0UNACAAIAhBAnQiCmohBiABIApqIQoDQCAGIAr9AAAA/QsAACAGQRBqIQYgCkEQaiEKIAdBf2oiBw0ACwtBACEIAkAgBEEESA0AQQMhBiACIAVBBHQiDGohDSAAIAVBAnQiDmohDyADIARBAnRBcHFqIRBBACERIAIgBUEMbCISaiITIRQgAiAFQQN0IhVqIhYhFyACIA5qIhghGSACIRpBACEIA0AgAyAGQQJ0aiEbIAMgCCIcQQJ0aiIdQQhqIR4gHUEEaiEfQQAhCQJAIAVBBEgNACAb/QkCACEgIB79CQIAISEgH/0JAgAhIiAd/QkCACEjQQAhCyAaIQYgACEKA0AgCiAG/QAAACAj/eYBIAr9AAAA/eQBIAYgDmr9AAAAICL95gH95AEgBiAVav0AAAAgIf3mAf3kASAGIBJq/QAAACAg/eYB/eQB/QsAACAGQRBqIQYgCkEQaiEKIAtBB2ohByALQQRqIgkhCyAHIAVIDQALCwJAIAUgCUwNAAJAIAUgCWsiJEEESQ0AIAAgCUECdCIGaiIKIBBJIA8gA0txDQAgCiANIAwgEWwiC2pJIBMgC2oiByAGaiAPSXENACAKIAdJIBYgC2oiByAGaiAPSXENACAKIAdJIBggC2oiByAGaiAPSXENACAKIAdJIAIgC2ogBmogD0lxDQAgCSAkQXxxIiVqIQkgG/0JAgAhICAe/QkCACEhIB/9CQIAISIgHf0JAgAhIyAAIQogFCELIBchByAZIQEgGiEIICUhJgNAIAogBmoiJyABIAZq/QACACAi/eYBIAggBmr9AAIAICP95gH95AEgByAGav0AAgAgIf3mAf3kASALIAZq/QACACAg/eYB/eQBICf9AAIA/eQB/QsCACAKQRBqIQogC0EQaiELIAdBEGohByABQRBqIQEgCEEQaiEIICZBfGoiJg0ACyAkICVGDQELIAlBAnQhBiAFIAlrIQggGiEKIBkhCyAXIQcgFCEJIAAhAQNAIAEgBmoiJiALIAZqKgIAIB8qAgCUIAogBmoqAgAgHSoCAJSSIAcgBmoqAgAgHioCAJSSIAkgBmoqAgAgGyoCAJSSICYqAgCSOAIAIApBBGohCiALQQRqIQsgB0EEaiEHIAlBBGohCSABQQRqIQEgCEF/aiIIDQALCyAUIAxqIRQgFyAMaiEXIBkgDGohGSAaIAxqIRogEUEBaiERIBxBBGohCCAcQQdqIgYgBEgNAAsLAkAgCCAETg0AIAVBAUgNACAFQX9qIRIgBUEBcSEVIAVBfHEhJiAFQQRJIAMgBEECdGogAEsgAyAIQQJ0aiAAIAVBAnQiHWoiBklxIAIgBSAEbEECdGogAEsgAiAIIAVsQQJ0aiIBIAZJcSAdQQBIcnJyIQ4DQCADIAhBAnRqIQdBACEGAkACQCAODQAgB/0JAgAhICAmIQsgACEGIAEhCgNAIAYgBv0AAgAgCv0AAgAgIP3mAf3kAf0LAgAgBkEQaiEGIApBEGohCiALQXxqIgsNAAsgJiEGICYgBUYNAQsgBiEKAkAgFUUNACAAIAZBAnQiCmoiCyALKgIAIAIgCCAFbEECdGogCmoqAgAgByoCAJSSOAIAIAZBAXIhCgsgBiASRg0AIApBAnQhBiAFIAprIQsDQCAAIAZqIgogCioCACABIAZqIgkqAgAgByoCAJSSOAIAIApBBGoiCiAKKgIAIAlBBGoqAgAgByoCAJSSOAIAIAZBCGohBiALQX5qIgsNAAsLIAEgHWohASAIQQFqIgggBEcNAAsLC80FBQV/AnsBfwF7Bn8CQCADQQFIDQBBACEEAkAgA0EISQ0AIAEgA0EMbCIFaiAASyABIANBA3RqIgYgACAFaiIFSXENACAGIABLIAEgA0ECdGoiBiAFSXENACAGIABLIAUgAUtxDQAgA0EDdCEHIANBAnQhCCAC/RMhCf0MAAAAAAEAAAACAAAAAwAAACEKIANB/P///wdxIgQhCyABIQUDQCAAIAr9DAMAAAADAAAAAwAAAAMAAAD9tQEiDP0bAEECdGoiBiAG/QkCACAAIAz9GwFBAnRqIg0qAgD9IAEgACAM/RsCQQJ0aiIOKgIA/SACIAAgDP0bA0ECdGoiDyoCAP0gAyAF/QACACAJ/eYB/eQBIgz9HwA4AgAgDSAM/R8BOAIAIA4gDP0fAjgCACAPIAz9HwM4AgAgBkEEaiIQIBD9CQIAIA1BBGoiECoCAP0gASAOQQRqIhEqAgD9IAIgD0EEaiISKgIA/SADIAUgCGr9AAIAIAn95gH95AEiDP0fADgCACAQIAz9HwE4AgAgESAM/R8COAIAIBIgDP0fAzgCACAGQQhqIgYgBv0JAgAgDUEIaiIGKgIA/SABIA5BCGoiDSoCAP0gAiAPQQhqIg4qAgD9IAMgBSAHav0AAgAgCf3mAf3kASIM/R8AOAIAIAYgDP0fATgCACANIAz9HwI4AgAgDiAM/R8DOAIAIAVBEGohBSAK/QwEAAAABAAAAAQAAAAEAAAA/a4BIQogC0F8aiILDQALIAQgA0YNAQsgA0ECdCEOIANBA3QhDyADIARrIQYgACAEQQxsaiEFIAEgBEECdGohAANAIAUgBSoCACAAKgIAIAKUkjgCACAFQQRqIg0gDSoCACAAIA5qKgIAIAKUkjgCACAFQQhqIg0gDSoCACAAIA9qKgIAIAKUkjgCACAFQQxqIQUgAEEEaiEAIAZBf2oiBg0ACwsLlAMDA38CewR9QQAhBSABQQAgBEEEdPwLAAJAIANBAUgNAANAIAEgAigCACIGQQR0aiIHIAf9AAAAIAAgAkEEaigCACIHQQxsav0AAAAgACAGQQxsav0AAAAiCP3lASIJIAAgAkEIaigCACIGQQxsav0AAAAgCP3lASIIIAj9DQQFBgcICQoLAAECAwwNDg/95gEgCCAJIAn9DQQFBgcICQoLAAECAwwNDg/95gH95QEiCSAJ/Q0EBQYHCAkKCwABAgMMDQ4PIgn95AH9CwAAIAEgB0EEdGoiByAH/QAAACAJ/eQB/QsAACABIAZBBHRqIgYgBv0AAAAgCf3kAf0LAAAgAkEMaiECIAVBA2oiBSADSA0ACwsCQCAEQQFIDQAgASECA0AgAkEIakMAAIA/IAFBBGoqAgAiCiAKlCABKgIAIgsgC5SSIAFBCGoqAgAiDCAMlJKRQ8y8jCuSlSINIAyUOAIAIAJBBGogDSAKlDgCACACIA0gC5Q4AgAgAUEQaiEBIAJBDGohAiAEQX9qIgQNAAsLCwBGBG5hbWUACwpjbG90aC53YXNtAR4EAAVhbGxvYwEFYmxlbmQCBGFkZDMDB25vcm1hbHMHEgEAD19fc3RhY2tfcG9pbnRlcgA4CXByb2R1Y2VycwEMcHJvY2Vzc2VkLWJ5AQxVYnVudHUgY2xhbmcRMTguMS4zICgxdWJ1bnR1MSkAQg90YXJnZXRfZmVhdHVyZXMEKwtidWxrLW1lbW9yeSsPbXV0YWJsZS1nbG9iYWxzKwhzaWduLWV4dCsHc2ltZDEyOA=='),c=>c.charCodeAt(0)))).instance.exports,need=(nv*3*(K+3+(FILM?D3.info.modes:0))+idx.length+nv*8)*4+2e5;e.memory.grow(Math.ceil(need/65536));
    const F=(n,src)=>{const p=e.alloc(n*4+64),a=new Float32Array(e.memory.buffer,p,n);if(src)a.set(src);return{p,a}};const ix=e.alloc(idx.length*4);new Uint32Array(e.memory.buffer,ix,idx.length).set(idx);return{e,F,ix,mean:F(nv*3,mean),modes:F(nv*3*K,modes),pos:F(nv*3+4,mean),nor:F(nv*4),c:F(K+4)}}catch(e){return null}})():null;
  const modesF=WA?WA.modes.a:new Float32Array(modes);
  const pos=WA?WA.pos.a.subarray(0,nv*3):new Float32Array(mean),nor=WA?WA.nor.a.subarray(0,nv*3):new Float32Array(nv*3),tg=new T.BufferGeometry();
  const aP=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),aN=new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage);
  tg.setAttribute('position',aP);tg.setAttribute('normal',aN);tg.setAttribute('uv',new T.BufferAttribute(B('tUV'),2));/* logo position in metres, measured level with the ground: x along the hem from the zip peg, y up the panel */
  {const n=mean.length/3,l=new Float32Array(n*2),[cx,,cz]=info.lr?info.lr[0]:info.corners[0],[sx,sy,sz]=info.lr?info.lr[1]:info.stakes[0],d=Math.hypot(sx-cx,sz-cz),hx=(sx-cx)/d,hz=(sz-cz)/d;for(let i=0;i<n;i++){l[i*2]=(mean[i*3]-sx)*hx+(mean[i*3+2]-sz)*hz;l[i*2+1]=(mean[i*3+1]-sy)*(info.lk||1.156)}tg.setAttribute('aL',new T.BufferAttribute(l,2))}
  {const n=mean.length/3,q=new Float32Array(n*3).fill(9),A=S.fade?info.guys.slice(2,4).map(g=>g.a*3):[];for(let i=0;i<n;i++)for(const a of A){const x=mean[i*3]-mean[a],y=mean[i*3+1]-mean[a+1],z=mean[i*3+2]-mean[a+2];if(x*x+y*y+z*z<q[i*3]**2+q[i*3+1]**2+q[i*3+2]**2){q[i*3]=x;q[i*3+1]=y;q[i*3+2]=z}}if(S.fade)tg.setAttribute('aT',new T.BufferAttribute(q,3))}
  if(LIFT){tg.setAttribute('aR',new T.BufferAttribute(new Float32Array(mean),3));const g=new T.BufferGeometry();g.setAttribute('position',tg.attributes.aR);g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();tg.setAttribute('aRn',g.attributes.normal)}
  tg.setAttribute('aD',new T.BufferAttribute(B('tAtt'),3));tg.setAttribute('aPid',new T.BufferAttribute(B('tPid'),1));tg.setAttribute('aA',new T.BufferAttribute(B('tAO'),1,true));tg.setIndex(new T.BufferAttribute(idx,1));
  let LMw=null;const CF=new Float32Array(K);const LV=S.gusts;
  const LK=FILM?D3.info.modes:0,LN=LIFT?D3.info.frames:0,LE=XP?1e9:LN,LC=FILM&&D3.B('lC'),LT=FILM&&D3.B('lT'),lk1=LIFT?D3.info.cmax/32767/127:0,LM=FILM?(()=>{const a=D3.B('lM'),w=WA?(LMw=WA.F(a.length)):null,o=w?w.a:new Float32Array(a.length),n=mean.length/3;for(let i=0;i<a.length;i+=n){let p=0;const mq=D3.info.mq?D3.info.mq[i/n/3|0]:1;for(let j=0;j<n;j++){p=(p+a[i+j])<<24>>24;o[i+j]=p*mq}}return o})():null,top0=LIFT?mean.reduce((m,y,i)=>i%3===1&&y>m?y:m,0):0;
  /* the simulated lift, picked by scroll: how far every point has moved from where it was pitched */
  /* exploded view: the cover rises whole, ridge first, hem a moment behind; a slow float once it is up */
  let gapC=0,gapI=0;const rise=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*x*(x*(6*x-15)+10)};
  function part(t){const a=rise(.04,.66,sp),b=rise(.04,.66,sp-.030),f=still?0:hold*sst(.45,.8,sp),y=f*.012*Math.sin(t*.8),sx=f*.012*Math.sin(t*.7),sz=f*.012*Math.sin(t*.55+1);
    for(let q=0;q<nv*3;q+=3){const h=top0-mean[q+1];pos[q]+=sx*h;pos[q+1]+=YC*lerp(a,b,Math.min(1,h/top0))+y+gapC;pos[q+2]+=sz*h}}
  function lift(t){if(XP)return part(t);if(!FILM||Lf<=0)return;const n=nv,f=Math.min(Lf,LN-1.001),i=Math.floor(f),u=f-i;
    for(let k=0;k<LK;k++){const c=lerp(LC[i*LK+k],LC[(i+1)*LK+k],u)*lk1,o=k*n*3;if(LMw){WA.e.add3(WA.pos.p,LMw.p+o*4,c,n);continue}for(let j=0,q=0;j<n;j++,q+=3){pos[q]+=c*LM[o+j];pos[q+1]+=c*LM[o+n+j];pos[q+2]+=c*LM[o+2*n+j]}}
    const a=i*3,ty=lerp(LT[a+1],LT[a+4],u)+Math.pow(f/LN,4)*2.6,tx=lerp(LT[a],LT[a+3],u),tz=lerp(LT[a+2],LT[a+5],u),e=still?0:hold*sst(30,80,f),sx=e*.055*Math.sin(t*1.15),sz=e*.045*Math.sin(t*.9+1);
    for(let q=0;q<n*3;q+=3){const h=top0-mean[q+1];pos[q]+=tx+sx*h;pos[q+1]+=ty;pos[q+2]+=tz+sz*h}}
  /* blown inwards, the cover comes to rest on the inner tent and the poles instead of passing through them */
  const LA=LIFT&&D3.B('lA');let c0=null,n0=null;
  function rest(){const w=1-sst(8,36,Lf);if(w<=0)return;if(!c0){c0=calm0;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c0,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();n0=g.attributes.normal.array;for(let i=0;i<n0.length;i++)n0[i]*=D3.info.sg}
    for(let j=0,q=0;j<nv;j++,q+=3){const d=(pos[q]-c0[q])*n0[q]+(pos[q+1]-c0[q+1])*n0[q+1]+(pos[q+2]-c0[q+2])*n0[q+2],l=Math.max(0,LA[j]*.00078-.006),x=-d;if(x>l*.6){const s=l*.4+1e-4,y=l*.6+s*(1-Math.exp(-(x-l*.6)/s)),e=(x-y)*w;pos[q]+=e*n0[q];pos[q+1]+=e*n0[q+1];pos[q+2]+=e*n0[q+2]}}}
  function cloth(t,kmh){
    CF.fill(0);const lv=kmh<=LV[0]?0:kmh<=LV[1]?(kmh-LV[0])/(LV[1]-LV[0]):1+(kmh-LV[1])/(LV[2]-LV[1]);const a=Math.min(1,Math.floor(lv)),f=clamp(lv-a,0,S.gustCap||1.05),pw=1+.2*Math.min(1,kmh/20);
    const still_=kmh<LV[0]?kmh/LV[0]:1;
    for(const[l,w]of[[a,1-f],[a+1,f]]){if(w<=0)continue;const ft=(t*30)%nf,i=Math.floor(ft),u=ft-i,j=(i+1)%nf,o=l*nf*K;
      for(let k=0;k<K;k++){let c=lerp(coef[o+i*K+k],coef[o+j*K+k],u);if(l===0&&still_<1){c=lerp(calm[k],c,still_)}CF[k]+=c*w*cs*pw}}
    const n=nv*3;if(WA){WA.c.a.set(CF);WA.e.blend(WA.pos.p,WA.mean.p,WA.modes.p,WA.c.p,K,n)}else pos.set(mean);
    if(!WA)for(let k=0;k<K;k++){const c=CF[k],o=k*n;for(let i=0;i<n;i++)pos[i]+=c*modesF[o+i]}
    if(LIFT)rest(kmh);lift(t);
    if(WA){WA.e.normals(WA.pos.p,WA.nor.p,WA.ix,idx.length,nv);aP.needsUpdate=aN.needsUpdate=true;return}
    nor.fill(0);
    for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=pos[a],ay=pos[a+1],az=pos[a+2],ux=pos[b]-ax,uy=pos[b+1]-ay,uz=pos[b+2]-az,vx=pos[c]-ax,vy=pos[c+1]-ay,vz=pos[c+2]-az,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
      nor[a]+=x;nor[a+1]+=y;nor[a+2]+=z;nor[b]+=x;nor[b+1]+=y;nor[b+2]+=z;nor[c]+=x;nor[c+1]+=y;nor[c+2]+=z}
    for(let i=0;i<n;i+=3){const l=1/(Math.sqrt(nor[i]**2+nor[i+1]**2+nor[i+2]**2)+1e-12);nor[i]*=l;nor[i+1]*=l;nor[i+2]*=l}
    aP.needsUpdate=aN.needsUpdate=true;
  }
  const calm=new Float32Array(K);for(let k=0;k<K;k++){let s=0;for(let i=0;i<nf;i++)s+=coef[i*K+k];calm[k]=s/nf}
  // printed name, drawn from the same vector as the header
  const lc=document.createElement('canvas');lc.width=1024;lc.height=256;{const g=lc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,256);g.fillStyle='#fff';const k=1000/1836;g.setTransform(k,0,0,k,512-1085.5*k,128-382*k);g.fill(new Path2D($('mark').getAttribute('d')),'evenodd')}
  const lt=new T.CanvasTexture(lc);lt.anisotropy=8;
  PART=1;const flyM=patch(new T.MeshPhysicalMaterial({color:0xffffff,roughness:.56,side:T.DoubleSide,sheen:.12,sheenRoughness:.45,sheenColor:new T.Color(...S.sheen),specularIntensity:.36}),{
    vp:(LIFT?'attribute vec3 aR,aRn;varying vec3 vR,vRn;':'')+(S.fade?'attribute vec3 aT;varying vec3 vT;':'')+'attribute vec3 aD;attribute vec2 aL;attribute float aPid,aA;varying vec3 vD,vW,vNw;varying vec2 vU,vL;varying float vP,vA;',v:'vD=aD;vP=aPid;vA=aA;vU=uv;vL=aL;vW=position;vNw=normal;'+(LIFT?'vR=aR;vRn=aRn;':'')+(S.fade?'vT=aT;':''),
    fp:`${LIFT?'varying vec3 vR,vRn;uniform float gone;':'\n#define vR vW\n#define vRn vNw\n'}${S.fade?'varying vec3 vT;':''}varying vec3 vD,vW,vNw;varying vec2 vU,vL;varying float vP,vA;uniform sampler2D crump,speck,logo;uniform vec4 lp;uniform vec3 sunD,sunC;float fSn,fHem,fDome,fSt,fLogo=0.;uniform vec3 bulbs[12];
     float occ(vec3 a,vec3 b,vec3 c,vec3 r){a=(a-c)/r;b=(b-c)/r;vec3 d=b-a;float t=clamp(-dot(a,d)/dot(d,d),0.,1.);return smoothstep(.84,1.10,length(a+d*t));}vec2 fB;${NOISE}
     float ln(float x,float w){float f=fwidth(x);return (1.-smoothstep(w,w+f*1.3,abs(x)))*min(1.,w*2.6/f);}`,
    color:`{vec2 u=vU;float pid=floor(vP+.5);float flap=${MDW?'step(39.5,pid)*step(pid,40.5)':'step(15.,pid)'};
      vec3 green=${v3(S.fly)};
      green*=.93+.13*fb(u*3.+pid*3.);
      /* ripstop grid: 5 mm squares, fades out before it can shimmer */
      vec2 g=u/.0052;vec2 gf=fwidth(g);vec2 gd=abs(fract(g)-.5);float vis=1.-smoothstep(.22,.55,max(gf.x,gf.y));
      vec2 gl=smoothstep(.40-gf,.46+gf*0.,gd);float rip=max(gl.x,gl.y)*vis;
      green*=1.+rip*.20;
      vec2 th=u/.00065;float tv=1.-smoothstep(.2,.6,max(fwidth(th.x),fwidth(th.y)));green*=1.+tv*.16*(sin(th.x*6.283)*sin(th.y*6.283));
      /* seams: lapped tape with a double row of stitching */
      float seam=1.-smoothstep(.0085,.0098,vD.x),brow=1.-smoothstep(.006,.0072,vD.y);
      float st=max(ln(vD.x-.0028,.0005),ln(vD.x-.0070,.0005));st=max(st,ln(vD.y-.0042,.0005)*(1.-flap));
      float run=step(.35,fract((u.x+u.y)*230.));
      ${MDW?`float tape=(1.-smoothstep(.0078,.0088,vD.y))*(1.-flap);green*=1.-.10*seam;green=mix(green,${v3(S.trim)},max(tape,flap));`:'green*=1.-.20*seam-.13*brow;'}green*=1.-.45*st*run;fSt=max(max(seam*.55,brow*.35),flap*.45)+rip*.22;
      ${MDW?'':'green=mix(green,green*.70,flap*.55);'}
      if(flap>.5){float e=min(abs(u.x+.024),abs(u.x-.030));green*=1.-.4*ln(e-.0025,.0005)*run;green*=.9+.1*smoothstep(0.,.004,abs(u.x-.003));}
      /* hem binding */
      fHem=1.-smoothstep(${MDW?`mix(${S.hemW.toFixed(3)},.012,step(40.5,pid)),mix(${S.hemW.toFixed(3)},.012,step(40.5,pid))+.0014`:'.0105,.0118'},vD.z);vec3 bind=${v3(S.hem)};green=mix(green,bind*(1.+.5*sin(vD.z*4200.)*tv),fHem);
      green*=1.-.35*(smoothstep(${MDW?'.05,.034':'.030,.012'},vD.z)*(1.-fHem));${S.fade?`green=mix(green,${v3(S.fade)},smoothstep(.55,.06,vR.y)*.85*(1.-fHem)*(1.-flap)*(${S.fadeP.map(p=>`step(abs(pid-${p}.),.5)`).join('+')}));`:''}
      ${S.fade?'{float d=length(vT),w=fwidth(d);green*=1.-.20*(1.-smoothstep(.026,.026+w,d));green*=1.-.40*ln(d-.0225,.0006);}':''}
      /* printed name */
      if(abs(pid-lp.w)<.5){vec2 q=(vL-lp.xy)/vec2(lp.z,lp.z*.25)+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){fLogo=texture2D(logo,q).r;green=mix(green,${v3(S.ink)},fLogo*.93);}}
      /* wind-packed grains, thick along the pole seams and the lee panels */
      vec3 nw=normalize(vRn);float upw=nw.y;
${MDW?`fSn=0.;fDome=0.;diffuseColor.rgb=green;`:`float dens=.02+.42*smoothstep(.40,.74,fb(u*2.6+pid*7.))+.30*exp(-vD.x*22.)+.22*exp(-vD.y*26.)+.16*smoothstep(.35,.95,upw)+.16*exp(-vD.z*9.);
      dens*=mix(.42,1.0,storm)*smoothstep(-.15,.25,upw+.1);dens*=(abs(pid-lp.w)<.5&&abs(vL.x-lp.x)<lp.z*.6&&abs(vL.y-lp.y)<lp.z*.12)?.35:1.;dens*=.55+.6*fb(vR.xz*4.+vR.y*3.);
      vec4 s1=texture2D(speck,u*1.12+pid*.37,-1.2),s2=texture2D(speck,u.yx*2.7+.21+pid*.11,-1.2);
      float th1=1.-clamp(dens,0.,.85),th2=1.-clamp(dens*1.25,0.,.9);
      float g1=smoothstep(th1-.04,th1+.04,s1.r/max(s1.g,.08))*smoothstep(.15,.75,s1.g),g2=smoothstep(th2-.04,th2+.04,s2.r/max(s2.g,.08))*smoothstep(.15,.75,s2.g);fDome=max(s1.b*g1,s2.b*g2*.5);
      fSn=max(g1,g2*.85);
      fSn=max(fSn,smoothstep(.55,1.0,exp(-vD.x*95.)*1.15*smoothstep(.42,.7,fb(vec2(vR.y*9.,vR.x*9.)))*smoothstep(.1,.5,upw)+(s2.b-.3)*.3)*.85);
      float film=.012*smoothstep(.45,.9,fb(u*7.+3.))*smoothstep(.2,.9,upw);
      ${XP?'{float k=1.-smoothstep(.05,.75,white);fSn*=k;film*=k;}':''}diffuseColor.rgb=mix(mix(green,vec3(.5,.54,.56),film),vec3(.84,.87,.90),fSn);`}${XP?`{vec3 q=normalize(vNw)*(gl_FrontFacing?1.:-1.);float f=max(0.,dot(q,normalize(vec3(-.62,.62,.62)))),u=.5+.5*q.y;diffuseColor.rgb*=mix(1.,${(S.wAl??.6).toFixed(2)}*(.30+.48*f+.34*u*u),white);}`:''}
      vec2 cr=(texture2D(crump,u*1.7+pid*.13).xy*2.-1.)*${MDW?'.040':'.030'}+(texture2D(crump,u.yx*4.3+.4).xy*2.-1.)*.010;${LIFT?'cr*=1.-.85*white;':''}
      
      fB=cr*(1.-fHem)+vec2(sign(fract(g.x)-.5)*gl.x,sign(fract(g.y)-.5)*gl.y)*vis*${MDW?".022":".10"};
      fB+=normalize(vec2(dFdx(vD.x),dFdy(vD.x))+1e-6)*0.;
    }`,
    rough:`roughnessFactor=mix(mix(.50,.64,smoothstep(.2,.8,fb(vU*5.))),.8,max(fSn,fHem));`,
    normal:`{vec3 dp1=dFdx(vViewPosition),dp2=dFdy(vViewPosition);vec2 d1=dFdx(vU),d2=dFdy(vU);vec3 a=cross(dp2,normal),b=cross(normal,dp1);vec3 tt=a*d1.x+b*d2.x,bb=a*d1.y+b*d2.y;float iv=inversesqrt(max(dot(tt,tt),dot(bb,bb))+1e-20);
      vec2 k=fB;normal=normalize(normal-(tt*k.x+bb*k.y)*iv*-1.);
      /* raised edges of seams, hem and snow from their height field */
      float hgt=.0009*(1.-smoothstep(.0,.0095,vD.x))+.0012*fHem+.0032*fDome;vec2 dh=vec2(dFdx(hgt),dFdy(hgt));vec3 r1=cross(dp2,normal),r2=cross(normal,dp1);float det=dot(dp1,r1);vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal+gr*.9);}`,
    emis:`{vec3 nn=inverseTransformDirection(normal,viewMatrix);vec3 back=vec3(0.);
      #ifdef ENVMAP_TYPE_CUBE_UV
      back=textureCubeUV(envMap,-nn,1.).rgb;
      #endif
      vec3 tr=${S.fade?`mix(${v3(S.tr)},${v3(S.fade)},smoothstep(.55,.06,vR.y)*.8*(${S.fadeP.map(p=>`step(abs(vP-${p}.),.5)`).join("+")}))`:v3(S.tr)}*(1.-fSn)*(1.-fHem);back*=envT;
      float thru=max(0.,dot(-nn,sunD));
      totalEmissiveRadiance+=tr*(back*.075*mix(.55,1.,vA)+sunC*thru*.045)${LIFT?'*(gl_FrontFacing?1.:1.+1.6*smoothstep(0.,.4,cov))':''}*(1.-.88*fLogo)${MDW?'*(1.-.55*max((1.-smoothstep(.0078,.0088,vD.y)),step(39.5,vP)))*(.95+.10*fb(vU*3.)+dot(fB,vec2(.8,.6)))':''};
      /* light from inside, through the inner tent and then the fly */
      if(gl_FrontFacing&&lampC.r>.0005){vec3 p=vW,n=normalize(vNw),V=normalize(vW-cameraPosition);
        vec3 sw=vec3(sin(time*1.7),0.,cos(time*1.3))*.05*wind;
        float tub=.30+.70*smoothstep(.10,.26,p.y);
        /* a pack and a sleeping bag stand between the lamp and the wall */
        vec3 L=vec3(0.,.74,0.)+sw;float e=0.;vec3 hot=vec3(0.);
        #define NEAR(q) (dot((q)-cameraPosition,(q)-cameraPosition)-pow(dot((q)-cameraPosition,V),2.))
        if(lampW.x>.01){vec3 d=p-L;float r2=dot(d,d);float nl=max(0.,dot(n,d)/sqrt(r2));
          float o=mix(.12,1.,occ(L,p,vec3(-.30,.29,.40),vec3(.15,.27,.11))*occ(L,p,vec3(.50,.10,.10),vec3(.46,.13,.24)));
          float h=NEAR(L);e+=lampW.x*((nl/(r2+.05)*.62)*o+.20);hot+=lampW.x*(exp(-h/.006)*1.9+exp(-h/.05)*.55);}
        if(lampW.y>.01){vec3 H=${v3(S.H||[.45,.62,-.10])}+sw*.6,D=normalize(${v3(S.Dt||[-.87,-.10,.88])}+vec3(0.,.05*sin(time*.4),0.)+vec3(sin(time*.23)*.10,0.,0.));vec3 d=p-H;float r2=dot(d,d);d/=sqrt(r2);float nl=max(0.,dot(n,d)),c=dot(d,D);
          float o=mix(.4,1.,occ(H,p,vec3(-.30,.29,.40),vec3(.15,.27,.11)));float h=NEAR(H);
          e+=lampW.y*(nl/(r2+.02)*o*(smoothstep(.90,.975,c)*2.0+smoothstep(.80,.93,c)*.5+smoothstep(.1,.9,c)*.22)+${MDW?".27":".13"});hot+=lampW.y*(exp(-h/.004)*.8+exp(-h/.05)*.2);}
        if(lampW.z>.01){float s=0.,k=0.;for(int i=0;i<12;i++){vec3 q=bulbs[i]+sw*.3;vec3 d=p-q;float r2=dot(d,d);s+=max(0.,dot(n,d)/sqrt(r2))/(r2+.012);float h=NEAR(q);k+=(exp(-h/.00035)*2.6+exp(-h/.0040)*.55)*smoothstep(-.1,.25,dot(q-vec3(0.,.3,0.),n));}
          e+=lampW.z*(s*.055+.16);hot+=lampW.z*k;}
        float block=(1.-fSn*.82)*(1.-fHem*.96)*(1.-clamp(fSt,0.,.85));
        e*=.62+.38*smoothstep(-.2,1.,dot(inverseTransformDirection(normal,viewMatrix),-V));e*=clamp(.96+dot(fB,vec2(1.3,1.0)),.55,1.5);
        vec3 g=TR*e*tub+(TR*1.1+vec3(.10,.035,.010)*hot)*hot*tub;
        #ifdef USE_MAP
        #endif
        totalEmissiveRadiance+=${LIFT?'gone*':''}lampC*g*block*(1.-.82*fLogo)*mix(1.,.86,fb(vU*9.));}}`,
    ao:`{${MDW?"reflectedLight.directDiffuse*=.42;reflectedLight.directSpecular*=.2;":""}float a=clamp(vA,0.,1.);reflectedLight.indirectDiffuse*=mix(a,1.,.12);reflectedLight.indirectSpecular*=a*a;if(!gl_FrontFacing){reflectedLight.indirectDiffuse*=${LIFT?'mix(.25,'+(S.fade?'1.25':'.9')+',smoothstep(0.,.4,cov))':'.25'};reflectedLight.indirectSpecular*=.05;}}`,
    draws:true,last:ST==='drawing'?`if(vW.x>bp-.012){vec3 N=normalize(vNormal),V=normalize(vViewPosition);float nv=abs(dot(N,V)),fw=fwidth(nv);
        float px=length(vec2(dFdx(vU.x),dFdy(vU.x))),py=length(vec2(dFdx(vU.y),dFdy(vU.y)));
        float sw=max(fwidth(vD.x),1e-6),hw=max(fwidth(vD.z),1e-6),bw=max(fwidth(vD.y),1e-6);float seam=1.-smoothstep(.75,1.7,vD.x/sw),hem=1.-smoothstep(1.0,2.0,vD.z/hw);seam=max(seam,.8*(1.-smoothstep(.5,1.4,abs(vD.x-.0098)/sw))*(1.-smoothstep(.003,.006,sw)));hem=max(hem,.8*(1.-smoothstep(.5,1.4,abs(vD.z-.03)/hw)));
        vec2 g=abs(fract(vU/.10-.5)-.5)*.10;float grid=(1.-smoothstep(.7,1.5,g.x/max(px,1e-6)))+(1.-smoothstep(.7,1.5,g.y/max(py,1e-6)));
        float rim=1.-smoothstep(.8,2.4,nv/max(fw,.012)),logo=fLogo;
        float ink=clamp(max(max(seam,hem),max(rim*.9,logo*.92)),0.,1.);float l=max(ink,min(grid,1.)*.10);
        float edge=smoothstep(.030,.0,abs(vW.x-bp+.0));l=max(l,edge*.0);
        float hatch=.02+.30*(1.-smoothstep(.2,.9,dot(N,normalize((viewMatrix*vec4(-.5,.8,.4,0.)).xyz))));
        vec3 paper=vec3(2.6);gl_FragColor=vec4(mix(paper*(1.-hatch),vec3(.012,.013,.016),l),1.);}
        `+'gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.95,.12,.03),smoothstep(.007,.004,abs(vW.x-bp)));':ST?'if(cut<4.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.6),smoothstep(.009,.005,cut-vW.x));':'',
    solid:true,extra:{bulbs:{value:info.bulbs.map(b=>new T.Vector3(...b))},crump:{value:X.crumple},speck:{value:X.speck},logo:{value:lt},lp:{value:new T.Vector4(...(info.lp||[-.625,.165,.66]),info.logoPanel)},sunD:{value:SUN},sunC:{value:new T.Color()}}});
  const sunC=new T.Color();const obc=flyM.onBeforeCompile;flyM.onBeforeCompile=s=>{obc(s);s.uniforms.sunC={value:sunC}};
  const fly=new T.Mesh(tg,flyM);fly.receiveShadow=!MDW;fly.frustumCulled=false;fly.layers.set(1);scene.add(fly);
  /* casts the shadow in the background pass, where the tent itself isn't drawn */
  const caster=new T.Mesh(tg,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));caster.castShadow=true;caster.frustumCulled=false;if(ST==='slice'||ST==='tour'){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});d.onBeforeCompile=q=>{q.uniforms.cut=U.cut;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float wx;').replace('#include <begin_vertex>','#include <begin_vertex>\nwx=position.x;');q.fragmentShader=q.fragmentShader.replace('void main() {','varying float wx;uniform float cut;void main() {if(wx>cut)discard;')};caster.customDepthMaterial=d}caster.layers.enable(1);scene.add(caster);

  /* ---------- inner tent, seen under the hem ---------- */
  let inTent;
  {const it=info.inner||{x:.86,z:.56,n:8,tub:.12,h:.96};const P=[],I=[],C=[];const tb=it.tub,q=it.h;const rings=[[0,1,0],[tb,MDW?.985:.95,0],[tb+.002,MDW?.98:.95,1],[.42*q/.96,.66,1],[.72*q/.96,.38,1],[.92*q/.96,.14,1],[q,0,1]];if(it.prof)rings.splice(0,9,...it.prof);const out=[];for(let i=0;i<48;i++){const a=i/48*6.2832,c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.pow(Math.abs(c),it.n)+Math.pow(Math.abs(s),it.n),-1/it.n);out.push([c*k*it.x,s*k*it.z]);}
   rings.forEach(([y,s,g])=>out.forEach(([x,z])=>{P.push(x*s+(it.cx||0),y+.012,z*s);C.push(...(g?[.34,.35,.37]:S.tub))}));
   for(let r=0;r<rings.length-1;r++)for(let i=0;i<48;i++){const a=r*48+i,b=r*48+(i+1)%48;I.push(a,a+48,b,b,a+48,b+48)}
   /* new tents carry an inner already fitted to clear the moving cloth */
   if(info.b.inP){const q=B('inP'),c=B('inC'),n=c.length/64;P.length=C.length=I.length=0;for(const v of q)P.push(v);for(const v of c)C.push(...(v?[.34,.35,.37]:S.tub));for(let r=0;r<n-1;r++)for(let i=0;i<64;i++){const a=r*64+i,b=r*64+(i+1)%64;I.push(a,a+64,b,b,a+64,b+64)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
   const m=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),{solid:true,emis:'totalEmissiveRadiance+=vColor*lampC*vec3(.95,.62,.45)*.7;',ao:'reflectedLight.indirectDiffuse*='+(MDW?'.75':'.16')+';reflectedLight.indirectSpecular*=.03;'});const me=new T.Mesh(g,m);me.layers.set(1);me.receiveShadow=!MDW;scene.add(me);inTent=me;}

  PART=1;
  /* ---------- poles, webbing, buckles, pegs, guylines ---------- */
  const gh=(()=>{const n=info.gn,H=B('gH');const inv=x=>{let a=-1,b=1;for(let i=0;i<24;i++){const m=(a+b)/2;(5*m+40*m**5<x)?a=m:b=m}return(a/(info.gs||1)+1)/2*(n-1)};return(x,z)=>{const u=clamp(inv(x),0,n-1.01),v=clamp(inv(z),0,n-1.01),i=u|0,j=v|0,f=u-i,g=v-j;return lerp(lerp(H[j*n+i],H[j*n+i+1],f),lerp(H[j*n+n+i],H[j*n+n+i+1],f),g)}})();
  const blk=patch(new T.MeshStandardMaterial({color:0x0d0e0f,roughness:.55}),{solid:true}),web=patch(new T.MeshStandardMaterial({color:new T.Color(...S.web),roughness:.9}),{solid:true}),alu=patch(new T.MeshStandardMaterial({color:0xaeb4ba,metalness:1,roughness:.32}),{solid:true}),pol=patch(new T.MeshStandardMaterial({color:0x5b626b,metalness:1,roughness:.28}),{solid:true}),cord=patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.75}),{solid:true,vp:'varying float vL;',v:'vL=uv.y;',fp:'varying float vL;',color:'diffuseColor.rgb=mix('+v3(S.cord[0])+','+v3(S.cord[1])+',step(.86,fract(vL*22.)));'});
  const V=(x,y,z)=>new T.Vector3(x,y,z),hw=new T.Group();scene.add(hw);
  const bar=(a,b,r,m,r2=r)=>{const d=b.clone().sub(a),me=new T.Mesh(new T.CylinderGeometry(r2,r,d.length(),10,1),m);me.position.copy(a).addScaledVector(d,.5);me.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());me.castShadow=true;hw.add(me);return me};
  const strap=(a,b,w,m)=>{const d=b.clone().sub(a),g=new T.BoxGeometry(w,d.length(),.0016),me=new T.Mesh(g,m);const y=d.clone().normalize(),x=V(-d.z,0,d.x).normalize(),z=x.clone().cross(y);me.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));me.position.copy(a).addScaledVector(d,.5);me.castShadow=true;hw.add(me);return me};
  const bk=(()=>{const s=new T.Shape();const w=.017,h=.013;s.moveTo(-w,-h);s.lineTo(w,-h);s.lineTo(w*.9,h);s.lineTo(-w*.9,h);s.closePath();for(const y of[-.0045,.0045]){const o=new T.Path();o.moveTo(-w*.68,y-.0026);o.lineTo(-w*.68,y+.0026);o.lineTo(w*.68,y+.0026);o.lineTo(w*.68,y-.0026);o.closePath();s.holes.push(o)}return new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0012,bevelSegments:2})})();
  const vg=(()=>{const s=new T.Shape(),w=.0075,h=.009,t=.0014;s.moveTo(0,0);s.lineTo(w,h);s.lineTo(w-t*1.3,h);s.lineTo(0,t*1.9);s.lineTo(-w+t*1.3,h);s.lineTo(-w,h);s.closePath();return new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false})})();
  function peg(x,z,ox,oz,up=.045){const y=gh(x,z),d=V(ox*.55,1,oz*.55).normalize(),me=new T.Mesh(vg,alu);me.quaternion.setFromUnitVectors(V(0,0,1),d);me.position.set(x,y+up,z).addScaledVector(d,-.15);me.castShadow=true;hw.add(me);const top=V(x,y+up-.012,z);bar(top.clone().add(V(-.009,0,0)),top.clone().add(V(.009,0,0)),.0012,blk);return top}
  const hA=hw.children.length;info.corners.forEach(([x,y,z])=>{const l=Math.hypot(x,z),ox=x/l,oz=z/l,c=V(x,y,z),p=peg(x+ox*.105,z+oz*.105,ox,oz);strap(c.clone().add(V(-ox*.03,.022,-oz*.03)),c.clone().add(V(ox*.028,-.006,oz*.028)),.02,web);
    const b=new T.Mesh(bk,blk),q=c.clone().add(V(ox*.036,-.006,oz*.036));const yv=p.clone().sub(q).normalize(),xv=V(-oz,0,ox),zv=xv.clone().cross(yv);b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xv,yv,zv));b.position.copy(q);b.castShadow=true;hw.add(b);strap(q,p,.015,web);
    const t=c.clone().add(V(-ox*.055,.050,-oz*.055)),f=V(x+ox*.004,gh(x,z)+.010,z+oz*.004);bar(t,f,.00425,pol);bar(f,f.clone().add(V(ox*.012,-.004,oz*.012)),.0065,blk,.004)});
  const hB=hw.children.length;info.stakes.forEach(([x,y,z],i)=>{const[a,s]=info.sd?info.sd[i]:[0,Math.sign(z)],p=peg(x+a*.085,z+s*.085,a,s);strap(V(x-a*.02,y+.02,z-s*.02),V(x+a*.022,y-.002,z+s*.022),.018,web);for(const e of[-.006,.006])bar(V(x+a*.02+s*e,y,z+s*.02-a*e),p,.0016,MDW?web:blk)});
  const hC=hw.children.length;const guys=(info.guys||['C1','C2','C3','C4'].map((c,i)=>{const[x,,z]=info.corners[i],l=Math.hypot(x,z),k=.98;return{a:info.anchors[c],p:[x+x/l*k,z+z/l*k*1.15]}})).map(({a,p:[x,z]})=>{const l=Math.hypot(x,z),p=peg(x,z,x/l,z/l,.05),m=bar(V(0,0,0),V(0,1,0),.0013,cord);m.castShadow=false;const tb=new T.Mesh(new T.BoxGeometry(.005,.018,.003),blk);hw.add(tb);const lp=bar(V(0,0,0),V(0,1,0),.0022,web);return{a:a*3,p,e:p.clone(),m,tb,lp}});
  const hD=hw.children.length;
  /* toggles that hold the doors open */
  const tabs=(info.tabs||[]).map(a=>{const g=new T.Group(),k=new T.Mesh(new T.CylinderGeometry(.0042,.0042,.030,10),blk),w=new T.Mesh(new T.BoxGeometry(.010,.022,.002),web);k.position.set(0,-.012,.006);k.rotation.z=.5;g.add(k,w);hw.add(g);return{a:a*3,g}});
  const va=V(0,0,0),vb=V(0,0,0),vd=V(0,0,0),UP=V(0,1,0);
  function rig(t,w){tabs.forEach(({a,g})=>{vd.fromArray(nor,a);g.position.fromArray(pos,a).addScaledVector(vd,.004);g.quaternion.setFromUnitVectors(va.set(0,0,1),vd)});guys.forEach((g,i)=>{va.fromArray(pos,g.a);vd.fromArray(nor,g.a);vb.copy(va).addScaledVector(vd,.004);const o=vd.clone();vd.copy(g.e).sub(vb);const L=vd.length();vd.normalize();const s=vb.clone();s.addScaledVector(vd,.03);
    g.lp.position.copy(vb).add(s).multiplyScalar(.5);g.lp.scale.set(1,vb.distanceTo(s),1);g.lp.quaternion.setFromUnitVectors(UP,vd);
    const wob=Math.sin(t*41+i*2)*.0012*w;g.m.position.copy(s).add(g.e).multiplyScalar(.5);g.m.position.y+=wob;g.m.scale.set(1,s.distanceTo(g.e),1);g.m.quaternion.setFromUnitVectors(UP,vd);g.tb.position.copy(s).lerp(g.e,.28);g.tb.position.y+=wob;g.tb.quaternion.copy(g.m.quaternion)})}

  const rides=[],pegs=[];
  if(LIFT){const k=hw.children,near=(x,y,z)=>{let b=0,m=9;for(let i=0;i<nv;i++){const d=Math.hypot(mean[i*3]-x,mean[i*3+1]-y,mean[i*3+2]-z);if(d<m){m=d;b=i}}return b*3};
    info.corners.forEach((c,i)=>{const o=hA+i*7;pegs.push(k[o],k[o+1]);k[o+5].visible=k[o+6].visible=false;for(const m of k.slice(o+2,o+5))rides.push({m,h:m.position.clone(),v:near(...c)})});
    info.stakes.forEach((c,i)=>{const o=hB+i*5;pegs.push(k[o],k[o+1]);for(const m of k.slice(o+2,o+5))rides.push({m,h:m.position.clone(),v:near(...c)})});
    for(let o=hC;o<hD;o+=5)pegs.push(k[o],k[o+1])}
  function fittings(t){for(const{m,h,v}of rides)m.position.set(h.x+pos[v]-calm0[v],h.y+pos[v+1]-calm0[v+1],h.z+pos[v+2]-calm0[v+2]);
    const r=sst(1,34,Lf);guys.forEach((g,i)=>{va.fromArray(pos,g.a);const L=Math.hypot(calm0[g.a]-g.p.x,calm0[g.a+1]-g.p.y,calm0[g.a+2]-g.p.z);vb.copy(va);vb.y-=L*lerp(.97,XP?.04:.45,r);vb.x+=Math.sin(t*1.7+i)*.09;vb.z+=Math.cos(t*1.3+i*2)*.07;g.e.lerpVectors(g.p,vb,r);if(r>0&&r<1){va.sub(g.e);const d=va.length();g.e.addScaledVector(va,(d-L)/d*r)}});
    guys.forEach(g=>{const v=Lf<(XP?36:104);g.m.visible=g.tb.visible=g.lp.visible=v});const q=1-sst(.42,.30,U.front.value);pegs.forEach(m=>m.scale.setScalar(Math.max(q,1e-4)))}
  const calm0=new Float32Array(mean);if(LIFT)for(let k=0;k<K;k++)for(let i=0;i<nv*3;i++)calm0[i]+=calm[k]*cs*modesF[k*nv*3+i];
  hw.traverse(o=>o.layers.set(1));
  /* ---------- Test 2 ---------- */
  PART=2;let inn=null;if(INNER){if(!LIFT)fly.visible=caster.visible=hw.visible=false;inTent.visible=false;PUSH=LIFT;inn=mod.buildInner({T,patch,v3,scene,U,SUN,env:{sunC},NOISE,data:D2,phone});PUSH=false}
  let mat=null;if(XP){D4.info.lamps=D2.info.lamps;mat=mod.buildInner({T,patch,v3,scene,U,SUN,env:{sunC},NOISE,data:D4,phone});mat.show(9);const hx=D3.B('hX');inn.group.traverse(o=>{const g=o.geometry;if(g&&g.attributes.aK&&g.attributes.position.count===hx.length){const x=g.index.array,y=[];for(let i=0;i<x.length;i+=3)if(!hx[x[i]])y.push(x[i],x[i+1],x[i+2]);g.setIndex(y)}})}
  /* studio light for the end: a big soft source up front, off until the white arrives */
  const key_=LIFT?new T.PointLight(0xffffff,0,0,0):null,dome=LIFT?new T.HemisphereLight(0xffffff,0xe9e6e1,0):null;if(LIFT){key_.position.set(-3.2,4.6,4.4);key_.layers.enable(1);dome.layers.enable(1);scene.add(key_,dome)}
  sun.layers.enable(1);
  if(on('order')){const f=(o,k)=>o&&o.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.renderOrder=k});f(fly,-4);f(hw,-4);f(inn?.group,-3);f(mat?.group,-3);f(inTent,-3);for(const o of stat)o.renderOrder=o===ground?0:o.isInstancedMesh?-1:-2}

  /* ---------- snow in the air ---------- */
  const NS=MDW?(phone?260:420):phone?3000:5200;let snowM;const flakeS=new T.Scene();
  {const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const s=new Float32Array(NS*4);for(let i=0;i<NS*4;i++)s[i]=Math.random();g.setAttribute('sd',new T.InstancedBufferAttribute(s,4));g.instanceCount=NS;
   snowM=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,uniforms:{...U,off:{value:new T.Vector3()},vel:{value:new T.Vector3(1,-1,.5)},amt:{value:.3},px:{value:1}},
    vertexShader:`attribute vec4 sd;uniform float time,amt,px;uniform vec3 off,vel,lampC;varying vec2 q;varying float a;varying vec3 gl;
     bool hid(vec3 c,vec3 p){if(p.y<.04)return true;vec3 r=vec3(1.02,1.13,.86);vec3 a=c/r,d=p/r-a;float A=dot(d,d),B=dot(a,d),C=dot(a,a)-1.,D=B*B-A*C;if(D<0.)return false;float t=(-B-sqrt(D))/A;return t>0.&&t<1.;}
     void main(){q=position.xy;vec3 bx=vec3(9.,5.,9.);vec3 p=sd.xyz*bx+off*(.75+.5*sd.w)+vec3(sin(time*1.3+sd.x*40.),0.,cos(time*1.1+sd.y*40.))*.09;vec3 c=cameraPosition;p=mod(p-c+bx*.5,bx)-bx*.5+c;
      vec4 v=viewMatrix*vec4(p,1.);vec3 vv=(viewMatrix*vec4(vel,0.)).xyz;float d=-v.z;float r=mix(${MDW?'.0010,.0024':'.0012,.0036'},pow(sd.w,3.));float mr=d*px*.62;float al=min(1.,r/mr);r=max(r,mr);
      vec2 dir=normalize(vv.xy+1e-4);float st=length(vv.xy)*.0024;v.xy+=dir*(q.y*(r+st))+vec2(-dir.y,dir.x)*q.x*r;
      a=al*.85*r/(r+st*.16)*smoothstep(.15,.7,d)*smoothstep(4.6,3.,length(p-c))*step(fract(sd.w*7.31+sd.x),amt);gl_Position=projectionMatrix*v;gl=lampC*${v3(S.TR)}*.30/(.35+dot(p-vec3(0.,.5,0.),p-vec3(0.,.5,0.))*1.6);if(a<.004||hid(c,p))gl_Position=vec4(2.);}`,
    fragmentShader:`varying vec2 q;varying float a;varying vec3 gl;uniform float night;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(mix(${MDW?'vec3(1.,.86,.62)':'vec3(.86,.88,.92)'},vec3(.36,.42,.54),night)+gl,a*(1.-r)*1.35);}`});
   const m=new T.Mesh(g,snowM);m.frustumCulled=false;flakeS.add(m);}
  /* spindrift running low over the ground */
  let drift;
  if(!MDW){const n=phone?26:44,g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2,6,1));const s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=Math.random();g.setAttribute('sd',new T.InstancedBufferAttribute(s,4));g.instanceCount=n;
   drift=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{...U,adv:{value:0}},
    vertexShader:`attribute vec4 sd;uniform float time,wind,adv;varying vec2 q;varying float a,s;void main(){q=position.xy;s=sd.w;vec3 wd=vec3(.88,0.,.47),sdw=vec3(-.47,0.,.88);float L=16.;float al=mod(sd.x*L+adv*(.8+.5*sd.y),L)-L*.5;float ac=(sd.z-.5)*13.;
      vec3 p=wd*al+sdw*ac;float cl=smoothstep(1.0,2.2,length(p.xz));p.y=.10+.13*sd.y+.05*sin(al*2.+sd.x*20.);p+=wd*q.x*(1.0+sd.w)+vec3(0.,1.,0.)*q.y*(.10+.12*sd.y);
      a=smoothstep(-L*.5,-L*.3,al)*smoothstep(L*.5,L*.3,al)*cl;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 q;varying float a,s;uniform float time,wind,sharpP;uniform vec3 envT;${NOISE}void main(){float n=fb(vec2(q.x*2.6-time*(1.+wind*3.)+s*30.,q.y*2.2+s*9.));float e=(1.-q.x*q.x)*(1.-q.y*q.y);gl_FragColor=vec4(vec3(.74,.77,.82),smoothstep(.30,.85,n)*e*e*a*smoothstep(.25,1.,wind)*.42);gl_FragColor.rgb*=envT;if(sharpP>.5)gl_FragColor.rgb*=gl_FragColor.a;}`});
   const m=new T.Mesh(g,drift);m.frustumCulled=false;m.renderOrder=4;m.layers.enable(1);scene.add(m);}

  /* ---------- post : one full-resolution layer (tent, rocks, meadow) over one blurred picture of everything behind ---------- */
  const HF={type:T.HalfFloatType};
  const sharp=new T.WebGLRenderTarget(4,4,{...HF,samples:on('edges')?2:4}),b1=new T.WebGLRenderTarget(4,4,{...HF,depthBuffer:false}),b2=b1.clone();
  const fs=(u,f)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
  const LAY=`uniform sampler2D st;uniform float top;vec4 lay(vec2 v){return v.y<top?texture2D(st,vec2(v.x,v.y/top)):vec4(0.);}`;
  const cu={st:{value:sharp.texture},top:{value:1},iv:skyU.iv,ip:skyU.ip,view:{value:X.view||null},warm:{value:X.warm||null},open:{value:0},storm:U.storm,night:U.night,envT:U.envT,fogc:skyU.fogc,front:U.front,white:U.white,cov:U.cov,up:U.up,nz:U.nz};
  const COMP=LAY+WH+`
    /* the whole blurred surroundings are one small image, so there is no second scene to draw and nothing to blur */
    uniform mat4 iv,ip;uniform sampler2D view,warm;uniform float storm,night,open;float hj(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}uniform vec3 envT,fogc;
    vec4 smooth4(vec2 u){vec2 z=vec2(textureSize(view,0)),p=u*z-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/z,b=(i+1.5+w3/g1)/z;
      return (textureLod(view,a,0.)*g0.x+textureLod(view,vec2(b.x,a.y),0.)*g1.x)*g0.y+(textureLod(view,vec2(a.x,b.y),0.)*g0.x+textureLod(view,b,0.)*g1.x)*g1.y;}
    float wmsk;vec3 bgAt(vec2 v){vec4 q=ip*vec4(v*2.-1.,1.,1.);vec3 d=normalize((iv*vec4(q.xyz/q.w,0.)).xyz);float el=asin(d.y)*57.29578;wmsk=0.;${LIFT?`if(front<1.6){vec2 dn=d.xz*2.4+vec2(d.y*5.,-d.y*3.);float rho,nn=wn(dn);if(d.y<-.002){vec2 p=iv[3].xz+d.xz*(iv[3].y/-d.y);float r=length(p);rho=.7*r/(r+3.)+mix(wn(p*.75)*(.25+.75*smoothstep(1.,5.,r)),nn,smoothstep(7.,24.,r));}else rho=.7+.0125*el+nn;wmsk=smoothstep(-.035,.045,rho-front);if(wmsk>.998)return vec3(1.);}`:''}

      vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5,(40.-el)/65.);vec3 c;float wm;
      #define LIN(e) (pow(e,vec3(2.2))/(1.-min(pow(e,vec3(2.2)),vec3(.985))))
      if(open<.03){c=LIN(smooth4(uv).rgb);wm=textureLod(warm,uv,0.).r;}
      else{ /* closer to the tent the same lens gives a wider disc: gather it over the baked one, in linear light */
        float j=hj(gl_FragCoord.xy)*6.2832,W=0.;c=vec3(0.);wm=0.;vec2 k=open*vec2(1./360./max(.4,cos(radians(el))),1./65.);
        for(int i=0;i<26;i++){float f=sqrt((float(i)+.5)/26.),a=float(i)*2.39996+j*.35;vec2 p=uv+vec2(cos(a),sin(a))*f*k;p.y=clamp(p.y,.001,.999);vec3 q=LIN(textureLod(view,p,0.).rgb);float w=1.+1.4*smoothstep(.5,1.8,q.r);c+=q*w;wm+=textureLod(warm,p,0.).r*w;W+=w;}c/=W;wm/=W;}
      c=mix(c,fogc,clamp(storm*(.50+.45*smoothstep(34.,-2.,el))*.95,0.,.95));
      wm*=1.-storm;c*=mix(envT,mix(vec3(1.),${v3(S.dusk)},night),wm);
      return c;}
    vec3 comp(vec2 v){vec4 s=lay(v);if(s.a>.997)return s.rgb;return bgAt(v)*(1.-s.a)+s.rgb;}`;
  const mP=fs(cu,COMP+`void main(){vec3 s=comp(v);s=(s.r>=0.&&s.g>=0.&&s.b>=0.)?min(s,vec3(6.)):vec3(0.);gl_FragColor=vec4(max(s-.72,0.)*.9+s*.05,1.);}`);
  const mB=fs({t:{value:null},d:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i),g=exp(-f*f/18.);c+=texture2D(t,v+d*f).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`);
  const mF=fs({...cu,b:{value:b1.texture},time:U.time,ex:{value:1},r:{value:new T.Vector2()}},COMP+`uniform sampler2D b;uniform float time,ex;uniform vec2 r;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    vec3 grade(vec3 c){if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(.05);float wk=${LIFT?'1.-white':'1.'};
     c+=texture2D(b,v).rgb*mix(.20,.42,night)*wk;vec2 q=v-.5;c*=1.-dot(q,q)*mix(.62,.85,night)*wk;c*=ex;
     {float m=max(c.r,max(c.g,c.b)),lm=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(lm),smoothstep(.5,4.,m)*.30);}
     c=aces(clamp(c,0.,400.));float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.08),0.);c=mix(c,mix(c*vec3(.955,.995,1.05),c*vec3(1.045,1.,.93),smoothstep(.12,.8,l)),wk);return pow(c,vec3(1./2.2));}
    void main(){vec2 p=1./r;vec4 s0=lay(v);wmsk=0.;vec3 bg=s0.a>.997?vec3(0.):bgAt(v),c=bg*(1.-s0.a)+s0.rgb,sd=vec3(0.);
     if(s0.a>.5){vec4 bl=lay(v+vec2(p.x,0.))+lay(v-vec2(p.x,0.))+lay(v+vec2(0.,p.y))+lay(v-vec2(0.,p.y));if(bl.a>3.9){sd=clamp(s0.rgb-bl.rgb*.25,-.15,.15)*${on('res')?'.62':'.38'};c=max(c+sd,0.);}}
     c=grade(c);
     ${LIFT?`if(front<1.6){vec3 B=wmsk>.998?vec3(1.):mix(grade(bg),vec3(1.),wmsk),F=s0.a>.004?grade(max(s0.rgb/s0.a+sd,0.)):vec3(0.);c=mix(c,F*s0.a+B*(1.-s0.a),(1.-smoothstep(1.25,1.6,front)));}`:''}
     c+=(h(gl_FragCoord.xy+fract(time*7.)*300.)-.5)*${LIFT?'mix(.026,.007,white)*step(c.r,.9995)':'.026'};gl_FragColor=vec4(c,1.);}`);
  const pq=new T.Mesh(new T.PlaneGeometry(2,2),mF);pq.frustumCulled=false;const pS=new T.Scene();pS.add(pq);const pc=new T.Camera();
  const camS=new T.PerspectiveCamera();camS.layers.set(1);

  /* ---------- camera ---------- */
  const ctl=new OrbitControls(cam,R.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.06,rotateSpeed:.55,zoomSpeed:.7,enablePan:false});
  const bare=()=>ST&&ST!=='build'?U.cut.value<-1.5:LIFT?sp>.5:INNER,XV=XP&&(k=>{const c=W/Hh<1?1.75:.75,i=W/Hh<1?1.05:0;return{ridge:S.views.ridge,door:[[-1.75,YC+c+.80,4.1],[0,YC+c+.50,0]],fabric:[[1.25,YI+i+.98,3.9],[.05,YI+i+.46,0]],corner:[[-1.75,YS+.85,2.7],[-.30,YS+.02,.12]]}[k]}),VW=new Proxy({},{get:(_,k)=>bare()?XV?XV(k):(D2.info.views||S.views)[k]:S.views[k]});let now_='ridge',rk=1;const base=new T.Vector3(),ax=new T.Spherical();
  /* each view keeps its own height: [closest, furthest] as a share of its distance, and how far round it turns */
  const LIM={ridge:[.50,1.18,Infinity],door:[.72,1.5,Infinity],fabric:[.6,1.3,.6],corner:[.6,1.4,.75]};
  function lock(k,t,e){const s=new T.Spherical().setFromVector3(e.clone().sub(t)),[a,b,z]=LIM[k];ctl.minPolarAngle=ctl.maxPolarAngle=s.phi;ctl.minDistance=s.radius*a;ctl.maxDistance=s.radius*b;ctl.minAzimuthAngle=s.theta-z;ctl.maxAzimuthAngle=s.theta+z}
  let lastW=0,lastH=0,Fr=6.3,FW=4,FH=4,sw=0,sh=0,W=2,Hh=2,fly_=null,dpr=Math.min(devicePixelRatio||1,phone?3:2),ps=on('res')?Math.min(dpr,2):dpr;
  const fit=(p,t,k)=>{const d=p.clone().sub(t),a=W/Hh;const f=k==='ridge'?clamp(1.5/a,1,1.62):!bare()&&k==='door'?(a>=1?1.24:clamp(1.2/a,1,1.45)):clamp(1/a,1,1.25);return t.clone().addScaledVector(d,f)};
  function go(k,snap){now_=k;document.documentElement.classList.toggle('close',k!=='ridge');const[p,t]=VW[k].map(a=>V(...a));if(!bare()&&k==='door'&&W/Hh>=1){p.y-=.15;t.y-=.15}const e=fit(p,t,k);if(k==='ridge'&&W/Hh<1)t.y=.62;t.y+=0;document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));
    if(snap||still){cam.position.copy(e);ctl.target.copy(t);lock(k,t,e);ctl.update();base.copy(cam.position);fly_=null;return}
    if(LIFT)cam.position.copy(base);const s=new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)),q=new T.Spherical().setFromVector3(e.clone().sub(t));let d=q.theta-s.theta;d-=Math.round(d/6.28318)*6.28318;fly_={t:0,s,q,d,a:ctl.target.clone(),b:t,k,e}}
  $('views').addEventListener('click',e=>{const k=e.target.dataset?.v;if(k)go(k)});
  ctl.addEventListener('start',()=>{if(fly_){const{k,b,e}=fly_;fly_=null;lock(k,b,e);ctl.target.copy(b)}});
  $('c').addEventListener('keydown',e=>{if(LIFT){if(!/^Arrow(Left|Right)$/.test(e.key))return;cam.position.copy(base)}const s=new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));const k={ArrowLeft:['theta',-.12],ArrowRight:['theta',.12],ArrowUp:['radius',-.3],ArrowDown:['radius',.3],'+':['radius',-.3],'=':['radius',-.3],'-':['radius',.3]}[e.key];if(!k||fly_)return;e.preventDefault();s[k[0]]+=k[1];cam.position.copy(ctl.target).add(V().setFromSpherical(s));base.copy(cam.position)});
  /* scroll drives the story; sideways drags still turn the tent, two fingers still zoom */
  if(LIFT){ctl.enableZoom=false;R.domElement.style.touchAction='pan-y';addEventListener('touchstart',e=>{ctl.enableZoom=e.touches.length>1},{capture:true,passive:true});addEventListener('touchend',e=>{if(e.touches.length<2)ctl.enableZoom=false},{capture:true,passive:true})}
  const scr=()=>{const e=document.scrollingElement;return clamp(e.scrollTop/Math.max(1,e.scrollHeight-innerHeight),0,1)};let force=null,ph='';
  let G=0,hold=1,orb=0,bareC=false;const capt=ST?[...document.querySelectorAll('#caps>*')]:[];
  /* G is how far down the page we are; sp drives the shared fade, which some styles run backwards */
  function story(dt){if(!LIFT)return;const g=force??scr();
    if(ST){G=still||force!=null?g:G+(g-G)*(1-Math.exp(-dt*7));if(Math.abs(g-G)<2e-5)G=g;sp=ST==='build'?1-clamp((G-.38)/.60,0,1):ST==='drawing'?1-clamp((G-.60)/.38,0,1):0}
    else if(XP){G=still||force!=null?g:G+(g-G)*(1-Math.exp(-dt*7));if(Math.abs(g-G)<2e-5)G=g;const LP=.20;sp=clamp((G-LP)/(1-LP),0,1);lm=lmT=150*clamp((G-.008)/(LP-.018),0,1)}
    else{sp=still||force!=null?g:sp+(g-sp)*(1-Math.exp(-dt*7));if(Math.abs(g-sp)<2e-5)sp=g;G=sp}
    hold=1-sst(.80,.965,G);                                      // 1 moving, 0 still
    Lf=sst(0,.05,sp)*2+clamp((sp-.03)/.70,0,1)*(LN+2);U.cov.value=sst(14,60,Lf);U.gone.value=1-.72*sst(30,125,Lf);U.push.value=.022*(1-sst(10,46,Lf))+.05*(1-sst(0,16,Lf));U.front.value=sp<.18?9:lerp(1.12,-.10,sst(.18,.90,sp)*.35+.65*clamp((sp-.18)/.72,0,1));U.white.value=sst(.46,.92,sp);
    if(ST){const n=capt.length;capt.forEach((c,i)=>{const[a,b]=c.dataset.r.split(' ').map(Number),o=sst(a,a+.035,G)*(1-sst(b-.035,b,G));c.style.opacity=o;c.style.visibility=o>.01?'visible':'hidden'});
      if(ST==='build'){U.pol.value=G>.24?9:lerp(-.2,1.45,sst(.0,.20,G));U.bld.value=G>.38?9:lerp(-.2,1.42,sst(.15,.375,G));bareC=G<.50;U.shd.value=sst(.16,.34,G)}
      if(ST!=='build'){Lf=0;U.cov.value=0;U.gone.value=1;U.push.value=.072;bareC=false}
      if(ST==='drawing'){U.bp.value=lerp(-2.6,2.6,rise(.14,.56,G));if(G>.58)U.bp.value=9;U.shd.value=sst(-1.2,1.4,U.bp.value)}
      if(ST==='weather'){const w=G<.42?lerp(6,S.maxWind,sst(.05,.36,G)):lerp(S.maxWind,14,sst(.44,.62,G));target=Math.round(w*hold);const l=Math.round(150*sst(.62,.80,G)/5)*5;if(l!==lmT){lmT=l;lui()}const k=G>.90?2:1;if(k!==kind){kind=k;lui()}ui();orb=1.25*G}
      if(ST==='slice'){U.cut.value=G<.06?9:G<.5?lerp(1.75,-.02,rise(.06,.36,G)):lerp(-.02,-1.75,rise(.64,.94,G));U.cov.value=sst(1.2,-1.4,U.cut.value);U.push.value=.072*sst(-1.75,-1.2,U.cut.value);if(G>.945)U.cut.value=-9;orb=.62*sst(.0,.95,G);bareC=G>.9}
      if(ST==='tour'){U.cut.value=G<.44?9:lerp(1.9,-1.9,sst(.44,.56,G));if(G>.565)U.cut.value=-9;U.cov.value=sst(.44,.58,G);U.push.value=.072*(1-sst(.44,.56,G));bareC=G>.9}}
    fly.visible=caster.visible=Lf<LE&&U.cut.value>-5&&(ST!=='drawing'||true);hw.visible=!(ST&&U.cut.value<-5);for(const c of hw.children)if(c.userData.fly===undefined)c.userData.fly=!pegs.includes(c)&&c.visible;const v=Lf<LE;for(const c of hw.children)if(c.userData.fly)c.visible=v;
    if(G>.06&&G<.94&&now_!=='ridge')go('ridge');rk+=((now_==='ridge')-rk)*(1-Math.exp(-dt*3));if(force!=null)rk=now_==='ridge'?1:0;
    const h=document.documentElement,q=(G<.05?'a':G>.95?'c':'b')+(U.front.value<(ST?.80:XP?(W/Hh<1?.955:.91):.925)?'t':'')+(U.front.value<.33?'n':U.front.value<.80?'m':'')+((ST?bareC:sp>.6)?'i':'');if(q!==ph){ph=q;h.classList.toggle('at0',q[0]==='a');h.classList.toggle('at1',q[0]==='c');h.classList.toggle('wt',q.includes('t'));h.classList.toggle('wn',q.includes('n'));h.classList.toggle('mid',q.includes('m'));const br=q.includes('i');h.classList.toggle('bare',br);if(ST==='tour'||ST==='drawing')return;for(const[k,n]of XP?[['door',br?'Cover':'Door'],['fabric',br?'Inner':'Fabric'],['corner',br?'Groundsheet':'Corner']]:[['fabric',br?'Joint':'Fabric']])document.querySelector(`[data-v=${k}]`).textContent=n}
    h.style.setProperty('--st',sst(XP?.89:.93,XP?1.02:1.06,U.front.value).toFixed(3));h.style.setProperty('--sh',(sst(.45,.85,U.front.value)).toFixed(3))}
  /* the inner and the groundsheet follow the cover up, each a little later and not as far */
  function stack(dt){if(!XP)return;const n=W/Hh<1,c=(n?{door:1.75,fabric:2.6,corner:1.9}:{door:.75,fabric:.85,corner:1.0})[now_]||0,i=(n?{fabric:1.05,corner:1.6}:{corner:.85})[now_]||0,k=force!=null?1:1-Math.exp(-dt*3.2);gapC+=((sp>.5?c:0)-gapC)*k;gapI+=((sp>.5?i:0)-gapI)*k;const f=still?0:hold*sst(.45,.8,sp);U.up.value=inn.group.position.y=YI*rise(.13,.74,sp)+gapI+f*.010*Math.sin(t*.8-.9);mat.group.position.y=-.302+YS*(1-Math.exp(-YI*rise(.13,.74,sp)/YS*1.15))/(1-Math.exp(-YI/YS*1.15))+f*.008*Math.sin(t*.8-1.8);mat.group.visible=sp>.24}
  const tags=XP?[...document.querySelectorAll('#tags>*')]:[],tp=new T.Vector3(),rt_=new T.Vector3();
  const dims=ST==='drawing'?[...document.querySelectorAll('#dims>*')]:[],da_=new T.Vector3(),db_=new T.Vector3();
  function measure(){const o=(1-sst(.52,.60,G))*sst(0,1,1);$('dims').style.opacity=o;$('dims').style.visibility=o>.01?'visible':'hidden';if(o<.01)return;const L=info.corners,x0=Math.min(...L.map(c=>c[0])),x1=Math.max(...L.map(c=>c[0])),z1=Math.max(...L.map(c=>c[2]));const F_=D2.info.clear?[D2.info.clear[0],D2.info.clear[2]]:D2.info.foot?[-D2.info.foot[0],D2.info.foot[0]]:[-1.05,1.05];let my=0,mx=0;for(let i=0;i<nv;i++)if(mean[i*3+1]>my){my=mean[i*3+1];mx=mean[i*3]}
    [[F_[0],.02,z1+.50,F_[1],.02,z1+.50],[x1+.72,.02,0,x1+.72,my,0]].forEach((q,i)=>{da_.set(q[0],q[1],q[2]).project(cam);db_.set(q[3],q[4],q[5]).project(cam);const ax=(da_.x*.5+.5)*W,ay=(-da_.y*.5+.5)*Hh,bx=(db_.x*.5+.5)*W,by=(-db_.y*.5+.5)*Hh,l=Math.hypot(bx-ax,by-ay),d=dims[i];d.style.width=l+'px';d.style.transform=`translate(${ax}px,${ay}px) rotate(${Math.atan2(by-ay,bx-ax)}rad)`;d.firstChild.style.transform=i?'translate(-50%,-50%) rotate(90deg)':'translate(-50%,-50%)'})}
  function label(){if(ST==='drawing')measure();if(!XP)return;const o=sst(.84,.95,sp)*rk,n=W/Hh<1;$('tags').style.opacity=o;$('tags').style.visibility=o>.01?'visible':'hidden';if(o<.01)return;rt_.setFromMatrixColumn(cam.matrixWorld,0);
    [[YC,n?1.0:.50],[YI,n?.86:.42],[YS,n?-.18:.0]].forEach(([y,dy],i)=>{if(!n&&W<900)tags[i].classList.add('sm');tp.set(0,y+dy,0).addScaledVector(rt_,n?0:i===2?1.34:1.30).project(cam);const x=n?W-16:Math.min((tp.x*.5+.5)*W,W-20-tags[i].offsetWidth),Y=(-tp.y*.5+.5)*Hh;tags[i].style.transform=`translate(${x.toFixed(1)}px,${Y.toFixed(1)}px)`+(n?' translateX(-100%)':'')})}
  /* the close-up tour: stops along the way, the camera drifts between them on a curve */
  const STOP=()=>{const o=S.views,i=D2.info.views||S.views,F=(k,v)=>{const[p,t]=v[k].map(a=>V(...a));return[fit(p,t,k),t]};const r=F('ridge',o),r2=F('ridge',i);if(W/Hh<1)r[1].y=r2[1].y=.62;return[[0,r],[.17,F('fabric',o)],[.25,F('fabric',o)],[.36,F('corner',o)],[.43,F('corner',o)],[.55,F('door',i)],[.64,F('door',i)],[.75,F('fabric',i)],[.84,F('fabric',i)],[.97,r2],[1.01,r2]]};let stops=null,sW=0;
  function tour(){if(!stops||sW!==W/Hh){sW=W/Hh;stops=STOP()}let i=0;while(i<stops.length-2&&stops[i+1][0]<=G)i++;const[a,A]=stops[i],[b,B]=stops[i+1],k=rise(0,1,(G-a)/(b-a)),q=ax.setFromVector3(base.clone().sub(ctl.target)).theta-new T.Spherical().setFromVector3(V(...S.views.ridge[0]).sub(V(...S.views.ridge[1]))).theta;
    const s0=new T.Spherical().setFromVector3(A[0].clone().sub(A[1])),s1=new T.Spherical().setFromVector3(B[0].clone().sub(B[1]));let d=s1.theta-s0.theta;d-=Math.round(d/6.28318)*6.28318;
    const lift=Math.sin(k*Math.PI)*Math.min(1.2,A[1].distanceTo(B[1])*.8);tg_.lerpVectors(A[1],B[1],k);const sr=new T.Spherical(Math.exp(lerp(Math.log(s0.radius),Math.log(s1.radius),k))+lift,lerp(s0.phi,s1.phi,k),s0.theta+d*k+q*(1-.6*sst(3.5,1.2,lerp(s0.radius,s1.radius,k))));cam.position.copy(tg_).add(V().setFromSpherical(sr))}
  function frame(){if(!LIFT)return;base.copy(cam.position);if(ST==='tour')return tour();if(ST&&ST!=='build'){const e=ST==='drawing'?sp*rk:0;ax.setFromVector3(cam.position.sub(ctl.target));ax.theta+=orb*rk-.30*e;ax.radius*=1+.06*e;tg_.copy(ctl.target);tg_.y-=.12*e;if(W/Hh>1.2){const c=Math.cos(ax.theta),q=Math.sin(ax.theta);tg_.x-=c*.30*e;tg_.z+=q*.30*e}cam.position.copy(tg_).add(V().setFromSpherical(ax));return}const e=sst(.10,.95,sp)*rk;ax.setFromVector3(cam.position.sub(ctl.target));ax.radius*=XP?1+(W/Hh<1?.02:.20)*e:1-.20*e*(W/Hh<1?.8:1);if(XP)ax.phi-=.17*e;ax.theta+=(S.turn??-.42)*e;tg_.copy(ctl.target);tg_.y+=XP?(W/Hh<1?.16:.42)*e:-(W/Hh<1?.18:.34)*e;if(W/Hh>1.2){const c=Math.cos(ax.theta),q=Math.sin(ax.theta);const k=XP?.30:.52;tg_.x-=c*k*e;tg_.z+=q*k*e;if(XP&&bare()){tg_.x-=c*.42*(1-rk);tg_.z+=q*.42*(1-rk)}}else if(XP&&W/Hh<1){tg_.x+=Math.cos(ax.theta)*.20*e;tg_.z-=Math.sin(ax.theta)*.20*e}cam.position.copy(tg_).add(V().setFromSpherical(ax))}
  const tg_=new T.Vector3();
  function size(){W=innerWidth;Hh=innerHeight;if(LIFT&&phone&&W===lastW&&Math.abs(Hh-lastH)<130)Hh=Math.max(Hh,lastH);lastW=W;lastH=Hh;if(LIFT)R.domElement.style.height=Hh+'px';
    const cap=Math.sqrt((phone?(on('res')?1.45e6:3.0e6):on('res')?2.6e6:5.6e6)/(W*Hh)),p=Math.min(ps,cap);R.setPixelRatio(p);R.setSize(W,Hh,false);const w=Math.floor(W*p),h=Math.floor(Hh*p);FW=w;FH=h;sw=sh=0;
    b1.setSize(W>>2,Hh>>2);b2.setSize(W>>2,Hh>>2);
    mF.uniforms.r.value.set(w,h);{const[p,t]=VW.ridge.map(a=>V(...a));const e=fit(p,t,'ridge');Fr=Math.hypot(e.x,e.z)}cam.aspect=W/Hh;cam.fov=W/Hh<1?44:32;cam.updateProjectionMatrix();snowM.uniforms.px.value=2*Math.tan(cam.fov*Math.PI/360)/h}
  addEventListener('pagehide',()=>{R.setAnimationLoop(null);R.dispose();R.forceContextLoss()});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  addEventListener('resize',size);size();go(Q.get('v')||'ridge',true);

  /* ---------- wind ---------- */
  let target=+(Q.get('w')||S.wind),kmh=target;
  const says=MDW?k=>k<3?'Still evening air':k<10?'Light air, grass barely moving':k<20?'Gentle breeze through the grass':k<30?'Steady breeze, flowers bending':k<41?'Fresh wind, fabric snapping':'Strong gusts, everything leaning':k=>k<3?'Dead calm':k<12?'Light air, clear valley':k<26?'Steady breeze, dry snow':k<40?'Fresh wind, spindrift moving':k<51?'Strong wind, visibility dropping':'Near gale, blowing snow';
  $('w').max=S.maxWind;const ui=()=>{$('w').value=target;$('w').style.setProperty('--p',target/S.maxWind*100+'%');$('wn').textContent=target;$('wt').textContent=says(target)};
  $('w').addEventListener('input',e=>{target=+e.target.value;ui()});ui();
  let lmT=+(Q.get('l')??S.lumens),lm=lmT,kind=+(Q.get('k')||1);const kw=new T.Vector3(kind===0,kind===1,kind===2),lc3=[[1,.70,.40],[.90,.95,1],[1,.58,.24]].map(a=>V(...a)),lk=[1.0,1.15,1.25],tmp=V(0,0,0);
  const lui=()=>{$('l').value=lmT;$('l').style.setProperty('--p',lmT/150*100+'%');$('ln').textContent=lmT;document.querySelectorAll('#kinds button').forEach((b,i)=>b.setAttribute('aria-pressed',i===kind))};
  $('l').addEventListener('input',e=>{lmT=+e.target.value;lui()});$('kinds').addEventListener('click',e=>{const i=e.target.dataset?.k;if(i==null)return;kind=+i;if(lmT<40)lmT=120;lui()});lui();
  window.claude?.hot?.snapshot?.(()=>({s:S.id,w:target,l:lmT,k:kind}));const h0=window.claude?.hot?.data,hd=h0?.s===S.id?h0:null;if(hd?.w!=null&&!LIFT){target=kmh=hd.w;ui()}if(hd?.l!=null){lmT=lm=Math.min(150,hd.l);kind=hd.k|0;lui()}

  /* ---------- frame ---------- */
  let ready=0,avg=16,t=0,ct=3,last=0,fr=0,slow=0,seen=0;const off=snowM.uniforms.off.value,vel=snowM.uniforms.vel.value;
  function step(dt){
    story(dt);t+=dt;stack(dt);kmh+=(target-kmh)*(1-Math.exp(-dt*1.6));const kh=kmh*hold,w=kh/60;const st=MDW?0:sst(.52,1.02,w);
    U.time.value=t;U.wind.value=w*1.2;U.storm.value=st;
    lm+=(lmT-lm)*(1-Math.exp(-dt*2.2));const lk_=LIFT?1-sst(.42,.80,sp):1,lm_=lm*lk_,nt=sst(0,110,lm_),wh=U.white.value;U.night.value=nt;U.envT.value.set(lerp(1,.125,nt),lerp(1,.165,nt),lerp(1,.25,nt));
    tmp.set(kind===0,kind===1,kind===2);kw.lerp(tmp,1-Math.exp(-dt*3.5));U.lampW.value.copy(kw);if(LIFT){const m=(envAvg[0]+envAvg[1]+envAvg[2])/3,e=U.envT.value;e.set(lerp(e.x,Math.min(3,.62/envAvg[0]),wh),lerp(e.y,Math.min(3,.62/envAvg[1]),wh),lerp(e.z,Math.min(3,.62/envAvg[2]),wh));key_.intensity=wh*(S.key??(XP?1.9:1.5));dome.intensity=wh*(S.dome??(XP?.95:1.15))}const li=Math.pow(lm_/160,1.15)*.40;U.lampC.value.set(0,0,0);for(let i=0;i<3;i++)U.lampC.value.addScaledVector(lc3[i],kw.getComponent(i)*lk[i]*li);
    ct+=dt*(still?0:lerp(.55,1.3,sst(.1,.8,w)));if(INNER)inn.show(ST&&(U.bld.value<1.3||U.bp.value<5)?9:kind);if((LIFT&&Lf<LE&&((fr&1)===0||force!=null))||(!INNER&&(fr&1)===0)){cloth(ct,LIFT?kh*(1-(XP?.70:.55)*sst(4,40,Lf)):kmh);if(LIFT)fittings(t);rig(t,w)}else if(LIFT&&Lf>=LE)fittings(t)
    if(!still){vel.set(.88*(.4+kh/3.6*.62),MDW?.12*Math.sin(t*.7):-1.05+.35*w,.47*(.4+kh/3.6*.62));off.addScaledVector(vel,dt*(MDW?.27:1.2));if(drift)drift.uniforms.adv.value+=dt*(kh/3.6)*.55}
    snowM.uniforms.amt.value=(LIFT&&sp>.9?0:1)*(MDW?1:lerp(.05,.30,sst(.05,.5,w))+.7*st)*(LIFT?1-sst(.20,.42,sp):1);if(LIFT&&drift)U.wind.value*=1-sst(.20,.42,sp);
    const cl=MDW?1:.80+.20*Math.sin(t*.13)+.12*Math.sin(t*.31+1);sun.intensity=S.sunE*cl*(1-.88*st)*(1-nt)*(1-.6*nt)*(1-wh);sunC.setRGB(...S.sunC).multiplyScalar(sun.intensity);
    scene.environmentIntensity=lerp(1.0,.74,st);scene.fog.density=MDW?.0008:lerp(.0035,.046,st);const f=lerp(.38,.27,st);skyU.fogc.value.setRGB(f*.97,f,f*1.055);{const e=U.envT.value;scene.fog.color.setRGB(f*.97*e.x,f*e.y,f*1.055*e.z)}
    mF.uniforms.ex.value=lerp(lerp(lerp(S.ex[0],1.08,st),S.ex[1],nt),S.exW??1.0,wh);if(LIFT)scene.fog.density*=1-wh;
    if(LIFT)cam.position.copy(base);if(fly_){fly_.t=Math.min(1,fly_.t+dt/1.9);const e=fly_.t,k=e<.5?4*e**3:1-(-2*e+2)**3/2,s=new T.Spherical(lerp(fly_.s.radius,fly_.q.radius,k),lerp(fly_.s.phi,fly_.q.phi,k),fly_.s.theta+fly_.d*k);ctl.target.lerpVectors(fly_.a,fly_.b,k);cam.position.copy(ctl.target).add(V().setFromSpherical(s));if(e>=1){const q=fly_;fly_=null;ctl.target.copy(q.b);lock(q.k,q.b,cam.position.clone())}}
    if(!fly_)ctl.update();
    frame();cam.lookAt(LIFT?tg_:ctl.target);cam.updateMatrixWorld();label();U.camM.value.copy(cam.matrixWorld);U.focusD.value=clamp(Math.hypot(cam.position.x,cam.position.z),.6,14)-(cam.position.distanceTo(ctl.target)<2?.5:0);
  }
  const LIN=.34,cn=V(0,0,0);
  function topOf(){if(LIFT&&Lf>6&&Lf<LE||ST==='tour')return 1;let m=.12;for(let i=0;i<8;i++){cn.set(i&1?1.2:-1.2,i&2?1.32:0,i&4?1.2:-1.2).applyMatrix4(cam.matrixWorldInverse);if(cn.z>-.1)return 1;cn.applyMatrix4(cam.projectionMatrix);m=Math.max(m,cn.y)}
    return clamp((m+1)/2+.02,.3,1)}
  function pass(m,to){pq.material=m;R.setRenderTarget(to);R.render(pS,pc)}
  /* surroundings are drawn a quarter at a time while the camera rests, and the tent is drawn fresh over them every frame */
  const SPLIT=on('keep'),NT=4;let held=false,keep=null,kt=0,ktime=0,kw_=0,kh_=0,calmF=0;const mPrev=new T.Matrix4(),kcam=new T.PerspectiveCamera(),kv=new T.Vector4();let mK=null;
  let lift_=null;{const r0=R.shadowMap.render;R.shadowMap.render=(l,s,c)=>{lift_?.[0]();r0.call(R.shadowMap,l,s,c);lift_?.[1]()}}      // shadows always see the whole scene
  function around(){                                                 // returns true when the kept picture can be used
    const moving=mPrev.equals(cam.matrixWorld)?0:1;mPrev.copy(cam.matrixWorld);const k=U.front.value+U.night.value*7+U.lampC.value.x*31+U.lampW.value.x*3+U.lampW.value.y*5+U.up.value;const ch=Math.abs(k-around.k)>1e-3;around.k=k;
    calmF=moving||ch||bare_||kw_!==FW||kh_!==sh?0:calmF+1;kw_=FW;kh_=sh;if(!calmF){keep&&(keep.ok=false);kt=0;held=false;return false}
    if(!keep||keep.w!==FW||keep.h!==sh){keep?.a.dispose();keep?.b.dispose();keep?.t.dispose();const mk=(w,o)=>new T.WebGLRenderTarget(w,sh,{...HF,...o});const D=()=>new T.DepthTexture(1,1,T.UnsignedIntType);const tw=Math.ceil(FW/NT);
      keep={w:FW,h:sh,tw,ok:false,a:mk(FW,{depthTexture:D()}),b:mk(FW,{depthTexture:D()}),t:mk(tw,{samples:on('edges')?2:4,depthTexture:D()})};keep.t.resolveDepthBuffer=true;
      mK=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:null}},depthFunc:T.AlwaysDepth,depthTest:true,depthWrite:true,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t,d;void main(){gl_FragColor=texture2D(t,v);gl_FragDepth=texture2D(d,v).r;}'})}
    if(kt===0)ktime=U.time.value;const now=U.time.value;U.time.value=ktime;held=true;
    const dyn=[];scene.children.forEach(o=>{if(!stat.includes(o)&&!o.isLight){dyn.push([o,o.visible])}});
    dyn.forEach(([o])=>o.visible=false);lift_=[()=>dyn.forEach(([o,v])=>o.visible=v),()=>dyn.forEach(([o])=>o.visible=false)];
    const x=kt*keep.tw;kcam.copy(cam,false);kcam.layers.set(1);kcam.setViewOffset(FW,FH,x,FH-sh,keep.tw,sh);kcam.matrixAutoUpdate=false;kcam.matrixWorldAutoUpdate=false;kcam.matrixWorld.copy(cam.matrixWorld);kcam.matrixWorldInverse.copy(cam.matrixWorldInverse);
    turf?.(cam,U.focusD.value+4.1,[x/FW,(x+keep.tw)/FW]);
    R.setRenderTarget(keep.t);R.setClearColor(0,0);R.clear();R.render(scene,kcam);lift_=null;dyn.forEach(([o,v])=>o.visible=v);U.time.value=now;
    keep.b.viewport.set(x,0,keep.tw,sh);mK.uniforms.t.value=keep.t.texture;mK.uniforms.d.value=keep.t.depthTexture;pass(mK,keep.b);keep.b.viewport.set(0,0,FW,sh);
    if(++kt>=NT){kt=0;const t=keep.a;keep.a=keep.b;keep.b=t;keep.ok=true}
    if(!keep.ok){turf?.(cam,U.focusD.value+4.1,null,true);return false}
    return true}
  function draw(){
    if(fr===0||(sun.intensity>.02&&fr%(LIFT&&Lf>1&&sp<.93?2:6)===0))R.shadowMap.needsUpdate=true;fr++;
    if(LIFT&&on('skip')){const b=U.front.value<-.095&&U.white.value>.9995;if(b!==bare_){bare_=b;for(const o of stat)o.visible=!b;ground.visible=true;ground.material=b?ground.userData.lite:ground.userData.full}}
    skyU.iv.value.copy(cam.matrixWorld);skyU.ip.value.copy(cam.projectionMatrixInverse);R.setClearColor(0,0);if(!bare_&&!(SPLIT&&held))turf?.(cam,U.focusD.value+4.1);
    /* full-resolution pass, only as tall as it needs to be */
    const H=Math.min(FH,Math.ceil(topOf()*FH/32)*32);if(FW!==sw||H>sh||H<sh-96){sharp.setSize(FW,H);sw=FW;sh=H}
    camS.copy(cam,false);camS.layers.set(1);camS.setViewOffset(FW,FH,0,FH-sh,FW,sh);camS.matrixAutoUpdate=false;camS.matrixWorld.copy(cam.matrixWorld);camS.matrix.copy(cam.matrixWorld);camS.matrixWorldInverse.copy(cam.matrixWorldInverse);camS.matrixWorldAutoUpdate=false;cu.top.value=sh/FH;cu.open.value=LIN*clamp(Fr/U.focusD.value-1.06,0,1.9);
    U.sharpP.value=1;if(drift)drift.blendSrc=T.DstAlphaFactor;
    if(SPLIT&&around()){const v=stat.map(o=>o.visible);stat.forEach(o=>o.visible=false);lift_=[()=>stat.forEach((o,i)=>o.visible=v[i]),()=>stat.forEach(o=>o.visible=false)];mK.uniforms.t.value=keep.a.texture;mK.uniforms.d.value=keep.a.depthTexture;R.setRenderTarget(sharp);R.clear();pass(mK,sharp);R.render(scene,camS);lift_=null;stat.forEach((o,i)=>o.visible=v[i])}
    else{R.setRenderTarget(sharp);R.clear();R.render(scene,camS)}
    pass(mP,b1);
    for(const k of[1,2.3]){mB.uniforms.t.value=b1.texture;mB.uniforms.d.value.set(k*1.1/b1.width,0);pass(mB,b2);mB.uniforms.t.value=b2.texture;mB.uniforms.d.value.set(0,k*1.1/b1.height);pass(mB,b1)}
    pass(mF,null);R.render(flakeS,cam);
  }
  if(Q.has('dbg'))window.dbg=()=>{const s=new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));return [s.phi,s.theta,s.radius].map(x=>+x.toFixed(4))};
  if(Q.has('shot')){window.shot=(o={})=>{if(o.p!=null){force=sp=o.p}if(o.fly)go(o.fly);if(o.v)go(o.v,true);if(o.cam){cam.position.set(...o.cam);base.copy(cam.position);ctl.target.set(...(o.tgt||[0,.5,0]))}if(o.w!=null){target=kmh=o.w;ui()}if(o.l!=null){lmT=lm=o.l;lui()}if(o.k!=null){kind=o.k;kw.set(kind===0,kind===1,kind===2);lui()}if(o.az!=null){const s=new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));s.theta+=o.az;cam.position.copy(ctl.target).add(V().setFromSpherical(s));base.copy(cam.position)}for(let i=0;i<(o.n||3);i++)step(.04);fr=0;draw();return true};window.bench=(n=6)=>{const px=new Uint8Array(4),gl=R.getContext(),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),med=a=>a.sort((x,y)=>x-y)[a.length>>1],avg=a=>a.reduce((x,y)=>x+y,0)/a.length,o={};let a=[];
    for(let i=0;i<20;i++){const t=performance.now();cloth(i*.3,S.wind);a.push(performance.now()-t)}o.cloth=med(a);
    for(let i=0;i<8;i++){step(.016);fr=1;draw()}fin();a=[];for(let i=0;i<n;i++){fr=1;R.info.reset();const t=performance.now();step(.016);draw();fin();a.push(performance.now()-t)}o.frame=Q.has("mn")?Math.min(...a):avg(a);o.calls=R.info.render.calls;o.tris=R.info.render.triangles;
    let mem=0;for(const t of new Set(Object.values(X)))if(t&&t.isTexture&&t.image){const b=t.isCompressedTexture?1:4;mem+=t.image.width*t.image.height*b*(t.minFilter===T.LinearMipmapLinearFilter?1.333:1)}o.texMB=mem/1e6;o.buf=[FW,sh];o.targetMB=(FW*sh*(on('edges')?2:4)*12+FW*sh*8+(keep?FW*sh*12*2+keep.tw*sh*(on('edges')?2:4)*12:0))/1e6;return o};
    $('load').remove();if(Q.has('noui'))$('ui').style.display='none';window.ready=true;return}
  if(on('start')){R.setRenderTarget(sharp);try{await Promise.race([R.compileAsync(scene,cam),new Promise(r=>setTimeout(r,6000))])}catch(e){}R.setRenderTarget(null)}
  const loop=now=>{const dt=Math.min(.05,(now-last)/1000||.016);const raw=now-last;last=now;step(dt);draw();
    if(++seen===2){$('load').classList.add('off');ready=((performance.now()-T0)/1000).toFixed(1)}if(raw<400)avg=avg*.96+raw*.04;if(seen%40===0)$('stat').textContent=`${(done/1e6).toFixed(1)} MB, ready in ${ready} s, ${Math.min(120,Math.round(1000/avg))} fps`;
    /* keep it smooth: the tent never drops below 2x */
    if(seen>40){slow=slow*.95+raw*.05;if(slow>38&&seen%45===0){if(ps>Math.min(dpr,2))ps=Math.max(Math.min(dpr,2),ps*.88);else return;size()}}else slow=16;
    if(seen===12&&window.LAB)window.LAB.ready({mb:done/1e6,s:+ready,run:n=>{R.setAnimationLoop(null);const px=new Uint8Array(4),gl=R.getContext(),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),a=[];for(let i=0;i<10;i++){step(.016);draw()}fin();for(let i=0;i<n;i++){const t=performance.now();step(.016);draw();fin();a.push(performance.now()-t)}last=performance.now();R.setAnimationLoop(loop);return a.reduce((x,y)=>x+y,0)/n}})};
  R.setAnimationLoop(loop);
}
addEventListener('hashchange',()=>{if(window.pick()!==S.id+(ST?'/'+ST:XP?'/layers':LIFT?'/lift':INNER?'/inner':'')||(location.hash.split('/o-')[1]??window.LIVE.join('-'))!==window.FAST.join('-'))location.reload()});
main().catch(e=>{console.error(e);$('load').classList.add('bad');$('load').querySelector('b').textContent='This view couldn’t start. Reload, or try a browser with WebGL 2.'});
