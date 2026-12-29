/* The inner tent and its frame, in the same coordinates as the outer tent.
   Three layers: cloth (tub, floor, solid walls), netting (see-through, drawn far side first), hardware (poles, hubs, clips, webbing). */
export function buildInner({T,patch,v3,scene,U,SUN,env,NOISE,data,phone}){
  const {info,B}=data,g3=new T.Group(),lamps=info.lamps,geo=(k,a)=>{const g=new T.BufferGeometry();for(const[n,s,sz,norm]of a)if(info.b[k+s])g.setAttribute(n,new T.BufferAttribute(B(k+s),sz,!!norm));g.setIndex(new T.BufferAttribute(B(k+'I'),1));return g};
  /* where the sun skims along a panel, shade it by its broad shape: millimetre ripples would otherwise flip between full sun and none */
  const calm=(g,amt)=>{const A=g.attributes.normal.array,x=g.index.array,n=A.length/4,N=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)N[i*3+k]=A[i*4+k]/127;
    let a=N.slice(),b=new Float32Array(n*3);
    for(let it=0;it<30;it++){b.set(a);for(let i=0;i<x.length;i+=3)for(let k=0;k<3;k++){const p=x[i]*3+k,q=x[i+1]*3+k,r=x[i+2]*3+k,t=a[p]+a[q]+a[r];b[p]+=t;b[q]+=t;b[r]+=t}
      for(let i=0;i<n*3;i+=3){const l=1/(Math.hypot(b[i],b[i+1],b[i+2])||1);a[i]=b[i]*l;a[i+1]=b[i+1]*l;a[i+2]=b[i+2]*l}}
    for(let i=0;i<n;i++){const c=Math.abs(a[i*3]*SUN.x+a[i*3+1]*SUN.y+a[i*3+2]*SUN.z),t=Math.min(1,Math.max(0,(c-.12)/.33)),w=amt*(1-t*t*(3-2*t));for(let k=0;k<3;k++)A[i*4+k]=Math.round((N[i*3+k]*(1-w)+a[i*3+k]*w)*127)}};
  const LAMP=`uniform vec3 bulbs[12];
  /* light arriving from the three inside lamps; n faces the viewer. x: on the side we see, y: on the far side */
  vec2 lampAt(vec3 p,vec3 n){vec2 e=vec2(0.);vec3 sw=vec3(sin(time*1.7),0.,cos(time*1.3))*.02*wind;
    #define ADD(q,g) {vec3 d_=(q)-p;float r_=dot(d_,d_),c_=dot(n,d_)/sqrt(r_+1e-6);float k_=g;e.x+=max(c_,0.)*k_;e.y+=max(-c_,0.)*k_;}
    if(lampW.x>.01){vec3 L=${v3(lamps.L)}+sw;ADD(L,lampW.x*.62/(r_+.05));e+=lampW.x*.10;}
    if(lampW.y>.01){vec3 H=${v3(lamps.H)};vec3 q=normalize(p-H);float c=dot(q,normalize(${v3(lamps.D)}));ADD(H,lampW.y*(smoothstep(.88,.975,c)*1.5+smoothstep(.70,.93,c)*.6+smoothstep(-.1,.9,c)*.25)/(r_+.06));e+=lampW.y*.13;}
    if(lampW.z>.01){for(int i=0;i<12;i++)ADD(bulbs[i],lampW.z*.055/(r_+.012));e+=lampW.z*.10;}
    return e;}
  float hsh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 bump(vec3 n,float h){vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition);vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 o=abs(det)*n+g;float l=dot(o,o);return l>1e-24?o*inversesqrt(l):n;}`;
  const lx={bulbs:{value:lamps.bulbs.map(b=>new T.Vector3(...b))},sunD:{value:SUN},sunC:{value:env.sunC}};
  const SWAY=`{float w=smoothstep(0.,.34,min(aS.x,aS.z));transformed+=objectNormal*w*(.0015*min(1.,wind*20.)+.016*wind)*(sin(time*(2.1+wind*5.)+position.x*5.+position.y*3.)*.6+sin(time*(3.7+wind*8.)-position.z*7.+position.x*3.)*.4);}`;
  const BACK=`vec3 nB=inverseTransformDirection(normal,viewMatrix);vec3 bk=vec3(0.);
      #ifdef ENVMAP_TYPE_CUBE_UV
      bk=textureCubeUV(envMap,-nB,1.).rgb*envT;
      #endif
      `;
  /* ---- cloth ---- */
  if(info.b.clothP){const g=geo('cloth',[['position','P',3],['normal','N',4,1],['uv','U',2],['aS','S',4],['aA','A',2,1],['aM','M',1]]);if(!info.calm)calm(g,.85);
    const ms=info.matNames.map(n=>info.mats[n]||{color:[.5,.5,.5],trans:[.2,.2,.2],rough:.6,rip:0,pucker:1,sheen:0});
    const arr=(k,d)=>ms.map(m=>m[k]??d),sel=(ty,vals,f)=>`${ty} r=${f(vals[0])};${vals.slice(1).map((v,i)=>`if(m>${i+.5})r=${f(v)};`).join('')}return r;`,fl=x=>(+x).toFixed(4);
    const m=patch(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.6}),{solid:true,
      vp:'attribute vec4 aS;attribute vec2 aA;attribute float aM;varying vec4 vS;varying vec3 vW;varying vec2 vU,vAo;varying float vM;uniform float time,wind;',v:'vS=aS;vAo=aA;vU=uv;vM=aM;vW=position;'+SWAY,
      fp:`varying vec4 vS;varying vec3 vW;varying vec2 vU,vAo;varying float vM;uniform vec3 sunD,sunC;${NOISE}${LAMP}
        vec3 mC(float m){${sel('vec3',arr('color',[.5,.5,.5]),v3)}}vec3 mT(float m){${sel('vec3',arr('trans',[.2,.2,.2]),v3)}}
        vec4 mP(float m){${sel('vec4',ms.map(x=>[x.rough??.6,x.rip??0,x.pucker??1,x.weave??.5]),a=>`vec4(${a.map(fl).join(',')})`)}}float fA;vec3 cC,cT;vec4 cP;`,
      color:`{float m=floor(vM+.5);cC=mC(m);cT=mT(m);cP=mP(m);fA=gl_FrontFacing?vAo.x:vAo.y;cC*=.94+.12*fb(vU*3.+m*5.);
        vec2 g=vU/.005,gf=fwidth(g);float vis=1.-smoothstep(.22,.55,max(gf.x,gf.y));vec2 gl=smoothstep(.40-gf,vec2(.46),abs(fract(g)-.5));cC*=1.+max(gl.x,gl.y)*vis*cP.y*.35;cT*=1.-max(gl.x,gl.y)*vis*cP.y*.30;
        vec2 th=vU/.0005;float tv=1.-smoothstep(.2,.6,max(fwidth(th.x),fwidth(th.y)));cC*=1.+tv*cP.w*.22*sin(th.x*6.283)*sin(th.y*6.283);diffuseColor.rgb=cC;}`,
      rough:'roughnessFactor=cP.x*(.92+.16*fb(vU*6.));',
      normal:`{float d=vS.x,s=vS.y;float a=exp(-d/.020)*.0011+exp(-d/.060)*.0008;float h=vS.w*cP.z*a*mix(.3,1.,smoothstep(.1,.45,abs(dot(inverseTransformDirection(normal,viewMatrix),sunD))))*(vn(vec2(s*62.,d*9.))*.65+vn(vec2(s*131.,d*16.))*.35);normal=bump(normal,h);}`,
      emis:`{${BACK}float back=max(0.,dot(-nB,sunD));totalEmissiveRadiance+=cT*(bk*.55*(gl_FrontFacing?vAo.y:vAo.x)+sunC*back*.30);
        vec2 e=lampAt(vW,nB);totalEmissiveRadiance+=lampC*(cC*e.x*.55+cT*e.y*.75)*5.;}`,
      ao:'reflectedLight.indirectDiffuse*=fA;reflectedLight.indirectSpecular*=fA*fA*.35;reflectedLight.directSpecular*=.45;',extra:lx});
    const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;g3.add(me)}
  /* brand colours: UL300 has charcoal poles with neon zips and webbing, UL200 has yellow poles */
  const tint=g=>{const c=g.attributes.aC.array,id=window.SCENE.id,red=id==='mongar'?[50,53,56]:id==='cloud-up'?[238,178,8]:null,gold=id==='mongar'?[178,244,0]:null;
    for(let i=0;i<c.length;i+=3){const r=c[i],v=c[i+1],b=c[i+2];if(red&&(r>150&&v<70&&b<80||id==='cloud-up'&&r===179&&v===182&&b===188)){c[i]=red[0];c[i+1]=red[1];c[i+2]=red[2]}else if(gold&&r>195&&v>140&&v<200&&b<60){c[i]=gold[0];c[i+1]=gold[1];c[i+2]=gold[2]}}};
  /* ---- tapes, bindings and zips ---- */
  if(info.b.tP){const g=geo('t',[['position','P',3],['normal','N',4,1],['uv','U',2],['aC','C',3,1],['aK','K',1],['aA','A',1,1]]);tint(g);
    const m=patch(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.75}),{solid:true,vp:'attribute vec3 aC;attribute float aK,aA;varying vec3 vC,vW;varying vec2 vU;varying float vK,vA;',v:'vC=aC*aC;vK=aK;vA=aA;vU=uv;vW=position;',
      fp:`varying vec3 vC,vW;varying vec2 vU;varying float vK,vA;uniform vec3 sunD,sunC;${NOISE}${LAMP}float zH,zM;const vec3 TEETH=${v3(info.teeth||[.035,.032,.032])},STITCH=${v3(info.stitch||[.30,.30,.31])};`,
      color:`{float k=floor(vK+.5),u=vU.x,s=vU.y;vec3 c=vC;float f=fwidth(s/.0011);float w=1.-smoothstep(.25,.7,f);c*=1.+w*.28*(sin(s/.0011*6.283)*(sin(u*70.)*.5+.5)-.25);zH=w*.00012*sin(s/.0011*6.283);zM=0.;
        float sv=(1.-smoothstep(.0012,.0045,fwidth(s)))*(1.-smoothstep(.22,.60,fwidth(u)));float row=1.-smoothstep(.03,.05,abs(abs(u)-(k==2.?.80:.62)));float dash=smoothstep(.30,.36,fract(s/.0032))*smoothstep(1.,.92,fract(s/.0032));c=mix(c,STITCH,row*dash*sv*.9);zH-=row*.0004*(1.-dash*.6)*sv;
        if(k==2.){float t=1.-smoothstep(.20,.24,abs(u));float p=s/.0019+(u>0.?.5:0.);float fz=fwidth(s/.0019);float tz=mix(.55,smoothstep(.12,.34,abs(fract(p)-.5)),1.-smoothstep(.3,.8,fz));c=mix(c,TEETH*(.55+.9*tz),t);zH+=t*tz*.0007*(1.-smoothstep(.3,.8,fz));zM=t;c*=1.-.45*(smoothstep(.20,.25,abs(u))*(1.-smoothstep(.25,.36,abs(u))));}
        diffuseColor.rgb=c;}`,rough:'roughnessFactor=mix(.82,.38,zM);',normal:'normal=bump(normal,zH);',
      emis:`{vec3 nB=inverseTransformDirection(normal,viewMatrix);vec2 e=lampAt(vW,nB);totalEmissiveRadiance+=lampC*diffuseColor.rgb*(e.x*.55+e.y*.12)*5.;totalEmissiveRadiance+=diffuseColor.rgb*sunC*max(0.,dot(-nB,sunD))*.05;}`,
      ao:'reflectedLight.indirectDiffuse*=.35+.65*vA;reflectedLight.indirectSpecular*=vA*.6;',extra:lx});
    const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;g3.add(me)}
  /* ---- hardware ---- */
  {const g=geo('h',[['position','P',3],['normal','N',4,1],['uv','U',2],['aC','C',3,1],['aK','K',1],['aA','A',1,1]]);tint(g);
    /* make every triangle face the way its shading does */
    {const p=g.attributes.position.array,n=g.attributes.normal.array,x=g.index.array;for(let i=0;i<x.length;i+=3){const a=x[i]*3,b=x[i+1]*3,c=x[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],q=x[i]*4;if((uy*vz-uz*vy)*n[q]+(uz*vx-ux*vz)*n[q+1]+(ux*vy-uy*vx)*n[q+2]<0){const t=x[i+1];x[i+1]=x[i+2];x[i+2]=t}}}
    const m=patch(new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:0}),{solid:true,...(window.SCENE.style==='build'?{build:'if(wq.y>(abs(vK-1.)<.5?pol:bld))discard;'}:{}),vp:'attribute vec3 aC;attribute float aK,aA;varying vec3 vC,vW;varying vec2 vU;varying float vK,vA;',v:'vC=aC*aC;vK=aK;vA=aA;vU=uv;vW=position;',
      fp:`varying vec3 vC,vW;varying vec2 vU;varying float vK,vA;uniform vec3 sunD,sunC;${NOISE}${LAMP}float hH;`,
      color:`{float k=floor(vK+.5);vec3 c=vC;hH=0.;
        if(k==2.){float f=fwidth(vU.y/.0016),w=1.-smoothstep(.25,.7,f);float a=sin(vU.y/.0016*6.283+floor(vU.x/.0011)*3.1416),b=sin(vU.x/.0011*6.283);c*=1.+w*.30*(a*.7+b*.3);hH=w*.00016*a;}
        if(k==3.){float f=fwidth(vU.y/.004),w=1.-smoothstep(.3,.8,f);c*=1.+w*.35*sin((vU.y/.004+vU.x*2.)*6.283);}diffuseColor.rgb=c;}`,
      rough:`{float k=floor(vK+.5);roughnessFactor=k==1.?.27+.05*vn(vU*vec2(90.,3.)):k==2.?.85:k==3.?.7:k==4.?.8:.42;}`,
      normal:'if(hH!=0.)normal=bump(normal,hH);',
      emis:`{float k=floor(vK+.5);vec3 nB=inverseTransformDirection(normal,viewMatrix);vec2 e=lampAt(vW,nB);totalEmissiveRadiance+=lampC*diffuseColor.rgb*e.x*(k==1.?.26:.38)*4.;if(k==5.)totalEmissiveRadiance+=lampC*vec3(1.,.93,.82)*26.;}`,
      ao:'reflectedLight.indirectDiffuse*=.3+.7*vA;reflectedLight.indirectSpecular*=.45+.55*vA;',extra:lx});
    const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=floor(vK+.5)==1.?1.:0.;')};
    const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;g3.add(me)}
  /* ---- netting: far walls first, then near walls ---- */
  if(info.b.meshP){const g=geo('mesh',[['position','P',3],['normal','N',4,1],['uv','U',2],['aS','S',4],['aA','A',2,1]]),n=info.net||{color:[.62,.61,.62],cover:.27};
    const mk=side=>patch(new T.MeshStandardMaterial({color:0xffffff,side,roughness:.8,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}),{solid:true,
      vp:'attribute vec4 aS;attribute vec2 aA;varying vec4 vS;varying vec3 vW;varying vec2 vU,vAo;uniform float time,wind;',v:'vS=aS;vAo=aA;vU=uv;vW=position;'+SWAY,
      fp:`varying vec4 vS;varying vec3 vW;varying vec2 vU,vAo;uniform vec3 sunD,sunC;${NOISE}${LAMP}float nA;const vec3 NC=${v3(n.color)};`,
      color:`{vec3 V=normalize(vViewPosition);float c=max(abs(dot(normalize(vNormal),V)),.12);nA=1.-pow(1.-${(+n.cover).toFixed(3)},1./c);
        /* close up the knit itself appears: fine ribs with a tie between each pair */
        vec2 q=vU/vec2(${(n.gauge||[.0011,.0009]).map(x=>x.toFixed(5)).join(',')});vec2 f=fwidth(q);float w=1.-smoothstep(.20,.50,max(f.x,f.y));
        float r1=smoothstep(.50,.30,abs(fract(q.y)-.5)*1.9-.12),r2=smoothstep(.50,.28,abs(fract(q.x+floor(q.y)*.5)-.5)*2.4-.10);float k=max(r1,r2*.85);nA=mix(nA,k*min(1.,nA*1.9),w);
        nA*=.95+.10*fb(vU*4.);nA=mix(nA,min(1.,nA*1.25),exp(-vS.x/.012)*.6);diffuseColor.rgb=NC;}`,
      normal:`{float d=vS.x,s=vS.y;float a=exp(-d/.022)*.0010+exp(-d/.09)*.0009;normal=bump(normal,vS.w*a*(vn(vec2(s*52.,d*7.))*.7+vn(vec2(s*117.,d*12.))*.3));}`,
      emis:`{${BACK}vec3 V=normalize(cameraPosition-vW);float fw=pow(max(0.,dot(-V,sunD)),6.);totalEmissiveRadiance+=NC*(bk*.28+sunC*(max(0.,dot(-nB,sunD))*.11+fw*.08));vec2 e=lampAt(vW,nB);totalEmissiveRadiance+=lampC*NC*(e.x+e.y*.8)*${(+(n.lamp??.42)*5).toFixed(3)};}`,
      ao:'reflectedLight.indirectDiffuse*=.62;reflectedLight.directDiffuse*=.7;reflectedLight.indirectSpecular*=.15;reflectedLight.directSpecular*=.2;',last:'gl_FragColor=vec4(gl_FragColor.rgb*nA,nA);',extra:lx});
    const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('void main() {','void main() {if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>.30)discard;')};
    [T.BackSide,T.FrontSide].forEach((s,i)=>{const me=new T.Mesh(g,mk(s));me.renderOrder=20+i;me.receiveShadow=true;if(i){me.castShadow=true;me.customDepthMaterial=dm}g3.add(me)})}
  /* ---- the lamps themselves, now that you can see them ---- */
  {const on=(p,r,k,sx=1)=>{const me=new T.Mesh(new T.SphereGeometry(r,16,12),new T.ShaderMaterial({uniforms:{...U},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 lampC,lampW;void main(){gl_FragColor=vec4(lampC*lampW[${k}]*${k===2?'60.':'34.'}+vec3(.10,.10,.095),1.);}`}));me.position.set(...p);me.scale.y=sx;me.userData.k=k;g3.add(me);return me};
    on(lamps.L,.020,0,1.35);on(lamps.H,.011,1);lamps.bulbs.forEach(b=>on(b,.0055,2))}
  g3.traverse(o=>{o.frustumCulled=false;o.layers.set(1)});scene.add(g3);
  return{group:g3,show:k=>g3.children.forEach(o=>{if(o.userData.k!=null)o.visible=o.userData.k===k})}}
