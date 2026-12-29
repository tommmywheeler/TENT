import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
const ST = "", XP = !0, LIFT = !0, FILM = !1, INNER = !0, $ = (i) => document.getElementById(i), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => (x = clamp((x - a) / (b - a), 0, 1), x * x * (3 - 2 * x)), Q = new URLSearchParams(location.search), S = window.SCENE, MDW = S.theme === "meadow", D = S.dir + "/", RAIN = MDW && !!S.rain, PU = S.pud || [], pn = (x, z) => 0.18 * Math.sin(x * 4.1 + 1.3) * Math.sin(z * 5.3 + 0.7) + 0.1 * Math.sin(x * 9.7 - z * 7.1) + 0.05 * Math.sin(x * 17 + z * 13), pud = (x, z) => {
  let d = 9;
  for (const [a, b, r, q] of PU) d = Math.min(d, Math.hypot((x - a) / r, (z - b) / q) - 1);
  return d + pn(x, z);
}, PUD = RAIN ? `float pud(vec2 p){float d=9.;${PU.map(([a, b, r, q]) => `d=min(d,length((p-vec2(${a.toFixed(3)},${b.toFixed(3)}))/vec2(${r.toFixed(3)},${q.toFixed(3)}))-1.);`).join("")}return d+.18*sin(p.x*4.1+1.3)*sin(p.y*5.3+.7)+.10*sin(p.x*9.7-p.y*7.1)+.05*sin(p.x*17.+p.y*13.);}` : "", RND = "vec4 r4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}", still = matchMedia("(prefers-reduced-motion:reduce)").matches, phone = Math.min(screen.width, screen.height) < 700, SZ = { "m/yrest.json": 21792, "m/gN.webp": 108550, "m/envr.webp": 4886, "m/ysheet.json": 100712, "m/warm.webp": 23688, "m/viewr.webp": 50696, "m/yscene.json": 1686424, "m/gMi.webp": 18816, "m/env.webp": 27404, "m/gM.webp": 20574, "m/yinner-cba211e5.json": 1122974, "m/floor4.webp": 494, "m/glow.webp": 7372, "m/viewy.webp": 176410, "c/yrest.json": 20396, "c/gN.webp": 111704, "c/envr.webp": 4990, "c/ysheet.json": 105856, "c/warm.webp": 13500, "c/viewr.webp": 51260, "c/yscene.json": 1283213, "c/gMi.webp": 12220, "c/env.webp": 21296, "c/gM.webp": 13142, "c/yinner-cba211e5.json": 558103, "c/floor4.webp": 440, "c/glow.webp": 6906, "c/viewy.webp": 150862, "l/crumple.webp": 16258, "l/turf_d.webp": 166626, "l/yrest.json": 19264, "l/gN.webp": 431594, "l/soil_n.webp": 155014, "l/snow_n.webp": 35446, "l/rD_d.webp": 72578, "l/slab_d.webp": 194984, "l/ysheet.json": 101476, "l/rC_d.webp": 76404, "l/speck.webp": 407046, "l/rB_n.webp": 183122, "l/warm.webp": 11652, "l/rD_n.webp": 70874, "l/slab_n.webp": 59174, "l/yscene.json": 1672472, "l/rA_n.webp": 204214, "l/gMi.webp": 136136, "l/env.webp": 8516, "l/gM.webp": 132850, "l/yinner-cba211e5.json": 1026922, "l/rA_d.webp": 140676, "l/rB_d.webp": 236978, "l/floor4.webp": 496, "l/glow.webp": 11212, "l/viewy.webp": 131742, "l/rC_n.webp": 82338, "l/soil_d.webp": 136544 };
let TOTAL = 0;
const T0 = 0;
let done = 0;
const TOTAL_ = S.bytes + (INNER ? { l: 2528518, m: 2400110, c: 2314042 }[S.dir] : 0) + (XP ? { l: 872416, m: 757826, c: 749088 }[S.dir] : 0) + (LIFT && !XP ? { l: 1919038, m: 1817930, c: 1436690 }[S.dir] : 0), tick = (n) => {
  done += n, $("bar").style.setProperty("--p", Math.min(100, done / TOTAL * 100) + "%");
};
async function bytes(u) {
  TOTAL += SZ[u] || 0;
  const r = await (window.PRE?.[u] || fetch(u));
  if (!r.ok) throw Error(u + " " + r.status);
  if (!r.body) {
    const b = await r.arrayBuffer();
    return tick(b.byteLength), b;
  }
  const rd = r.body.getReader(), c = [];
  let n = 0;
  for (; ; ) {
    const { done: d, value: v } = await rd.read();
    if (d) break;
    c.push(v), n += v.length, tick(v.length);
  }
  const o = new Uint8Array(n);
  let k = 0;
  for (const v of c)
    o.set(v, k), k += v.length;
  return o.buffer;
}
async function bitmap(f) {
  return createImageBitmap(new Blob([await bytes(f)]), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}
async function tex(f, { srgb = !1, rep = !0, mip = !0 } = {}) {
  const t = new T.Texture(await bitmap(f));
  return t.flipY = !1, t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace, t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping, t.generateMipmaps = mip, t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter, t.anisotropy = mip ? phone ? 4 : 8 : 1, t.needsUpdate = !0, t;
}
const U = { rt: { value: 0 }, rain: { value: 1 }, wet: { value: 1 }, night: { value: 0 }, envT: { value: new T.Vector3(1, 1, 1) }, lampC: { value: new T.Vector3() }, lampW: { value: new T.Vector3(1, 0, 0) }, sharpP: { value: 0 }, focusD: { value: 6 }, time: { value: 0 }, wind: { value: 0.35 }, storm: { value: 0 }, gust: { value: 0 }, snow: { value: 1 }, cov: { value: 0 }, up: { value: 0 }, gone: { value: 1 }, front: { value: 9 }, white: { value: 0 }, push: { value: 0 }, camM: { value: new T.Matrix4() }, nz: { value: null }, cut: { value: 9 }, bp: { value: 9 }, bld: { value: 9 }, pol: { value: 9 }, shd: { value: 1 } }, NZ = !1, YAW = S.yaw * Math.PI / 180, sunAz = S.sun[0] * Math.PI / 180, sunEl = S.sun[1] * Math.PI / 180, v3 = (a) => `vec3(${a.map((x) => x.toFixed(4))})`, SUN = new T.Vector3(Math.sin(sunAz) * Math.cos(sunEl), Math.sin(sunEl), -Math.cos(sunAz) * Math.cos(sunEl)), G1 = S.innerGlow || [1.7, 1.62, 1.5];
INNER && !LIFT && (S.glow = G1);
const WH = LIFT ? `uniform float front,white,cov,up;float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}${NZ ? "uniform sampler2D nz;" : ""}float wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);${NZ ? "return textureLod(nz,(i+f+.5)/256.,0.).g;" : ""}return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
  float wn(vec2 p){return (.5*wv(p)+.27*wv(p*2.3+7.)+.15*wv(p*5.1+3.)+.08*wv(p*11.+1.)-.5)*.30;}float wr(vec2 p){float r=length(p);return .7*r/(r+3.)+wn(p*.75)*(.25+.75*smoothstep(1.,5.,r));}
  float wm(vec3 p){return front>1.6?0.:smoothstep(-.035,.045,wr(p.xz)-front);}` : "";
let PUSH = !1, PART = 0, pk = 0;
function patch(m, { vp = "", v = "", fp = "", color = "", rough = "", normal = "", ao = "", emis = "", extra = {}, solid = !1, lit = "", shift = 0, last = "", floor = !1, draws = !1, build = ST === "build" ? "if(wq.y+.05*sin(wq.x*2.)+.03*sin(wq.z*5.)>bld)discard;" : "" }) {
  const key = "p" + ++pk, pushed = PUSH, part_ = ST ? PART : 0;
  return m.customProgramCacheKey = () => key, m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, extra), s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
` + vp).replace("#include <begin_vertex>", `#include <begin_vertex>
` + v).replace("#include <shadowmap_vertex>", (shift ? "worldPosition.xyz+=" + v3([SUN.x * shift, SUN.y * shift, SUN.z * shift]) + `;
` : "") + "#include <shadowmap_vertex>"), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
` + WH + "uniform mat4 camM;uniform float time,wind,storm,night,sharpP,focusD,cut,bp,bld,pol,shd;uniform vec3 envT,lampC,lampW;const vec3 TR=" + v3(S.TR) + `;
` + fp).replace("#include <color_fragment>", (solid ? "" : `if(vViewPosition.z>focusD+3.9)discard;
`) + (part_ ? "vec3 wq=(camM*vec4(-vViewPosition,1.)).xyz;" + (part_ === 1 ? "if(wq.x>cut)discard;" + (ST === "drawing" && !draws ? "if(wq.x>bp)discard;" : "") : "if(wq.x>bp)discard;" + build) : "") + `
#include <color_fragment>
` + color).replace("#include <dithering_fragment>", solid ? "gl_FragColor.a=1.;" + last : "{float f=smoothstep(focusD+1.7,focusD+3.9,vViewPosition.z);" + (LIFT ? "vec3 wp=(camM*vec4(-vViewPosition,1.)).xyz;f=max(f,wm(wp));" + (floor ? "" : "if(f>.985)discard;") : "") + "gl_FragColor=vec4(gl_FragColor.rgb*(1.-f),1.-f);" + (LIFT && floor ? "{float a=max(0.,.955-texture2D(flr,wp.xz/6.+.5).r)/.955;gl_FragColor.a=max(gl_FragColor.a,shd*white*min(.80,a*.95+a*a*.3)*f);}" : "") + "}").replace("#include <lights_fragment_begin>", `#include <lights_fragment_begin>
` + lit).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
` + rough).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
` + normal).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
` + emis).replace("#include <aomap_fragment>", `#include <aomap_fragment>
reflectedLight.indirectDiffuse*=envT;reflectedLight.indirectSpecular*=envT;
` + ao), pushed && (s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
uniform float push;`).replace("#include <project_vertex>", `#include <project_vertex>
{float zz=mvPosition.z-push;gl_Position.z=(projectionMatrix[2][2]*zz+projectionMatrix[3][2])/(-zz)*gl_Position.w;}`));
  }, m;
}
const GLOW = `uniform sampler2D glowT;vec3 glowAt(vec2 u){vec3 g=texture2D(glowT,u).rgb;return lampC*${LIFT ? `mix(${v3(S.glow)},${v3(G1)},cov)` : v3(S.glow)}*dot(g*g*.25,lampW);}`, GM = LIFT ? "gmx(" : "texture2D(gM,", GMD = LIFT ? "uniform sampler2D gM0;vec4 gmx(vec2 u){vec4 a=mix(texture2D(gM0,u),texture2D(gM,u),cov);" + (XP ? "a.r=mix(a.r,max(a.r,.62),smoothstep(.02,.45,up));" : "") + "return a;}vec4 gmx(vec2 u,float b){vec4 a=mix(texture2D(gM0,u,b),texture2D(gM,u,b),cov);" + (XP ? "a.r=mix(a.r,max(a.r,.62),smoothstep(.02,.45,up));" : "") + "return a;}uniform sampler2D flr;" : "", IW = "float iw(float x){float b=abs(x),a=min(b*.2,pow(b*.025,.2)*.94);for(int i=0;i<2;i++){float a2=a*a;a-=(5.*a+40.*a2*a2*a-b)/(5.+200.*a2*a2);}return a*.5*sign(x)+.5;}", NOISE = `${NZ && !LIFT ? "uniform sampler2D nz;" : ""}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);${NZ ? "return textureLod(nz,(i+f+.5)/256.,0.).r;" : ""}return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.27*vn(p*2.1+7.)+.15*vn(p*4.3+3.)+.08*vn(p*8.7);}
`, RG = { c: ".50", m: ".68" }[S.dir] || "1.";
async function main() {
  const X = {}, key = (n) => n.split("/").pop().split(".")[0], names = ["l/crumple.webp", "l/slab_n.webp", ...MDW ? [] : ["l/speck.webp", "l/rA_n.webp", "l/rB_n.webp", "l/rC_n.webp", "l/rD_n.webp"], ...MDW ? [] : ["l/soil_n.webp", "l/snow_n.webp"]], cols = ["l/slab_d.webp", "l/rA_d.webp", "l/rB_d.webp", "l/rC_d.webp", "l/rD_d.webp", MDW ? "l/turf_d.webp" : "l/soil_d.webp"], unpack = async (b) => {
    const J = JSON.parse(new TextDecoder().decode(b));
    if (Uint8Array.fromBase64) return new Response(new Blob(J.map((x) => Uint8Array.fromBase64(x))).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const c = J.map(atob), o = new Uint8Array(c.reduce((n, x) => n + x.length, 0));
    let k = 0;
    for (const x of c) for (let i = 0; i < x.length; i++) o[k++] = x.charCodeAt(i);
    return new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }, xm = "y", [bin, bin2, mod, bin3, bin4] = await Promise.all([
    bytes(D + xm + "scene.json").then(unpack),
    null,
    INNER ? import("./inner-cba211e5.js") : null,
    LIFT ? bytes(D + xm + (FILM ? "lift.json" : "rest.json")).then(unpack) : null,
    null,
    LIFT ? (async () => {
      X.flr = await tex(D + (XP ? "floor4.webp" : "floor.webp"), { rep: !1, mip: !1 }), X.gM0 = await tex(D + "gM.webp", { rep: !1 });
    })() : null,
    ...names.map(async (n) => X[key(n)] = await tex(n)),
    ...cols.map(async (n) => X[key(n)] = await tex(n, { srgb: !0 })),
    ...["gN", "gM", "glow"].map(async (n) => X[n] = await tex(D + (INNER && n === "gM" ? "gMi" : n) + ".webp", { rep: !1 })),
    (async () => {
      X.view = await tex(D + (RAIN ? "viewr.webp" : "viewy.webp"), { mip: !1 }), X.view.wrapT = T.ClampToEdgeWrapping;
    })(),
    (async () => {
      X.warm = await tex(D + "warm.webp", { mip: !1 });
    })(),
    (async () => X.env = await bitmap(D + (RAIN ? "envr.webp" : "env.webp")))(),
    document.fonts?.load('600 60px "Hanken Grotesk"').catch(() => {
    })
  ]), jl = new Uint32Array(bin, 0, 1)[0], info = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, jl))), b0 = 4 + jl, TY = { float32: Float32Array, int8: Int8Array, uint8: Uint8Array, int16: Int16Array, uint32: Uint32Array };
  TY.uint16 = Uint16Array;
  const B = (n) => {
    if (info.v === 2) return dec2(bin, b0, info.b[n], info, n);
    const [o, c, t2, sc, dl] = info.b[n], a = new TY[t2](bin, b0 + o, c);
    if (!sc && !dl) return a;
    if (dl) {
      const q2 = new Uint32Array(c);
      let p = 0;
      for (let i = 0; i < c; i++)
        p = p + a[i] & 65535, q2[i] = p;
      return q2;
    }
    const q = new Float32Array(c);
    for (let i = 0; i < c; i++) q[i] = a[i] * sc;
    return q;
  };
  function dec2(b, z, [o, c, t2, sc, cd, k], inf, n) {
    const A = new Uint8Array(b, z + o), W2 = t2 === "int16", v = cd === 0 ? new TY[t2](b, z + o, c) : cd === 2 || cd === 1 ? new Uint16Array(c) : new TY[t2](c);
    if (cd === 1) {
      const q = new Uint16Array(b, z + o, c);
      let p = 0;
      for (let i = 0; i < c; i++) v[i] = p = p + q[i] & 65535;
    }
    if (cd === 2) {
      const m = c / 3;
      let h = 0;
      for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) {
        const u = A[j * m + i] | A[c + j * m + i] << 8, x = h - u;
        v[i * 3 + j] = x, u === 0 && h++;
      }
    }
    if (cd === 7) {
      const m = c / 3;
      let q = 0;
      for (let i = 0; i < m; i++) {
        const g = (j) => (A[j * m + i] | A[(3 + j) * m + i] << 8) << 16 >> 16;
        q = q + g(0) & 65535, v[i * 3] = q, v[i * 3 + 1] = q - g(1), v[i * 3 + 2] = q - g(2);
      }
    }
    if (cd === 5) {
      const m = c / k;
      let p = 0;
      for (let j = 0; j < k; j++) {
        let q = 0;
        for (let i = 0; i < m; i++) {
          const u = A[p + i] | A[p + m + i] << 8;
          q += u >>> 1 ^ -(u & 1), v[i * k + j] = q;
        }
        p += 2 * m;
      }
    }
    if (cd === 3 && n !== "tModes") {
      const m = c / k;
      for (let j = 0; j < k; j++) {
        let q = 0;
        for (let i = 0; i < m; i++)
          q += A[j * m + i], v[i * k + j] = q;
      }
    }
    if (n === "tModes" && cd === 6) {
      const I = dec2(b, z, inf.b.tIdx, inf, "tIdx"), K2 = inf.modes, m = c / K2 / 3, p1 = new Int32Array(m).fill(-1), p2 = new Int32Array(m).fill(-1), add = (h, l) => {
        if (l > h) {
          const t3 = h;
          h = l, l = t3;
        }
        l === p1[h] || l === p2[h] || (l > p1[h] ? (p2[h] = p1[h], p1[h] = l) : l > p2[h] && (p2[h] = l));
      };
      for (let i = 0; i < I.length; i += 3)
        add(I[i], I[i + 1]), add(I[i + 1], I[i + 2]), add(I[i + 2], I[i]);
      for (let i = 0; i < m; i++)
        p1[i] < 0 && (p1[i] = Math.max(0, i - 1)), p2[i] < 0 && (p2[i] = p1[i]);
      const r = new Float32Array(c), w = new Int8Array(m);
      let p = 0;
      for (let a = 0; a < K2; a++) for (let j = 0; j < 3; j++) {
        const q = inf.mq[a], o2 = a * m * 3 + j;
        for (let i = 0; i < m; i++)
          w[i] = A[p++] + (i ? w[p1[i]] + w[p2[i]] >> 1 : 0), r[o2 + i * 3] = w[i] * q;
      }
      return r;
    }
    if (n === "tModes") {
      const K2 = inf.modes, m = c / K2 / 3, r = new Float32Array(c);
      let p = 0, q = 0;
      for (let a = 0; a < K2; a++) for (let j = 0; j < 3; j++) for (let i = 0; i < m; i++)
        q = cd === 3 ? q + A[p] & 255 : cd === 4 ? A[p] : 0, r[(a * m + i) * 3 + j] = (cd === 0 ? v[(a * m + i) * 3 + j] : q << 24 >> 24) * inf.mq[a], p++;
      return r;
    }
    if (sc) {
      const r = new Float32Array(c);
      for (let i = 0; i < c; i++) r[i] = v[i] * sc;
      return r;
    }
    return v;
  }
  const open_ = (b) => {
    const l = new Uint32Array(b, 0, 1)[0], inf = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), z = 4 + l;
    return inf.v === 2 ? { info: inf, B: (n) => dec2(b, z, inf.b[n], inf, n) } : { info: inf, B: (n) => {
      const [o, c, t2, sc, dl] = inf.b[n], a = new TY[t2](b, z + o, c);
      if (!sc && !dl) return a;
      if (dl) {
        const q2 = new Uint32Array(c);
        let p = 0;
        for (let i = 0; i < c; i++)
          p = p + a[i] & 65535, q2[i] = p;
        return q2;
      }
      const q = new Float32Array(c);
      for (let i = 0; i < c; i++) q[i] = a[i] * sc;
      return q;
    } };
  }, D3 = open_(bin3), D2 = { info: D3.info.inner, B: (n) => D3.B(n) }, YS = 0.17, YI = 0.64, YC = 1.86, R = new T.WebGLRenderer({ canvas: $("c"), antialias: !1, powerPreference: "high-performance", preserveDrawingBuffer: Q.has("shot") });
  if (R.toneMapping = T.NoToneMapping, R.shadowMap.enabled = !0, R.shadowMap.type = T.PCFSoftShadowMap, R.shadowMap.autoUpdate = !1, R.autoClear = !1, R.info.autoReset = !1, NZ) {
    const rt = new T.WebGLRenderTarget(256, 256, { depthBuffer: !1, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: !1 }), q = new T.Scene();
    q.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: !1, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 i=floor(gl_FragCoord.xy);i-=256.*step(128.,i);gl_FragColor=vec4(h21(i),wh(i),0.,1.);}" }))), R.setRenderTarget(rt), R.render(q, new T.Camera()), R.setRenderTarget(null), U.nz.value = rt.texture;
  }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.05, 160);
  scene.fog = new T.FogExp2(10134445, 2e-3);
  let envAvg = [1, 1, 1];
  {
    const c = document.createElement("canvas");
    c.width = X.env.width, c.height = X.env.height;
    const g = c.getContext("2d", { willReadFrequently: !0 });
    g.drawImage(X.env, 0, 0);
    const w = c.width, h = c.height, s = g.getImageData(0, 0, w, h).data, d = new Float32Array(w * h * 4), off2 = Math.round((0.25 - YAW / (2 * Math.PI)) * w);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = ((h - 1 - y) * w + (x + off2 + w) % w) * 4, o = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) {
        const e = Math.pow(s[a + k] / 255, 2.2);
        d[o + k] = e / (1 - Math.min(e, 0.97));
      }
      d[o + 3] = 1;
    }
    const t2 = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType);
    t2.mapping = T.EquirectangularReflectionMapping, t2.minFilter = t2.magFilter = T.LinearFilter, t2.wrapS = T.RepeatWrapping, t2.needsUpdate = !0;
    const pm = new T.PMREMGenerator(R);
    scene.environment = pm.fromEquirectangular(t2).texture;
    {
      let a = [0, 0, 0], W2 = 0;
      for (let y = 0; y < h; y++) {
        const q = Math.cos((y + 0.5) / h * Math.PI - Math.PI / 2);
        for (let x = 0; x < w; x += 3) {
          const o = (y * w + x) * 4;
          for (let k = 0; k < 3; k++) a[k] += Math.min(d[o + k], 4) * q;
          W2 += q;
        }
      }
      envAvg = a.map((v) => v / W2);
    }
    t2.dispose();
  }
  const sun = new T.DirectionalLight(new T.Color(...S.sunC), 2.1);
  sun.position.copy(SUN).multiplyScalar(14), sun.castShadow = !RAIN, Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 4.5, bottom: -3.5, near: 1, far: 30 }), sun.shadow.mapSize.set(phone ? 1536 : 2048, phone ? 1536 : 2048), sun.shadow.bias = -6e-4, sun.shadow.normalBias = INNER ? 0.012 : MDW ? 0.055 : 0.02, sun.shadow.radius = 5, scene.add(sun);
  const skyU = { iv: { value: new T.Matrix4() }, ip: { value: new T.Matrix4() }, fogc: { value: new T.Color() } };
  let PY = [], Hnew = null, Hold = null;
  const heights = () => {
    const H = B("gH");
    if (!RAIN) return H;
    if (Hnew) return Hnew;
    Hold = new Float32Array(H), Hnew = new Float32Array(H);
    const n = info.gn, gs = info.gs || 1, f = (s) => 5 * s + 40 * s ** 5, X2 = [...Array(n)].map((_, i) => f((0.5 + (i / (n - 1) - 0.5) * gs) * 2 - 1)), L = PU.map(() => []), near = (x, z) => {
      let b = 0, d = 9;
      return PU.forEach(([a, c, r, q], i) => {
        const e = Math.hypot((x - a) / r, (z - c) / q);
        e < d && (d = e, b = i);
      }), b;
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pud(X2[i], X2[j]) < 0.1 && L[near(X2[i], X2[j])].push(H[j * n + i]);
    PY = L.map((a) => (a.sort((x, y) => x - y), a.length ? a[a.length * 0.35 | 0] : 0)), PY = PY.map(() => PY[0]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const d = pud(X2[i], X2[j]);
      if (d < 0.9) {
        const o = j * n + i, y = PY[near(X2[i], X2[j])];
        Hnew[o] = lerp(H[o], y - 0.03 * sst(0.12, -0.35, d) + 0.01 * sst(0.05, 0.35, d), sst(0.9, 0.25, d));
      }
    }
    return Hnew;
  }, stat = [];
  let ground = null, bare_ = !1;
  {
    const n = info.gn, H = heights(), g = new T.BufferGeometry(), P = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), I = new Uint32Array((n - 1) * (n - 1) * 6), gs = info.gs || 1, f = (s) => 5 * s + 40 * s ** 5;
    let k = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = j * n + i, a = 0.5 + (i / (n - 1) - 0.5) * gs, b = 0.5 + (j / (n - 1) - 0.5) * gs;
      P[o * 3] = f(a * 2 - 1), P[o * 3 + 1] = H[o], P[o * 3 + 2] = f(b * 2 - 1), uv[o * 2] = a, uv[o * 2 + 1] = b, i < n - 1 && j < n - 1 && (I[k++] = o, I[k++] = o + n, I[k++] = o + 1, I[k++] = o + 1, I[k++] = o + n, I[k++] = o + n + 1);
    }
    g.setAttribute("position", new T.BufferAttribute(P, 3)), g.setAttribute("uv", new T.BufferAttribute(uv, 2)), g.setIndex(new T.BufferAttribute(info.b.gI && !RAIN ? B("gI") : I, 1)), g.computeVertexNormals();
    const m = MDW ? patch(new T.MeshStandardMaterial({ color: 16777215, roughness: 0.95 }), {
      floor: !0,
      vp: "varying vec2 vU;varying vec3 vW;",
      v: "vU=uv;vW=position;",
      fp: `varying vec2 vU;varying vec3 vW;uniform sampler2D gN,gM,turfD;${RAIN ? "float wP;" + PUD : ""}${GMD}float gAO;vec3 gNw;${NOISE}${GLOW}`,
      color: `{vec4 gn=texture2D(gN,vU);gAO=${GM}vU).r;vec2 p=vW.xz,rp=mat2(.8,.6,-.6,.8)*p;vec3 a=texture2D(turfD,p*.8).rgb,b=texture2D(turfD,rp*.31).rgb;vec3 c=mix(a,b,.4);float l=dot(c,vec3(.3,.6,.1));
      diffuseColor.rgb=mix(vec3(l),c,1.1)*vec3(.62,.64,.40)*(.5+.6*fb(p*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,${v3(S.blade)}*.26,.88);diffuseColor.rgb*=vec3(.26,.40,.22)${INNER ? "*1.45" : ""}${LIFT ? "*(1.+2.2*white)" : ""};vec2 bn=gn.rg*2.-1.;gNw=normalize(vec3(bn.x,sqrt(max(.05,1.-dot(bn,bn))),bn.y));
      ${RAIN ? "{float d=pud(p),mud=smoothstep(.55,.02,d+(fb(p*7.)-.5)*.5);float g1=fb(p*26.),g2=vn(p*120.);vec3 mc=vec3(.058,.043,.027)*(.25+1.1*g1*g1*2.+.55*g2*g2)*(.6+.8*fb(p*5.));diffuseColor.rgb=mix(diffuseColor.rgb*.62,mc*mix(1.,.55,smoothstep(.3,-.1,d)),mud);wP=mix(.18,mix(.25,1.,smoothstep(.35,.75,g1)),mud)*mix(1.,.6,white);gNw=normalize(gNw+vec3(vn(p*46.)-.5,0.,vn(p*46.+9.)-.5)*.45*mud*smoothstep(-.1,.2,d));}" : ""}}`,
      rough: RAIN ? "roughnessFactor=mix(.9,.26,wP);" : "",
      normal: "normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);",
      emis: "totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vU);",
      ao: `reflectedLight.indirectDiffuse*=gAO*.7;reflectedLight.indirectSpecular*=gAO*${RAIN ? "mix(.2,1.,wP)" : ".2"};reflectedLight.directDiffuse*=.16;reflectedLight.directSpecular*=${RAIN ? ".5*wP" : "0."};`,
      extra: { glowT: { value: X.glow }, gN: { value: X.gN }, gM: { value: X.gM }, gM0: { value: X.gM0 }, flr: { value: X.flr }, turfD: { value: X.turf_d } }
    }) : patch(new T.MeshStandardMaterial({ color: 16777215, roughness: 0.9 }), {
      floor: !0,
      vp: "varying vec2 vU;varying vec3 vW;",
      v: "vU=uv;vW=position;",
      fp: `varying vec2 vU;varying vec3 vW;uniform sampler2D gN,gM,slabD,slabN,soilD,soilN,snowN;${GMD}float gAO,gS,gWet;vec3 gNw;${NOISE}${GLOW}`,
      color: `{float dB=smoothstep(focusD+.9,focusD+3.7,vViewPosition.z)*4.6;vec4 gn=texture2D(gN,vU,dB);vec4 gm=${GM}vU,dB);vec2 p=vW.xz;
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
      rough: "roughnessFactor=mix(mix(.92,.62,smoothstep(.5,.75,gWet)*.7),.72,gS);",
      normal: "normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);",
      emis: "totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vU);",
      ao: "{vec3 a=mix(vec3(gAO),pow(vec3(gAO),vec3(1.15,1.,.86)),gS);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=gAO*gAO*mix(.55,.8,gS);reflectedLight.directDiffuse*=smoothstep(0.,.55,gAO);}",
      extra: { glowT: { value: X.glow }, gN: { value: X.gN }, gM: { value: X.gM }, gM0: { value: X.gM0 }, flr: { value: X.flr }, slabD: { value: X.slab_d }, slabN: { value: X.slab_n }, soilD: { value: X.soil_d }, soilN: { value: X.soil_n }, snowN: { value: X.snow_n } }
    }), me = new T.Mesh(g, m);
    me.receiveShadow = !0, me.layers.enable(1), scene.add(me), ground = me, stat.push(me), LIFT && (me.userData = { full: m, lite: new T.ShaderMaterial({ uniforms: { flr: { value: X.flr }, white: U.white, shd: U.shd }, vertexShader: "varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 w;uniform sampler2D flr;uniform float white,shd;void main(){float a=max(0.,.955-texture2D(flr,w/6.+.5).r)/.955;gl_FragColor=vec4(0.,0.,0.,shd*white*min(.80,a*.95+a*a*.3));}" }) });
  }
  for (const r of ["rA", "rB", "rC", "rD"]) {
    if (!info.b[r + "P"]) continue;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(B(r + "P"), 3)), g.setAttribute("normal", new T.BufferAttribute(B(r + "N"), 4, !0)), g.setAttribute("uv", new T.BufferAttribute(B(r + "U"), 2)), g.setAttribute("aA", new T.BufferAttribute(B(r + "A"), 1, !0)), g.setAttribute("aG", new T.BufferAttribute(B(r + "G"), 4, !0)), g.setIndex(new T.BufferAttribute(B(r + "I"), 1));
    const m = patch(new T.MeshStandardMaterial({ map: X[r + "_d"], normalMap: MDW ? null : X[r + "_n"], normalScale: new T.Vector2(1.15, -1.15), roughness: 0.86 }), {
      shift: MDW ? 0.4 : 0,
      vp: "attribute float aA;attribute vec4 aG;varying vec3 vG;varying float vA;varying vec3 vW,vNw;",
      v: "vA=aA;vG=aG.rgb*aG.rgb*.25;vW=position;vNw=normal;",
      fp: `varying vec3 vG;varying float vA;varying vec3 vW,vNw;uniform sampler2D slabD,slabN;float rS,rNear;${NOISE}`,
      color: `{vec3 w=abs(vNw);w/=w.x+w.y+w.z;vec3 dt=texture2D(slabD,vW.zy*1.6).rgb*w.x+texture2D(slabD,vW.xz*1.6).rgb*w.y+texture2D(slabD,vW.xy*1.6).rgb*w.z;
      float dl=dt.g*9.;diffuseColor.rgb*=.42+.62*dl;diffuseColor.rgb=mix(diffuseColor.rgb,dt*1.3,.25);
      float cd=length(vW-cameraPosition),rMid=1.-smoothstep(8.,18.,cd);rNear=1.-smoothstep(3.,9.,cd);
      if(rMid>.01){float md=texture2D(slabD,vW.zy*2.7+.3).g*w.x+texture2D(slabD,vW.xz*2.7+.3).g*w.y+texture2D(slabD,vW.xy*2.7+.3).g*w.z;diffuseColor.rgb*=mix(1.,.16+7.4*md,rMid*.85);}if(rNear>.01){float fd=texture2D(slabD,vW.zy*6.3).g*w.x+texture2D(slabD,vW.xz*6.3).g*w.y+texture2D(slabD,vW.xy*6.3).g*w.z;diffuseColor.rgb*=mix(1.,.38+5.6*fd,rNear*.85);}
      float up=normalize(vNw).y;float n=fb(vW.xz*3.1+vW.y*2.),n2=vn(vW.xz*46.+vW.y*30.);
      rS=smoothstep(.98,1.16,up*.72+n*.62+(n2-.5)*.22-(dl-1.)*.10-(1.-vA)*.2);rS=max(rS,.75*smoothstep(.72,.86,n2)*smoothstep(.55,.9,up)*smoothstep(.45,.7,n));${MDW ? "rS=0.;diffuseColor.rgb*=vec3(1.75,1.68,1.55);float li=smoothstep(.56,.70,fb(vW.xz*9.+vW.y*7.)+(n2-.5)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.35,.30)*(.6+.5*dl),li*.5);float ms=smoothstep(.62,.8,fb(vW.xz*4.+9.)+.25*(1.-vA)+(n2-.5)*.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.062,.014)*(.5+dl),ms*.7);" : ""}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.87),rS);}`,
      rough: `roughnessFactor=mix(.80,.74,rS);${RAIN ? "{float w=smoothstep(-.2,.5,vNw.y);diffuseColor.rgb*=mix(1.,.50,w*.9);roughnessFactor=mix(.6,.20,w*(.6+.4*fb(vW.xz*6.)));}" : ""}`,
      normal: "{vec2 q=(texture2D(slabN,vW.xz*1.6).xy*2.-1.);normal=normalize(normal+(viewMatrix*vec4(q.x,0.,-q.y,0.)).xyz*.35*(1.-rS));{vec2 f=(texture2D(slabN,vW.xz*6.3).xy*2.-1.)*abs(vNw.y)+(texture2D(slabN,vW.xy*6.3).xy*2.-1.)*(1.-abs(vNw.y));normal=normalize(normal+(viewMatrix*vec4(f.x,f.y*.5,-f.y,0.)).xyz*.55*rNear*(1.-rS));f=(texture2D(slabN,vW.xz*2.7+.3).xy*2.-1.)*abs(vNw.y)+(texture2D(slabN,vW.xy*2.7+.3).xy*2.-1.)*(1.-abs(vNw.y));normal=normalize(normal+(viewMatrix*vec4(f.x,f.y*.5,-f.y,0.)).xyz*.60*(1.-smoothstep(8.,18.,length(vW-cameraPosition)))*(1.-rS));}normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vNw),0.)).xyz),rS*.7));}",
      emis: `totalEmissiveRadiance+=diffuseColor.rgb*lampC*${LIFT ? `mix(${v3(S.glow)},${v3(G1)},cov)` : v3(S.glow)}*dot(max(vG,0.),lampW);`,
      ao: `${MDW ? "reflectedLight.directDiffuse*=smoothstep(.03,.34,dot(normalize(vNw)," + v3([SUN.x, SUN.y, SUN.z]) + "));/*sunR*/" : ""}reflectedLight.indirectDiffuse*=pow(clamp(vA,0.,1.),1.35);reflectedLight.indirectSpecular*=vA*vA*${RAIN ? "1.3" : ".6"};`,
      extra: { slabD: { value: X.slab_d }, slabN: { value: X.slab_n } }
    }), me = new T.Mesh(g, m);
    if (me.castShadow = !MDW, me.receiveShadow = !0, me.layers.enable(1), scene.add(me), stat.push(me), MDW) {
      const h = g.clone(), p = h.attributes.position = g.attributes.position.clone(), n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * 0.07, p.getY(i) - n.getY(i) * 0.07 - 0.015, p.getZ(i) - n.getZ(i) * 0.07);
      const c = new T.Mesh(h, new T.MeshBasicMaterial({ colorWrite: !1, depthWrite: !1 }));
      c.castShadow = !0, c.layers.enable(1), scene.add(c), stat.push(c);
    }
  }
  let turf = null, Lf = 0, sp = 0;
  const mown = (t2) => {
    if (!RAIN) return t2;
    const n = info.gn, gs = info.gs || 1, inv = (x) => {
      let a = -1, b = 1;
      for (let i = 0; i < 20; i++) {
        const m = (a + b) / 2;
        5 * m + 40 * m ** 5 < x ? a = m : b = m;
      }
      return clamp((a / gs + 1) / 2 * (n - 1), 0, n - 1.01);
    };
    heights();
    const q = [];
    for (let i = 0; i < t2.length; i += 5) {
      const x = t2[i], z = t2[i + 2], d = pud(x, z);
      if (d < -0.02 || d < 0.3 && i * 0.618034 % 1 > 0.25 + d * 2.4) continue;
      let y = t2[i + 1], s = t2[i + 3];
      if (d < 0.9) {
        const o = Math.round(inv(z)) * n + Math.round(inv(x));
        y += Hnew[o] - Hold[o], s *= lerp(0.42, 1, sst(0.02, 0.8, d));
      }
      for (const [a, b, r, w] of PU) {
        const ux = S.views.ridge[0][0] - a, uz = S.views.ridge[0][2] - b, l = Math.hypot(ux, uz), k = ((x - a) * ux + (z - b) * uz) / l, e = Math.abs((x - a) * uz - (z - b) * ux) / l;
        k > 0 && k < w + 1.1 && (s *= lerp(0.62, 1, Math.max(sst(r * 0.7, r * 1.5, e), sst(w + 0.35, w + 1.1, k))));
      }
      q.push(x, y, z, s, t2[i + 4]);
    }
    return new Float32Array(q);
  };
  if (MDW) {
    const CR = INNER && (D2.info.clear || (D2.info.foot ? [-D2.info.foot[0], -D2.info.foot[1], ...D2.info.foot] : null)), mk = (k) => patch(new T.MeshStandardMaterial({ roughness: 0.7, side: T.DoubleSide }), {
      vp: (CR ? "varying float vRg;" : "") + "attribute vec3 aC;varying vec3 vC;varying vec2 vGu;uniform float time,wind;" + WH + IW,
      v: `vC=aC;${CR ? `{vec2 q=instanceMatrix[3].xz,e=max(vec2(0.),max(vec2(${CR[0].toFixed(3)},${CR[1].toFixed(3)})-q,q-vec2(${CR[2].toFixed(3)},${CR[3].toFixed(3)})));vRg=mix(${RG},1.,smoothstep(.40,.95,length(e)+.10*sin(q.x*9.+q.y*7.)));}` : ""}{mat3 im=mat3(instanceMatrix);vec3 o=instanceMatrix[3].xyz+im*position;vGu=vec2(iw(instanceMatrix[3].x),iw(instanceMatrix[3].z));
        /* gusts travel across the meadow as waves */
        float g=sin(dot(o.xz,vec2(1.5,.85))-time*(1.4+wind*4.))*.5+sin(dot(o.xz,vec2(3.7,-1.9))-time*(2.6+wind*5.)+1.3)*.3+sin(time*(4.+wind*8.)+position.x*55.+position.z*40.)*.2;
        float fw=step(2.5,aC.z);g=mix(g,sin(dot(instanceMatrix[3].xz,vec2(1.5,.85))-time*(1.4+wind*4.))*.6,fw);float k=aC.x*aC.x*(.006+.085*wind)*(.75+.8*g);k=mix(k/(1.+k*3.2),k*.30,fw);vec3 wd=transpose(im)*vec3(.88,0.,.47)/dot(im[0],im[0]);if(fw>.5){float hh=max(o.y-instanceMatrix[3].y,0.);k=(.02+.42*wind)*(.75+.6*g);wd=transpose(im)*vec3(.88,0.,.47)/dot(im[0],im[0]);transformed+=wd*k*hh*min(1.,hh*7.);transformed.y-=k*k*hh*.5/length(im[0]);}else{transformed+=wd*k;transformed.y-=k*k*4.;}}${LIFT ? "transformed*=1.-smoothstep(-.06,-.012,wr(instanceMatrix[3].xz)-front);" : ""}`,
      fp: `${CR ? "varying float vRg;" : ""}varying vec3 vC;varying vec2 vGu;float tA;uniform sampler2D gM;${GMD}${GLOW}`,
      extra: { glowT: { value: X.glow }, gM: { value: X.gM }, gM0: { value: X.gM0 }, flr: { value: X.flr } },
      color: `{float c=floor(vC.z+.5);vec3 a=mix(vec3(.020,.030,.007),${v3(S.blade)},vC.x)*vC.y*1.08;if(c==1.)a=mix(a,vec3(.34,.25,.10)*vC.y,.75*smoothstep(0.,.5,vC.x));
        if(c==3.)a=${v3(S.lupin)}*vC.y;if(c==4.)a=vec3(.80,.52,.02)*vC.y;if(c==5.)a=vec3(.62,.16,.34)*vC.y;if(c==6.)a=vec3(.75,.74,.68)*min(vC.y,1.);diffuseColor.rgb=a${CR ? "*vRg" : ""}${RAIN ? "*vec3(.92,1.12,.76)" : ""};tA=(.38+.72*smoothstep(0.,.8,vC.x))*${GM}vGu).r;}`,
      normal: "normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.55);",
      rough: RAIN ? "roughnessFactor=.30;" : "",
      lit: "{vec3 V=normalize(vViewPosition);float back=pow(max(0.,dot(-V,directionalLights[0].direction)),3.);reflectedLight.directDiffuse=directLight.color*material.diffuseColor*RECIPROCAL_PI*(.40+.75*back)*smoothstep(.08,.85,vC.x);reflectedLight.directSpecular*=.25;}",
      emis: "totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vGu)*5.;",
      ao: "reflectedLight.indirectDiffuse*=tA;reflectedLight.indirectSpecular*=tA*" + (RAIN ? ".22*smoothstep(.15,.9,vC.x)" : ".25") + ";" + (RAIN ? "reflectedLight.indirectDiffuse*=.80;" : "")
    }), thin = (g) => {
      const P = g.attributes.position, I = g.index.array, n = P.count, id = new Int32Array(n).fill(-1), r = new Int32Array(n).map((_, i) => i), F = (i) => {
        for (; r[i] !== i; ) i = r[i] = r[r[i]];
        return i;
      };
      for (let i = 0; i < I.length; i += 3)
        r[F(I[i])] = F(I[i + 1]), r[F(I[i + 1])] = F(I[i + 2]);
      const part2 = /* @__PURE__ */ new Map();
      for (let i = 0; i < n; i++) {
        const q2 = F(i);
        part2.has(q2) || part2.set(q2, []), part2.get(q2).push(i);
      }
      let k = 0;
      const keep2 = new Uint8Array(n);
      for (const v of part2.values()) {
        if (k++ * 0.42 % 1 >= 0.42) continue;
        let cx = 0, cz = 0;
        for (const i of v)
          cx += P.getX(i), cz += P.getZ(i), keep2[i] = 1;
        cx /= v.length, cz /= v.length;
        let wx = P.getX(v[1]) - P.getX(v[0]), wz = P.getZ(v[1]) - P.getZ(v[0]);
        const l = Math.hypot(wx, wz) || 1;
        wx /= l, wz /= l;
        for (const i of v) {
          const d = ((P.getX(i) - cx) * wx + (P.getZ(i) - cz) * wz) * 0.55;
          P.setX(i, P.getX(i) + wx * d), P.setZ(i, P.getZ(i) + wz * d);
        }
      }
      const q = [];
      for (let i = 0; i < I.length; i += 3) keep2[I[i]] && q.push(I[i], I[i + 1], I[i + 2]);
      return g.setIndex(q), g;
    }, m = mk(), geo = (n) => {
      const g = new T.BufferGeometry();
      return g.setAttribute("position", new T.BufferAttribute(B(n + "P"), 3)), g.setAttribute("aC", new T.BufferAttribute(B(n + "A"), 3)), g.setIndex(new T.BufferAttribute(B(n + "I"), 1)), g.computeVertexNormals(), g;
    }, inst = (g, n) => {
      const me = new T.InstancedMesh(g, m, n);
      return me.instanceMatrix.setUsage(T.DynamicDrawUsage), me.receiveShadow = !0, me.frustumCulled = !1, me.count = 0, me.layers.set(1), scene.add(me), stat.push(me), me;
    };
    let grow = 1, grown = -1, nOut = 1e9;
    const set = (a, k, t2, i, g = 1) => {
      const s = t2[i + 3] * g, c = Math.cos(t2[i + 4]) * s, q = Math.sin(t2[i + 4]) * s;
      k *= 16, a[k] = c, a[k + 1] = 0, a[k + 2] = -q, a[k + 3] = 0, a[k + 4] = 0, a[k + 5] = s, a[k + 6] = 0, a[k + 7] = 0, a[k + 8] = q, a[k + 9] = 0, a[k + 10] = c, a[k + 11] = 0, a[k + 12] = t2[i], a[k + 13] = t2[i + 1], a[k + 14] = t2[i + 2], a[k + 15] = 1;
    }, pt = D2?.info.b.turf ? (() => {
      const cl = D2.info.clear || (D2.info.foot ? [-D2.info.foot[0], -D2.info.foot[1], ...D2.info.foot] : null), a = ((t2) => {
        if (!cl) return t2;
        const q = [];
        for (let i = 0; i < t2.length; i += 5) if (Math.hypot(Math.max(cl[0] - t2[i], 0, t2[i] - cl[2]), Math.max(cl[1] - t2[i + 2], 0, t2[i + 2] - cl[3])) > 0.36 * t2[i + 3]) for (let k = 0; k < 5; k++) q.push(t2[i + k]);
        return new Float32Array(q);
      })(mown(B("turf"))), b02 = D2.B("turf"), b = (() => {
        const q = [];
        for (let i = 0; i < b02.length; i += 5) for (let c = 0; c < 3; c++) {
          const g = b02[i + 4] + c * 2.1, x = b02[i] + (c ? Math.cos(g) * 0.1 : 0), z = b02[i + 2] + (c ? Math.sin(g) * 0.1 : 0), s = b02[i + 3] * (c ? 0.86 : 1);
          (!cl || Math.hypot(Math.max(cl[0] - x, 0, x - cl[2]), Math.max(cl[1] - z, 0, z - cl[3])) > 0.33 * s) && q.push(x, b02[i + 1], z, s, g);
        }
        if (cl) {
          const src = [];
          for (const t2 of [a, b02]) for (let i = 0; i < t2.length; i += 5) src.push([t2[i], t2[i + 1], t2[i + 2]]);
          let sd = 7;
          const rr2 = () => (sd = sd * 16807 % 2147483647) / 2147483647;
          for (let x = cl[0] - 0.62; x < cl[2] + 0.62; x += 0.105) for (let z = cl[1] - 0.62; z < cl[3] + 0.62; z += 0.105) {
            const X2 = x + (rr2() - 0.5) * 0.09, Z = z + (rr2() - 0.5) * 0.09, d = Math.hypot(Math.max(cl[0] - X2, 0, X2 - cl[2]), Math.max(cl[1] - Z, 0, Z - cl[3])), g = rr2() * 6.283, k = rr2();
            if (d < 0.075 || d > 0.6) continue;
            let w = 0, h = 0;
            for (const p of src) {
              const e = (p[0] - X2) ** 2 + (p[2] - Z) ** 2;
              if (e < 0.2) {
                const v = 1 / (e + 2e-3);
                w += v, h += v * p[1];
              }
            }
            w && q.push(X2, h / w, Z, Math.min(0.66 + 0.42 * k, (d + 0.012) / 0.3), g);
          }
        }
        return mown(new Float32Array(q));
      })(), o = new Float32Array(a.length + b.length);
      return o.set(a), o.set(b, a.length), nOut = a.length / 5, o;
    })() : B("turf"), np = pt.length / 5, L = [0, 1, 2].map((i) => inst(geo("g" + i), np)).concat([inst(thin(geo("g2")), np)]), fl = info.kinds.map((k) => {
      const t2 = mown(B(`f${k}T`));
      return { t: t2, me: inst(geo("f" + k), t2.length / 5) };
    }), LG = !0, near = LG ? phone ? [1.6, 4] : [2.4, 5.4] : phone ? [1.9, 4.6] : [2.8, 6.4], f = new T.Vector3();
    let last2 = new T.Vector3(9, 9, 9), lf = new T.Vector3(), lastC = null, lastF = 99;
    turf = (cam2, far, cut = null, force2 = !1) => {
      LIFT && (grow = lerp(0.12, 1, sst(26, 64, Lf))), cam2.getWorldDirection(f);
      const fv = U.front.value;
      if (!force2 && !cut && !lastC && Math.abs(fv - lastF) < 0.012 && grow === grown && last2.distanceTo(cam2.position) < 0.012 && lf.distanceTo(f) < 4e-3) return;
      last2.copy(cam2.position), lf.copy(f), grown = grow, lastC = cut, lastF = fv;
      const gone_ = (x, z) => {
        if (fv > 1.6) return !1;
        const r = Math.hypot(x, z);
        return 0.7 * r / (r + 3) - 0.151 >= fv + 4e-3;
      }, h = Math.hypot(f.x, f.z), fx = f.x / h, fz = f.z / h, tn = Math.tan(cam2.fov * Math.PI / 360) * cam2.aspect * 1.06, cx = cam2.position.x, cz = cam2.position.z, n = [0, 0, 0, 0], see = (x, z) => {
        const dx = x - cx, dz = z - cz, a = dx * fx + dz * fz;
        if (a < -0.45 || a > far) return -1;
        const sd = -dx * fz + dz * fx;
        if (cut) {
          const t0 = Math.tan(cam2.fov * Math.PI / 360) * cam2.aspect, m2 = 0.42;
          if (sd < a * t0 * (cut[0] * 2 - 1) - m2 || sd > a * t0 * (cut[1] * 2 - 1) + m2) return -1;
        }
        return Math.abs(sd) < a * tn + 0.75 ? Math.hypot(dx, dz, cam2.position.y * 0.8) : -1;
      };
      for (let i = 0; i < np; i++) {
        const o = i * 5, d = see(pt[o], pt[o + 2]);
        if (d < 0.28 || gone_(pt[o], pt[o + 2])) continue;
        const j = d * (0.93 + 0.14 * (i * 0.618 % 1)), l = j < near[0] ? 0 : j < near[1] ? 1 : LG && j > near[1] * 1.6 ? 3 : 2;
        LG && l === 3 && i < nOut && d > U.focusD.value * 0.95 && i % 3 === 0 || set(L[l].instanceMatrix.array, n[l]++, pt, o, i < nOut ? 1 : grow);
      }
      L.forEach((me, i) => {
        me.count = n[i], me.instanceMatrix.clearUpdateRanges(), me.instanceMatrix.addUpdateRange(0, n[i] * 16), me.instanceMatrix.needsUpdate = !0;
      });
      for (const { t: t2, me } of fl) {
        let k = 0;
        for (let i = 0; i < t2.length; i += 5) see(t2[i], t2[i + 2]) > 1 && !gone_(t2[i], t2[i + 2]) && set(me.instanceMatrix.array, k++, t2, i);
        me.count = k, me.instanceMatrix.clearUpdateRanges(), me.instanceMatrix.addUpdateRange(0, k * 16), me.instanceMatrix.needsUpdate = !0;
      }
    };
  }
  if (!MDW) {
    const P = [], N = [], C = [], I = [];
    let s = 7;
    const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let b = 0; b < 24; b++) {
      const a = r() * 6.283, rad = 0.045 * Math.sqrt(r()), L = 0.07 + 0.13 * r() ** 1.3, ln = 0.25 + 1 * r(), w = 11e-4 + 12e-4 * r(), bx = Math.cos(a) * rad, bz = Math.sin(a) * rad, da = a + (r() - 0.5) * 1.6, dx = Math.cos(da), dz = Math.sin(da), k0 = P.length / 3, tone = 0.6 + 0.7 * r();
      for (let i = 0; i <= 4; i++) {
        const t3 = i / 4, bend = ln * t3 * t3 * L * 0.75, y = L * (t3 - 0.28 * ln * t3 * t3), ww = w * (1 - t3 * 0.85);
        for (const e of [-1, 1])
          P.push(bx + dx * bend - dz * ww * e, y, bz + dz * bend + dx * ww * e), N.push(dx * 0.35, 0.9, dz * 0.35), C.push(t3, tone, b / 34);
      }
      for (let i = 0; i < 4; i++) {
        const q = k0 + i * 2;
        I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)), g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)), g.setAttribute("aC", new T.Float32BufferAttribute(C, 3)), g.setIndex(I);
    const m = patch(new T.MeshStandardMaterial({ roughness: 0.8, side: T.DoubleSide }), {
      vp: "attribute vec3 aC;varying vec3 vC;varying vec2 vGu;uniform float time,wind;" + WH + IW,
      v: `vC=aC;vGu=vec2(iw(instanceMatrix[3].x),iw(instanceMatrix[3].z));{vec3 o=instanceMatrix[3].xyz;float g=sin(time*(5.+wind*9.)+o.x*2.3+o.z*3.1+aC.z*9.)*.35+sin(time*2.1-o.x*1.1)*.65;float k=aC.x*aC.x*(.012+.10*wind)*(1.+.7*g);vec3 wd=inverse(mat3(instanceMatrix))*vec3(.88,0.,.47);transformed+=wd*k;transformed.y-=k*k*3.;}${LIFT ? "transformed*=1.-smoothstep(-.06,-.012,wr(instanceMatrix[3].xz)-front);" : ""}`,
      fp: `varying vec3 vC;varying vec2 vGu;${GLOW}`,
      extra: { glowT: { value: X.glow } },
      emis: "totalEmissiveRadiance+=diffuseColor.rgb*glowAt(vGu)*2.2;",
      color: "diffuseColor.rgb=mix(vec3(.10,.062,.028),mix(vec3(.40,.25,.10),vec3(.55,.42,.24),vC.z),smoothstep(0.,.55,vC.x))*vC.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),smoothstep(.93,.97,vC.z)*.6);",
      normal: "normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz*.7+normal*.5);",
      ao: "{float a=.35+.65*smoothstep(0.,.6,vC.x);reflectedLight.indirectDiffuse*=a;reflectedLight.directDiffuse*=a;}"
    }), t2 = B("tuft"), n = t2.length / 4, me = new T.InstancedMesh(g, m, n), o = new T.Object3D();
    for (let i = 0; i < n; i++)
      o.position.set(t2[i * 4], t2[i * 4 + 1], t2[i * 4 + 2]), o.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3), o.scale.setScalar(t2[i * 4 + 3]), o.updateMatrix(), me.setMatrixAt(i, o.matrix);
    me.receiveShadow = !0, me.frustumCulled = !1, phone ? me.layers.set(1) : me.layers.enable(1), scene.add(me), stat.push(me);
  }
  function tidy(m) {
    if (!MDW) return m;
    const P = B("tPid"), n = P.length, D4 = (i, j) => Math.hypot(m[i * 3] - m[j * 3], m[i * 3 + 1] - m[j * 3 + 1], m[i * 3 + 2] - m[j * 3 + 2]), of = (...k) => {
      const o = [];
      for (let i = 0; i < n; i++) k.includes(P[i]) && o.push(i);
      return o;
    }, near = (i, L) => {
      let d = 9, b = 0;
      for (const j of L) {
        const e = D4(i, j);
        e < d && (d = e, b = j);
      }
      return [b, d];
    };
    if (S.id === "cloud-up") {
      const hood = of(0), under = of(1);
      for (const i of under) {
        const [j, d] = near(i, hood), w = 1 - sst(0.03, 0.065, d);
        m[i * 3] += 7e-3 * w, m[i * 3 + 1] -= 4e-3 * w;
      }
      for (const i of hood) {
        const w = sst(0.02, 0.08, near(i, of(6, 8))[1]);
        m[i * 3] -= 4e-3 * w, m[i * 3 + 1] += 3e-3 * w;
      }
    }
    return m;
  }
  const nv = info.N, K = info.modes, nf = info.frames, mean = tidy(B("tMean")), modes = B("tModes"), coef = B("tCoef"), idx = S.id === "mongar" ? (() => {
    const P = B("tPid"), I = B("tIdx"), o = [];
    for (let i = 0; i < I.length; i += 3) P[I[i]] !== 41 && o.push(I[i], I[i + 1], I[i + 2]);
    return new I.constructor(o);
  })() : B("tIdx"), cs = info.cmax / 32767 / 127, WA = await (async () => {
    try {
      const e = (await WebAssembly.instantiate(Uint8Array.from(atob("AGFzbQEAAAABHgRgAX8Bf2AGf39/f39/AGAEf399fwBgBX9/f39/AAMFBAABAgMEBQFwAQEBBQMBAAEGBwF/AUGQKAsHKwUGbWVtb3J5AgAFYWxsb2MAAAVibGVuZAABBGFkZDMAAgdub3JtYWxzAAMKoBUEUQECf0EAQQAoAoCIgIAAIgFBkKiAgAAgARtBD2pBcHEiASAAaiIAQRBqNgKAiICAAAJAIABBj4AEakEQdiIAPwAiAk0NACAAIAJrQAAaCyABC+YLAxp/BHsEfwJAIAVBAUgNACAFQX9qQQJ2QQFqIgZBA3EhB0EAIQgCQCAFQQ1JDQAgBkH8////B3EiCUECdCEIQQAhBgNAIAAgBmoiCiABIAZqIgv9AAAA/QsAACAKQRBqIAtBEGr9AAAA/QsAACAKQSBqIAtBIGr9AAAA/QsAACAKQTBqIAtBMGr9AAAA/QsAACAGQcAAaiEGIAlBfGoiCQ0ACwsgB0UNACAAIAhBAnQiCmohBiABIApqIQoDQCAGIAr9AAAA/QsAACAGQRBqIQYgCkEQaiEKIAdBf2oiBw0ACwtBACEIAkAgBEEESA0AQQMhBiACIAVBBHQiDGohDSAAIAVBAnQiDmohDyADIARBAnRBcHFqIRBBACERIAIgBUEMbCISaiITIRQgAiAFQQN0IhVqIhYhFyACIA5qIhghGSACIRpBACEIA0AgAyAGQQJ0aiEbIAMgCCIcQQJ0aiIdQQhqIR4gHUEEaiEfQQAhCQJAIAVBBEgNACAb/QkCACEgIB79CQIAISEgH/0JAgAhIiAd/QkCACEjQQAhCyAaIQYgACEKA0AgCiAG/QAAACAj/eYBIAr9AAAA/eQBIAYgDmr9AAAAICL95gH95AEgBiAVav0AAAAgIf3mAf3kASAGIBJq/QAAACAg/eYB/eQB/QsAACAGQRBqIQYgCkEQaiEKIAtBB2ohByALQQRqIgkhCyAHIAVIDQALCwJAIAUgCUwNAAJAIAUgCWsiJEEESQ0AIAAgCUECdCIGaiIKIBBJIA8gA0txDQAgCiANIAwgEWwiC2pJIBMgC2oiByAGaiAPSXENACAKIAdJIBYgC2oiByAGaiAPSXENACAKIAdJIBggC2oiByAGaiAPSXENACAKIAdJIAIgC2ogBmogD0lxDQAgCSAkQXxxIiVqIQkgG/0JAgAhICAe/QkCACEhIB/9CQIAISIgHf0JAgAhIyAAIQogFCELIBchByAZIQEgGiEIICUhJgNAIAogBmoiJyABIAZq/QACACAi/eYBIAggBmr9AAIAICP95gH95AEgByAGav0AAgAgIf3mAf3kASALIAZq/QACACAg/eYB/eQBICf9AAIA/eQB/QsCACAKQRBqIQogC0EQaiELIAdBEGohByABQRBqIQEgCEEQaiEIICZBfGoiJg0ACyAkICVGDQELIAlBAnQhBiAFIAlrIQggGiEKIBkhCyAXIQcgFCEJIAAhAQNAIAEgBmoiJiALIAZqKgIAIB8qAgCUIAogBmoqAgAgHSoCAJSSIAcgBmoqAgAgHioCAJSSIAkgBmoqAgAgGyoCAJSSICYqAgCSOAIAIApBBGohCiALQQRqIQsgB0EEaiEHIAlBBGohCSABQQRqIQEgCEF/aiIIDQALCyAUIAxqIRQgFyAMaiEXIBkgDGohGSAaIAxqIRogEUEBaiERIBxBBGohCCAcQQdqIgYgBEgNAAsLAkAgCCAETg0AIAVBAUgNACAFQX9qIRIgBUEBcSEVIAVBfHEhJiAFQQRJIAMgBEECdGogAEsgAyAIQQJ0aiAAIAVBAnQiHWoiBklxIAIgBSAEbEECdGogAEsgAiAIIAVsQQJ0aiIBIAZJcSAdQQBIcnJyIQ4DQCADIAhBAnRqIQdBACEGAkACQCAODQAgB/0JAgAhICAmIQsgACEGIAEhCgNAIAYgBv0AAgAgCv0AAgAgIP3mAf3kAf0LAgAgBkEQaiEGIApBEGohCiALQXxqIgsNAAsgJiEGICYgBUYNAQsgBiEKAkAgFUUNACAAIAZBAnQiCmoiCyALKgIAIAIgCCAFbEECdGogCmoqAgAgByoCAJSSOAIAIAZBAXIhCgsgBiASRg0AIApBAnQhBiAFIAprIQsDQCAAIAZqIgogCioCACABIAZqIgkqAgAgByoCAJSSOAIAIApBBGoiCiAKKgIAIAlBBGoqAgAgByoCAJSSOAIAIAZBCGohBiALQX5qIgsNAAsLIAEgHWohASAIQQFqIgggBEcNAAsLC80FBQV/AnsBfwF7Bn8CQCADQQFIDQBBACEEAkAgA0EISQ0AIAEgA0EMbCIFaiAASyABIANBA3RqIgYgACAFaiIFSXENACAGIABLIAEgA0ECdGoiBiAFSXENACAGIABLIAUgAUtxDQAgA0EDdCEHIANBAnQhCCAC/RMhCf0MAAAAAAEAAAACAAAAAwAAACEKIANB/P///wdxIgQhCyABIQUDQCAAIAr9DAMAAAADAAAAAwAAAAMAAAD9tQEiDP0bAEECdGoiBiAG/QkCACAAIAz9GwFBAnRqIg0qAgD9IAEgACAM/RsCQQJ0aiIOKgIA/SACIAAgDP0bA0ECdGoiDyoCAP0gAyAF/QACACAJ/eYB/eQBIgz9HwA4AgAgDSAM/R8BOAIAIA4gDP0fAjgCACAPIAz9HwM4AgAgBkEEaiIQIBD9CQIAIA1BBGoiECoCAP0gASAOQQRqIhEqAgD9IAIgD0EEaiISKgIA/SADIAUgCGr9AAIAIAn95gH95AEiDP0fADgCACAQIAz9HwE4AgAgESAM/R8COAIAIBIgDP0fAzgCACAGQQhqIgYgBv0JAgAgDUEIaiIGKgIA/SABIA5BCGoiDSoCAP0gAiAPQQhqIg4qAgD9IAMgBSAHav0AAgAgCf3mAf3kASIM/R8AOAIAIAYgDP0fATgCACANIAz9HwI4AgAgDiAM/R8DOAIAIAVBEGohBSAK/QwEAAAABAAAAAQAAAAEAAAA/a4BIQogC0F8aiILDQALIAQgA0YNAQsgA0ECdCEOIANBA3QhDyADIARrIQYgACAEQQxsaiEFIAEgBEECdGohAANAIAUgBSoCACAAKgIAIAKUkjgCACAFQQRqIg0gDSoCACAAIA5qKgIAIAKUkjgCACAFQQhqIg0gDSoCACAAIA9qKgIAIAKUkjgCACAFQQxqIQUgAEEEaiEAIAZBf2oiBg0ACwsLlAMDA38CewR9QQAhBSABQQAgBEEEdPwLAAJAIANBAUgNAANAIAEgAigCACIGQQR0aiIHIAf9AAAAIAAgAkEEaigCACIHQQxsav0AAAAgACAGQQxsav0AAAAiCP3lASIJIAAgAkEIaigCACIGQQxsav0AAAAgCP3lASIIIAj9DQQFBgcICQoLAAECAwwNDg/95gEgCCAJIAn9DQQFBgcICQoLAAECAwwNDg/95gH95QEiCSAJ/Q0EBQYHCAkKCwABAgMMDQ4PIgn95AH9CwAAIAEgB0EEdGoiByAH/QAAACAJ/eQB/QsAACABIAZBBHRqIgYgBv0AAAAgCf3kAf0LAAAgAkEMaiECIAVBA2oiBSADSA0ACwsCQCAEQQFIDQAgASECA0AgAkEIakMAAIA/IAFBBGoqAgAiCiAKlCABKgIAIgsgC5SSIAFBCGoqAgAiDCAMlJKRQ8y8jCuSlSINIAyUOAIAIAJBBGogDSAKlDgCACACIA0gC5Q4AgAgAUEQaiEBIAJBDGohAiAEQX9qIgQNAAsLCwBGBG5hbWUACwpjbG90aC53YXNtAR4EAAVhbGxvYwEFYmxlbmQCBGFkZDMDB25vcm1hbHMHEgEAD19fc3RhY2tfcG9pbnRlcgA4CXByb2R1Y2VycwEMcHJvY2Vzc2VkLWJ5AQxVYnVudHUgY2xhbmcRMTguMS4zICgxdWJ1bnR1MSkAQg90YXJnZXRfZmVhdHVyZXMEKwtidWxrLW1lbW9yeSsPbXV0YWJsZS1nbG9iYWxzKwhzaWduLWV4dCsHc2ltZDEyOA=="), (c) => c.charCodeAt(0)))).instance.exports, need = (nv * 3 * (K + 3 + (FILM ? D3.info.modes : 0)) + idx.length + nv * 8) * 4 + 2e5;
      e.memory.grow(Math.ceil(need / 65536));
      const F = (n, src) => {
        const p = e.alloc(n * 4 + 64), a = new Float32Array(e.memory.buffer, p, n);
        return src && a.set(src), { p, a };
      }, ix = e.alloc(idx.length * 4);
      return new Uint32Array(e.memory.buffer, ix, idx.length).set(idx), { e, F, ix, mean: F(nv * 3, mean), modes: F(nv * 3 * K, modes), pos: F(nv * 3 + 4, mean), nor: F(nv * 4), c: F(K + 4) };
    } catch {
      return null;
    }
  })(), modesF = WA ? WA.modes.a : new Float32Array(modes), pos = WA ? WA.pos.a.subarray(0, nv * 3) : new Float32Array(mean), nor = WA ? WA.nor.a.subarray(0, nv * 3) : new Float32Array(nv * 3), tg = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage), aN = new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage);
  tg.setAttribute("position", aP), tg.setAttribute("normal", aN), tg.setAttribute("uv", new T.BufferAttribute(B("tUV"), 2));
  {
    const n = mean.length / 3, l = new Float32Array(n * 2), [cx, , cz] = info.lr ? info.lr[0] : info.corners[0], [sx, sy, sz] = info.lr ? info.lr[1] : info.stakes[0], d = Math.hypot(sx - cx, sz - cz), hx = (sx - cx) / d, hz = (sz - cz) / d;
    for (let i = 0; i < n; i++)
      l[i * 2] = (mean[i * 3] - sx) * hx + (mean[i * 3 + 2] - sz) * hz, l[i * 2 + 1] = (mean[i * 3 + 1] - sy) * (info.lk || 1.156);
    tg.setAttribute("aL", new T.BufferAttribute(l, 2));
  }
  {
    const n = mean.length / 3, q = new Float32Array(n * 3).fill(9), A = S.fade ? info.guys.slice(2, 4).map((g) => g.a * 3) : [];
    for (let i = 0; i < n; i++) for (const a of A) {
      const x = mean[i * 3] - mean[a], y = mean[i * 3 + 1] - mean[a + 1], z = mean[i * 3 + 2] - mean[a + 2];
      x * x + y * y + z * z < q[i * 3] ** 2 + q[i * 3 + 1] ** 2 + q[i * 3 + 2] ** 2 && (q[i * 3] = x, q[i * 3 + 1] = y, q[i * 3 + 2] = z);
    }
    S.fade && tg.setAttribute("aT", new T.BufferAttribute(q, 3));
  }
  if (LIFT) {
    tg.setAttribute("aR", new T.BufferAttribute(new Float32Array(mean), 3));
    const g = new T.BufferGeometry();
    g.setAttribute("position", tg.attributes.aR), g.setIndex(new T.BufferAttribute(idx, 1)), g.computeVertexNormals(), tg.setAttribute("aRn", g.attributes.normal);
  }
  {
    const d = B("tAtt");
    if (S.id === "cloud-up") {
      const P = B("tPid");
      for (let i = 0; i < P.length; i++) P[i] === 0 && (d[i * 3] = d[i * 3 + 1] = d[i * 3 + 2] = 0.5);
    }
    tg.setAttribute("aD", new T.BufferAttribute(d, 3));
  }
  tg.setAttribute("aPid", new T.BufferAttribute(B("tPid"), 1)), tg.setAttribute("aA", new T.BufferAttribute(B("tAO"), 1, !0)), tg.setIndex(new T.BufferAttribute(idx, 1));
  let LMw = null;
  const CF = new Float32Array(K), LV = S.gusts, LK = FILM ? D3.info.modes : 0, LN = LIFT ? D3.info.frames : 0, LE = XP ? 1e9 : LN, LC = FILM && D3.B("lC"), LT = FILM && D3.B("lT"), lk1 = LIFT ? D3.info.cmax / 32767 / 127 : 0, LM = FILM ? (() => {
    const a = D3.B("lM"), w = WA ? LMw = WA.F(a.length) : null, o = w ? w.a : new Float32Array(a.length), n = mean.length / 3;
    for (let i = 0; i < a.length; i += n) {
      let p = 0;
      const mq = D3.info.mq ? D3.info.mq[i / n / 3 | 0] : 1;
      for (let j = 0; j < n; j++)
        p = p + a[i + j] << 24 >> 24, o[i + j] = p * mq;
    }
    return o;
  })() : null, top0 = LIFT ? mean.reduce((m, y, i) => i % 3 === 1 && y > m ? y : m, 0) : 0;
  let gapC = 0, gapI = 0;
  const rise = (a, b, x) => (x = clamp((x - a) / (b - a), 0, 1), x * x * x * (x * (6 * x - 15) + 10));
  function part(t2) {
    const a = rise(0.04, 0.66, sp), b = rise(0.04, 0.66, sp - 0.03), f = still ? 0 : hold * sst(0.45, 0.8, sp), y = f * 0.012 * Math.sin(t2 * 0.8), sx = f * 0.012 * Math.sin(t2 * 0.7), sz = f * 0.012 * Math.sin(t2 * 0.55 + 1);
    for (let q = 0; q < nv * 3; q += 3) {
      const h = top0 - mean[q + 1];
      pos[q] += sx * h, pos[q + 1] += YC * lerp(a, b, Math.min(1, h / top0)) + y + gapC, pos[q + 2] += sz * h;
    }
  }
  function lift(t2) {
    if (XP) return part(t2);
    if (!FILM || Lf <= 0) return;
    const n = nv, f = Math.min(Lf, LN - 1.001), i = Math.floor(f), u = f - i;
    for (let k = 0; k < LK; k++) {
      const c = lerp(LC[i * LK + k], LC[(i + 1) * LK + k], u) * lk1, o = k * n * 3;
      if (LMw) {
        WA.e.add3(WA.pos.p, LMw.p + o * 4, c, n);
        continue;
      }
      for (let j = 0, q = 0; j < n; j++, q += 3)
        pos[q] += c * LM[o + j], pos[q + 1] += c * LM[o + n + j], pos[q + 2] += c * LM[o + 2 * n + j];
    }
    const a = i * 3, ty = lerp(LT[a + 1], LT[a + 4], u) + Math.pow(f / LN, 4) * 2.6, tx = lerp(LT[a], LT[a + 3], u), tz = lerp(LT[a + 2], LT[a + 5], u), e = still ? 0 : hold * sst(30, 80, f), sx = e * 0.055 * Math.sin(t2 * 1.15), sz = e * 0.045 * Math.sin(t2 * 0.9 + 1);
    for (let q = 0; q < n * 3; q += 3) {
      const h = top0 - mean[q + 1];
      pos[q] += tx + sx * h, pos[q + 1] += ty, pos[q + 2] += tz + sz * h;
    }
  }
  const LA = LIFT && D3.B("lA");
  let c0 = null, n0 = null, taut = null;
  function tame() {
    if (!MDW) return;
    if (!taut) {
      const c2 = calm0, P = B("tPid"), L = seams.map((g) => g[0]).filter((i) => c2[i * 3 + 1] > 0.12);
      taut = new Float32Array(nv);
      for (let i = 0; i < nv; i++) {
        let d = 9;
        const x = c2[i * 3], y = c2[i * 3 + 1], z = c2[i * 3 + 2];
        for (const j of L) {
          const e = (c2[j * 3] - x) ** 2 + (c2[j * 3 + 1] - y) ** 2 + (c2[j * 3 + 2] - z) ** 2;
          e < d && (d = e);
        }
        let k = 0.22 + 0.78 * sst(0, 0.3, Math.sqrt(d));
        S.id === "mongar" ? (k *= 0.06 + 0.94 * sst(0.04, 0.4, Math.min(Math.hypot(x, y - 0.95, z - 0.5), Math.hypot(x, y - 0.95, z + 0.5))), P[i] === 41 && (k *= 0.5)) : P[i] <= 2 && (k *= P[i] === 2 ? 0.55 : 0.2), taut[i] = k;
      }
      for (const g of seams) {
        let k = 1;
        for (const i of g) k = Math.min(k, taut[i]);
        for (const i of g) taut[i] = k;
      }
    }
    const c = calm0;
    for (let j = 0, q = 0; j < nv; j++, q += 3) {
      const k = taut[j];
      pos[q] = c[q] + (pos[q] - c[q]) * k, pos[q + 1] = c[q + 1] + (pos[q + 1] - c[q + 1]) * k, pos[q + 2] = c[q + 2] + (pos[q + 2] - c[q + 2]) * k;
    }
  }
  const seams = (() => {
    const m = /* @__PURE__ */ new Map(), o = [];
    for (let i = 0; i < nv; i++) {
      const k = Math.round(mean[i * 3] * 2e4) + "," + Math.round(mean[i * 3 + 1] * 2e4) + "," + Math.round(mean[i * 3 + 2] * 2e4), g = m.get(k);
      g ? g.push(i) : m.set(k, [i]);
    }
    for (const g of m.values()) g.length > 1 && o.push(Int32Array.from(g));
    return o;
  })();
  function sew() {
    for (const g of seams) {
      let x = 0, y = 0, z = 0, l = 255;
      for (const i of g)
        x += n0[i * 3], y += n0[i * 3 + 1], z += n0[i * 3 + 2], l = Math.min(l, LA[i]);
      const d = 1 / (Math.hypot(x, y, z) || 1);
      for (const i of g)
        n0[i * 3] = x * d, n0[i * 3 + 1] = y * d, n0[i * 3 + 2] = z * d, LA[i] = l;
    }
  }
  function hold_() {
    for (const g of seams) {
      const n = g.length;
      for (let c = 0; c < 3; c++) {
        let s = 0;
        for (let j = 0; j < n; j++) s += pos[g[j] * 3 + c];
        s /= n;
        for (let j = 0; j < n; j++) pos[g[j] * 3 + c] = s;
      }
    }
  }
  function rest() {
    const w = 1 - sst(8, 36, Lf);
    if (!(w <= 0)) {
      if (!c0) {
        c0 = calm0;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(c0, 3)), g.setIndex(new T.BufferAttribute(idx, 1)), g.computeVertexNormals(), n0 = g.attributes.normal.array;
        for (let i = 0; i < n0.length; i++) n0[i] *= D3.info.sg;
        sew();
      }
      for (let j = 0, q = 0; j < nv; j++, q += 3) {
        const d = (pos[q] - c0[q]) * n0[q] + (pos[q + 1] - c0[q + 1]) * n0[q + 1] + (pos[q + 2] - c0[q + 2]) * n0[q + 2], l = Math.max(0, LA[j] * 78e-5 - 6e-3), x = -d;
        if (x > l * 0.6) {
          const s = l * 0.4 + 1e-4, y = l * 0.6 + s * (1 - Math.exp(-(x - l * 0.6) / s)), e = (x - y) * w;
          pos[q] += e * n0[q], pos[q + 1] += e * n0[q + 1], pos[q + 2] += e * n0[q + 2];
        }
      }
    }
  }
  function cloth(t2, kmh2) {
    CF.fill(0);
    const lv = kmh2 <= LV[0] ? 0 : kmh2 <= LV[1] ? (kmh2 - LV[0]) / (LV[1] - LV[0]) : 1 + (kmh2 - LV[1]) / (LV[2] - LV[1]), a = Math.min(1, Math.floor(lv)), f = clamp(lv - a, 0, S.gustCap || 1.05), pw = 1 + 0.2 * Math.min(1, kmh2 / 20), still_ = kmh2 < LV[0] ? kmh2 / LV[0] : 1;
    for (const [l, w] of [[a, 1 - f], [a + 1, f]]) {
      if (w <= 0) continue;
      const ft = t2 * 30 % nf, i = Math.floor(ft), u = ft - i, j = (i + 1) % nf, o = l * nf * K;
      for (let k = 0; k < K; k++) {
        let c = lerp(coef[o + i * K + k], coef[o + j * K + k], u);
        l === 0 && still_ < 1 && (c = lerp(calm[k], c, still_)), CF[k] += c * w * cs * pw;
      }
    }
    const n = nv * 3;
    if (WA ? (WA.c.a.set(CF), WA.e.blend(WA.pos.p, WA.mean.p, WA.modes.p, WA.c.p, K, n)) : pos.set(mean), !WA) for (let k = 0; k < K; k++) {
      const c = CF[k], o = k * n;
      for (let i = 0; i < n; i++) pos[i] += c * modesF[o + i];
    }
    if (LIFT && tame(), rest(kmh2), hold_(), lift(t2), WA) {
      WA.e.normals(WA.pos.p, WA.nor.p, WA.ix, idx.length, nv), aP.needsUpdate = aN.needsUpdate = !0;
      return;
    }
    nor.fill(0);
    for (let i = 0; i < idx.length; i += 3) {
      const a2 = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ax2 = pos[a2], ay = pos[a2 + 1], az = pos[a2 + 2], ux = pos[b] - ax2, uy = pos[b + 1] - ay, uz = pos[b + 2] - az, vx = pos[c] - ax2, vy = pos[c + 1] - ay, vz = pos[c + 2] - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      nor[a2] += x, nor[a2 + 1] += y, nor[a2 + 2] += z, nor[b] += x, nor[b + 1] += y, nor[b + 2] += z, nor[c] += x, nor[c + 1] += y, nor[c + 2] += z;
    }
    for (let i = 0; i < n; i += 3) {
      const l = 1 / (Math.sqrt(nor[i] ** 2 + nor[i + 1] ** 2 + nor[i + 2] ** 2) + 1e-12);
      nor[i] *= l, nor[i + 1] *= l, nor[i + 2] *= l;
    }
    aP.needsUpdate = aN.needsUpdate = !0;
  }
  const calm = new Float32Array(K);
  for (let k = 0; k < K; k++) {
    let s = 0;
    for (let i = 0; i < nf; i++) s += coef[i * K + k];
    calm[k] = s / nf;
  }
  const lc = document.createElement("canvas");
  lc.width = 4096, lc.height = 256;
  let lz = 0;
  {
    const g = lc.getContext("2d");
    g.fillStyle = "#000", g.fillRect(0, 0, 4096, 256), g.fillStyle = "#fff";
    const [vx, vy, vw, vh] = $("mark").closest("svg").getAttribute("viewBox").split(" ").map(Number), tw = vw + 120 + S.num.w, k = 4e3 / tw;
    lz = 0.548 * tw / vw * 4096 / 4e3, g.setTransform(k, 0, 0, k, 48 - vx * k, 128 - (vy + vh / 2) * k), g.fill(new Path2D($("mark").getAttribute("d")), "evenodd"), g.translate(vw + 120, 0), g.fill(new Path2D(S.num.d), "evenodd");
  }
  const lt = new T.CanvasTexture(lc);
  lt.anisotropy = 8, PART = 1;
  const flyM = patch(new T.MeshPhysicalMaterial({ color: 16777215, roughness: 0.56, side: T.DoubleSide, sheen: RAIN ? 0 : 0.12, sheenRoughness: 0.45, sheenColor: new T.Color(...S.sheen), specularIntensity: RAIN ? 1 : 0.36 }), {
    vp: (LIFT ? "attribute vec3 aR,aRn;varying vec3 vR,vRn;" : "") + (S.fade ? "attribute vec3 aT;varying vec3 vT;" : "") + "attribute vec3 aD;attribute vec2 aL;attribute float aPid,aA;varying vec3 vD,vW,vNw;varying vec2 vU,vL;varying float vP,vA;",
    v: "vD=aD;vP=aPid;vA=aA;vU=uv;vL=aL;vW=position;vNw=normal;" + (LIFT ? "vR=aR;vRn=aRn;" : "") + (S.fade ? "vT=aT;" : ""),
    fp: `${LIFT ? "varying vec3 vR,vRn;uniform float gone;" : `
#define vR vW
#define vRn vNw
`}${S.fade ? "varying vec3 vT;" : ""}varying vec3 vD,vW,vNw;varying vec2 vU,vL;varying float vP,vA;uniform sampler2D crump,speck,logo;uniform vec4 lp;uniform vec3 sunD,sunC;float fSn,fHem,fDome,fSt,fLogo=0.;uniform vec3 bulbs[12];${RAIN ? `uniform float rt,wet;float wF=0.,wM=0.;vec2 wN=vec2(0.);${RND}
     /* beads that sit where they fell, swell and are replaced */
     vec3 bead(vec2 p,float s,float fw,float am){float vis=1.-smoothstep(.15,.40,fw/s);if(vis<=0.)return vec3(0.);vec2 g=p/s,i=floor(g);vec4 h=r4(i+s*977.);float t=fract(rt*(.03+.06*h.z)+h.x);vec2 v=fract(g)-.5-(h.xy-.5)*.46;v.y*=mix(1.,.72,h.z);float r=(.13+.27*h.w*h.w)*smoothstep(0.,.12,t)*(1.-smoothstep(.96,1.,t))*step(1.-am,h.z)+1e-4,l=length(v)/r,m=(1.-smoothstep(.72,1.02,l));return vec3(v/r*m,m)*vis;}
     /* one drop per cell slides down, leaving a wet thread and a few small beads behind it */
     vec3 rill(vec2 p,float w,float hh,float sp,float am,float fw){float vis=1.-smoothstep(.0014,.0036,fw);if(vis<=0.)return vec3(0.);float c=floor(p.x/w);vec4 a=r4(vec2(c,w*631.));float y=p.y/hh+rt*sp*(.45+1.1*a.x)+a.y*9.,k=floor(y),f=y-k;vec4 b=r4(vec2(c+k*7.,w*91.+k));if(b.z>am)return vec3(0.);
       float wg=(sin(p.y*37.+b.x*6.3)*.13+sin(p.y*117.+b.y*6.3)*.05),dx=((fract(p.x/w)-.5)-(b.x-.5)*.42-wg)*w,dy=(f-.10)*hh;float r=.0015+.0011*b.y,l=length(vec2(dx,dy*(dy>0.?.42:.95)))/r,m=1.-smoothstep(.70,1.02,l);
       float tw=mix(.0011,.0004,f)*step(.10,f)*(1.-smoothstep(.55,.98,f))+1e-5,tm=(1.-smoothstep(.55,1.,abs(dx)/tw));vec2 q=vec2(dx,p.y-(floor(p.y/.0052)+.5)*.0052)/(.0007+.0006*a.z);float qm=(1.-smoothstep(.6,1.,length(q)))*step(.14,f)*step(f,.92);
       vec3 o=vec3(vec2(dx,dy*.45)/r*m,m);o=mix(o,vec3(q*.9,.9),qm*(1.-m));o.x+=dx/tw*tm*.75*(1.-m)*(1.-qm);o.z=max(o.z,tm*.55);return o*vis;}` : ""}
     float occ(vec3 a,vec3 b,vec3 c,vec3 r){a=(a-c)/r;b=(b-c)/r;vec3 d=b-a;float t=clamp(-dot(a,d)/dot(d,d),0.,1.);return smoothstep(.84,1.10,length(a+d*t));}vec2 fB;${NOISE}
     float ln(float x,float w){float f=fwidth(x);return (1.-smoothstep(w,w+f*1.3,abs(x)))*min(1.,w*2.6/f);}`,
    color: `{vec2 u=vU;float pid=floor(vP+.5);float flap=${MDW ? "step(39.5,pid)*step(pid,40.5)" : "step(15.,pid)"};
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
      ${MDW ? `float tape=(1.-smoothstep(.0078,.0088,vD.y))*(1.-flap);green*=1.-.10*seam;green=mix(green,${v3(S.trim)},max(tape,flap));` : "green*=1.-.20*seam-.13*brow;"}green*=1.-.45*st*run;fSt=max(max(seam*.55,brow*.35),flap*.45)+rip*.22;
      ${MDW ? "" : "green=mix(green,green*.70,flap*.55);"}
      if(flap>.5){float e=min(abs(u.x+.024),abs(u.x-.030));green*=1.-.4*ln(e-.0025,.0005)*run;green*=.9+.1*smoothstep(0.,.004,abs(u.x-.003));}
      /* hem binding */
      fHem=1.-smoothstep(${MDW ? `mix(${S.hemW.toFixed(3)},.012,step(40.5,pid)),mix(${S.hemW.toFixed(3)},.012,step(40.5,pid))+.0014` : ".0105,.0118"},vD.z);vec3 bind=${v3(S.hem)};green=mix(green,bind*(1.+.5*sin(vD.z*4200.)*tv),fHem);
      green*=1.-.35*(smoothstep(${MDW ? ".05,.034" : ".030,.012"},vD.z)*(1.-fHem));${S.fade ? `green=mix(green,${v3(S.fade)},smoothstep(.55,.06,vR.y)*.85*(1.-fHem)*(1.-flap)*(${S.fadeP.map((p) => `step(abs(pid-${p}.),.5)`).join("+")}));` : ""}
      ${S.fade ? "{float d=length(vT),w=fwidth(d);green*=1.-.20*(1.-smoothstep(.026,.026+w,d));green*=1.-.40*ln(d-.0225,.0006);}" : ""}
      /* printed name */
      vec2 lq=(vL-lp.xy)/vec2(lp.z,lp.z*.0625)+.5;float lg_=texture2D(logo,lq).r;if(abs(pid-lp.w)<.5){vec2 q=lq;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){fLogo=lg_;green=mix(green,${v3(S.ink)},fLogo*.93);}}
      /* wind-packed grains, thick along the pole seams and the lee panels */
      vec3 nw=normalize(vRn);float upw=nw.y;
${MDW ? "fSn=0.;fDome=0.;diffuseColor.rgb=green;" : `float dens=.02+.42*smoothstep(.40,.74,fb(u*2.6+pid*7.))+.30*exp(-vD.x*22.)+.22*exp(-vD.y*26.)+.16*smoothstep(.35,.95,upw)+.16*exp(-vD.z*9.);
      dens*=mix(.42,1.0,storm)*smoothstep(-.15,.25,upw+.1);dens*=(abs(pid-lp.w)<.5&&abs(vL.x-lp.x)<lp.z*.6&&abs(vL.y-lp.y)<lp.z*.12)?.35:1.;dens*=.55+.6*fb(vR.xz*4.+vR.y*3.);
      vec4 s1=texture2D(speck,u*1.12+pid*.37,-1.2),s2=texture2D(speck,u.yx*2.7+.21+pid*.11,-1.2);
      float th1=1.-clamp(dens,0.,.85),th2=1.-clamp(dens*1.25,0.,.9);
      float g1=smoothstep(th1-.04,th1+.04,s1.r/max(s1.g,.08))*smoothstep(.15,.75,s1.g),g2=smoothstep(th2-.04,th2+.04,s2.r/max(s2.g,.08))*smoothstep(.15,.75,s2.g);fDome=max(s1.b*g1,s2.b*g2*.5);
      fSn=max(g1,g2*.85);
      fSn=max(fSn,smoothstep(.55,1.0,exp(-vD.x*95.)*1.15*smoothstep(.42,.7,fb(vec2(vR.y*9.,vR.x*9.)))*smoothstep(.1,.5,upw)+(s2.b-.3)*.3)*.85);
      float film=.012*smoothstep(.45,.9,fb(u*7.+3.))*smoothstep(.2,.9,upw);
      ${XP ? "{float k=1.-smoothstep(.05,.75,white);fSn*=k;film*=k;}" : ""}diffuseColor.rgb=mix(mix(green,vec3(.5,.54,.56),film),vec3(.84,.87,.90),fSn);`}${XP ? `{vec3 q=normalize(vNw)*(gl_FrontFacing?1.:-1.);float f=max(0.,dot(q,normalize(vec3(-.62,.62,.62)))),u=.5+.5*q.y;diffuseColor.rgb*=mix(1.,${(S.wAl ?? 0.6).toFixed(2)}*(.30+.48*f+.34*u*u),white);}` : ""}
      vec2 cr=(texture2D(crump,u*1.7+pid*.13).xy*2.-1.)*${MDW ? ".040" : ".030"}+(texture2D(crump,u.yx*4.3+.4).xy*2.-1.)*.010;${LIFT ? "cr*=1.-.85*white;" : ""}
      
      fB=cr*(1.-fHem)+vec2(sign(fract(g.x)-.5)*gl.x,sign(fract(g.y)-.5)*gl.y)*vis*${MDW ? ".022" : ".10"};
      ${RAIN ? `{vec3 rn=normalize(vRn),aw=fwidth(vR);bool fz=abs(rn.z)>abs(rn.x);vec2 p=vec2(fz?vR.x:vR.z,vR.y*1.22);float fw=max(aw.y*1.22,fz?aw.x:aw.z),steep=smoothstep(.12,.45,sqrt(max(0.,1.-rn.y*rn.y)));
        vec3 a=bead(p,.0030,fw,.85),b=bead(p*mat2(.8,.6,-.6,.8)+3.1,.0062,fw,.50),c=rill(p,.021,.30,.26,.62,fw)*steep,d=rill(p+vec2(.013,.2),.037,.52,.48,.55,fw)*steep;
        vec3 o=a*.8;o=mix(o,b,b.z);o=mix(o,c,smoothstep(0.,.3,c.z));o=mix(o,d,smoothstep(0.,.3,d.z));o*=(1.-.8*fHem)*wet*(gl_FrontFacing?1.:0.);wN=o.xy;wM=o.z;
        float sh=fb(vec2(p.x*9.,p.y*2.6+rt*.55))*.6+fb(p*24.+vec2(0.,rt*.9))*.4;wF=wet*(.55+.45*smoothstep(.35,.62,sh));
        fB*=mix(1.,.45,wF);fB+=(vec2(vn(p*vec2(70.,26.)+vec2(0.,rt*2.2)),vn(p*vec2(70.,26.)+vec2(7.,rt*2.2)))-.5)*.05*wF*steep;
        diffuseColor.rgb*=mix(1.,.80,wF)*(1.-.22*wM)*(1.-.30*wM*wN.y);}` : ""}
    }`,
    rough: `roughnessFactor=mix(mix(.50,.64,smoothstep(.2,.8,fb(vU*5.))),.8,max(fSn,fHem));${RAIN ? "roughnessFactor=mix(mix(roughnessFactor,.27,wF),.07,wM);" : ""}`,
    normal: `{vec3 dp1=dFdx(vViewPosition),dp2=dFdy(vViewPosition);vec2 d1=dFdx(vU),d2=dFdy(vU);vec3 a=cross(dp2,normal),b=cross(normal,dp1);vec3 tt=a*d1.x+b*d2.x,bb=a*d1.y+b*d2.y;float iv=inversesqrt(max(dot(tt,tt),dot(bb,bb))+1e-20);
      vec2 k=fB;normal=normalize(normal-(tt*k.x+bb*k.y)*iv*-1.);
      /* raised edges of seams, hem and snow from their height field */
      float hgt=.0009*(1.-smoothstep(.0,.0095,vD.x))+.0012*fHem+.0032*fDome;vec2 dh=vec2(dFdx(hgt),dFdy(hgt));vec3 r1=cross(dp2,normal),r2=cross(normal,dp1);float det=dot(dp1,r1);vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal+gr*.9);${RAIN ? "if(wM>.002){vec3 rn=normalize(vRn);vec3 sd_=abs(rn.z)>abs(rn.x)?vec3(1.,0.,0.):vec3(0.,0.,1.);vec3 up_=normalize(vec3(0.,1.,0.)-rn*rn.y+1e-4);normal=normalize(normal+mat3(viewMatrix)*(sd_*wN.x+up_*wN.y)*.80);}" : ""}}`,
    emis: `{vec3 nn=inverseTransformDirection(normal,viewMatrix);vec3 back=vec3(0.);
      #ifdef ENVMAP_TYPE_CUBE_UV
      back=textureCubeUV(envMap,-nn,1.).rgb;
      #endif
      vec3 tr=${S.fade ? `mix(${v3(S.tr)},${v3(S.fade)},smoothstep(.55,.06,vR.y)*.8*(${S.fadeP.map((p) => `step(abs(vP-${p}.),.5)`).join("+")}))` : v3(S.tr)}*(1.-fSn)*(1.-fHem);back*=envT;
      float thru=max(0.,dot(-nn,sunD));
      totalEmissiveRadiance+=tr*(back*.075*mix(.55,1.,vA)+sunC*thru*.045)${LIFT ? "*(gl_FrontFacing?1.:1.+1.6*smoothstep(0.,.4,cov))" : ""}*(1.-.88*fLogo)${MDW ? "*(1.-.55*max((1.-smoothstep(.0078,.0088,vD.y)),step(39.5,vP)))*(.95+.10*fb(vU*3.)+dot(fB,vec2(.8,.6)))" : ""};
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
        if(lampW.y>.01){vec3 H=${v3(S.H || [0.45, 0.62, -0.1])}+sw*.6,D=normalize(${v3(S.Dt || [-0.87, -0.1, 0.88])}+vec3(0.,.05*sin(time*.4),0.)+vec3(sin(time*.23)*.10,0.,0.));vec3 d=p-H;float r2=dot(d,d);d/=sqrt(r2);float nl=max(0.,dot(n,d)),c=dot(d,D);
          float o=mix(.4,1.,occ(H,p,vec3(-.30,.29,.40),vec3(.15,.27,.11)));float h=NEAR(H);
          e+=lampW.y*(nl/(r2+.02)*o*(smoothstep(.90,.975,c)*2.0+smoothstep(.80,.93,c)*.5+smoothstep(.1,.9,c)*.22)+${MDW ? ".27" : ".13"});hot+=lampW.y*(exp(-h/.004)*.8+exp(-h/.05)*.2);}
        if(lampW.z>.01){float s=0.,k=0.;for(int i=0;i<12;i++){vec3 q=bulbs[i]+sw*.3;vec3 d=p-q;float r2=dot(d,d);s+=max(0.,dot(n,d)/sqrt(r2))/(r2+.012);float h=NEAR(q);k+=(exp(-h/.00035)*2.6+exp(-h/.0040)*.55)*smoothstep(-.1,.25,dot(q-vec3(0.,.3,0.),n));}
          e+=lampW.z*(s*.055+.16);hot+=lampW.z*k;}
        float block=(1.-fSn*.82)*(1.-fHem*.96)*(1.-clamp(fSt,0.,.85));
        e*=.62+.38*smoothstep(-.2,1.,dot(inverseTransformDirection(normal,viewMatrix),-V));e*=clamp(.96+dot(fB,vec2(1.3,1.0)),.55,1.5);
        vec3 g=TR*e*tub+(TR*1.1+vec3(.10,.035,.010)*hot)*hot*tub;
        #ifdef USE_MAP
        #endif
        totalEmissiveRadiance+=${LIFT ? "gone*" : ""}lampC*g*block${RAIN ? "*(1.+wM*(.10-.85*wN.y))*(1.-.10*wF)" : ""}*(1.-.82*fLogo)*mix(1.,.86,fb(vU*9.));}}`,
    ao: `{${MDW ? "reflectedLight.directDiffuse*=" + (RAIN ? ".9" : ".42") + ";reflectedLight.directSpecular*=" + (RAIN ? "1." : ".2") + ";" : ""}float a=clamp(vA,0.,1.);reflectedLight.indirectDiffuse*=mix(a,1.,.12);reflectedLight.indirectSpecular*=a*a${RAIN ? "*(1.+2.6*wF+7.*wM)" : ""};if(!gl_FrontFacing){reflectedLight.indirectDiffuse*=${LIFT ? "mix(.25," + (S.fade ? "1.25" : ".9") + ",smoothstep(0.,.4,cov))" : ".25"};reflectedLight.indirectSpecular*=.05;}}`,
    draws: !0,
    last: ST === "drawing" ? `if(vW.x>bp-.012){vec3 N=normalize(vNormal),V=normalize(vViewPosition);float nv=abs(dot(N,V)),fw=fwidth(nv);
        float px=length(vec2(dFdx(vU.x),dFdy(vU.x))),py=length(vec2(dFdx(vU.y),dFdy(vU.y)));
        float sw=max(fwidth(vD.x),1e-6),hw=max(fwidth(vD.z),1e-6),bw=max(fwidth(vD.y),1e-6);float seam=1.-smoothstep(.75,1.7,vD.x/sw),hem=1.-smoothstep(1.0,2.0,vD.z/hw);seam=max(seam,.8*(1.-smoothstep(.5,1.4,abs(vD.x-.0098)/sw))*(1.-smoothstep(.003,.006,sw)));hem=max(hem,.8*(1.-smoothstep(.5,1.4,abs(vD.z-.03)/hw)));
        vec2 g=abs(fract(vU/.10-.5)-.5)*.10;float grid=(1.-smoothstep(.7,1.5,g.x/max(px,1e-6)))+(1.-smoothstep(.7,1.5,g.y/max(py,1e-6)));
        float rim=1.-smoothstep(.8,2.4,nv/max(fw,.012)),logo=fLogo;
        float ink=clamp(max(max(seam,hem),max(rim*.9,logo*.92)),0.,1.);float l=max(ink,min(grid,1.)*.10);
        float edge=smoothstep(.030,.0,abs(vW.x-bp+.0));l=max(l,edge*.0);
        float hatch=.02+.30*(1.-smoothstep(.2,.9,dot(N,normalize((viewMatrix*vec4(-.5,.8,.4,0.)).xyz))));
        vec3 paper=vec3(2.6);gl_FragColor=vec4(mix(paper*(1.-hatch),vec3(.012,.013,.016),l),1.);}
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.95,.12,.03),smoothstep(.007,.004,abs(vW.x-bp)));` : ST ? "if(cut<4.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.6),smoothstep(.009,.005,cut-vW.x));" : "",
    solid: !0,
    extra: { bulbs: { value: info.bulbs.map((b) => new T.Vector3(...b)) }, crump: { value: X.crumple }, speck: { value: X.speck }, logo: { value: lt }, lp: { value: new T.Vector4(S.lp[0], S.lp[1], lz, info.logoPanel) }, sunD: { value: SUN }, sunC: { value: new T.Color() } }
  }), sunC = new T.Color(), obc = flyM.onBeforeCompile;
  flyM.onBeforeCompile = (s) => {
    obc(s), s.uniforms.sunC = { value: sunC };
  };
  const fly = new T.Mesh(tg, flyM);
  fly.receiveShadow = !MDW, fly.frustumCulled = !1, fly.layers.set(1), scene.add(fly);
  const caster = new T.Mesh(tg, new T.MeshBasicMaterial({ colorWrite: !1, depthWrite: !1, side: T.DoubleSide }));
  if (caster.castShadow = !0, caster.frustumCulled = !1, ST === "slice" || ST === "tour") {
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
    d.onBeforeCompile = (q) => {
      q.uniforms.cut = U.cut, q.vertexShader = q.vertexShader.replace("#include <common>", `#include <common>
varying float wx;`).replace("#include <begin_vertex>", `#include <begin_vertex>
wx=position.x;`), q.fragmentShader = q.fragmentShader.replace("void main() {", "varying float wx;uniform float cut;void main() {if(wx>cut)discard;");
    }, caster.customDepthMaterial = d;
  }
  caster.layers.enable(1), scene.add(caster);
  let inTent;
  {
    const it = info.inner || { x: 0.86, z: 0.56, n: 8, tub: 0.12, h: 0.96 }, P = [], I = [], C = [], tb = it.tub, q = it.h, rings = [[0, 1, 0], [tb, MDW ? 0.985 : 0.95, 0], [tb + 2e-3, MDW ? 0.98 : 0.95, 1], [0.42 * q / 0.96, 0.66, 1], [0.72 * q / 0.96, 0.38, 1], [0.92 * q / 0.96, 0.14, 1], [q, 0, 1]];
    it.prof && rings.splice(0, 9, ...it.prof);
    const out = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * 6.2832, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), it.n) + Math.pow(Math.abs(s), it.n), -1 / it.n);
      out.push([c * k * it.x, s * k * it.z]);
    }
    rings.forEach(([y, s, g2]) => out.forEach(([x, z]) => {
      P.push(x * s + (it.cx || 0), y + 0.012, z * s), C.push(...g2 ? [0.34, 0.35, 0.37] : S.tub);
    }));
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < 48; i++) {
      const a = r * 48 + i, b = r * 48 + (i + 1) % 48;
      I.push(a, a + 48, b, b, a + 48, b + 48);
    }
    if (info.b.inP) {
      const q2 = B("inP"), c = B("inC"), n = c.length / 64;
      P.length = C.length = I.length = 0;
      for (const v of q2) P.push(v);
      for (const v of c) C.push(...v ? [0.34, 0.35, 0.37] : S.tub);
      for (let r = 0; r < n - 1; r++) for (let i = 0; i < 64; i++) {
        const a = r * 64 + i, b = r * 64 + (i + 1) % 64;
        I.push(a, a + 64, b, b, a + 64, b + 64);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)), g.setAttribute("color", new T.Float32BufferAttribute(C, 3)), g.setIndex(I), g.computeVertexNormals();
    const m = patch(new T.MeshStandardMaterial({ vertexColors: !0, roughness: 0.6, side: T.DoubleSide }), { solid: !0, emis: "totalEmissiveRadiance+=vColor*lampC*vec3(.95,.62,.45)*.7;", ao: "reflectedLight.indirectDiffuse*=" + (MDW ? ".75" : ".16") + ";reflectedLight.indirectSpecular*=.03;" }), me = new T.Mesh(g, m);
    me.layers.set(1), me.receiveShadow = !MDW, scene.add(me), inTent = me;
  }
  PART = 1;
  const gh = (() => {
    const n = info.gn, H = heights(), inv = (x) => {
      let a = -1, b = 1;
      for (let i = 0; i < 24; i++) {
        const m = (a + b) / 2;
        5 * m + 40 * m ** 5 < x ? a = m : b = m;
      }
      return (a / (info.gs || 1) + 1) / 2 * (n - 1);
    };
    return (x, z) => {
      const u = clamp(inv(x), 0, n - 1.01), v = clamp(inv(z), 0, n - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j;
      return lerp(lerp(H[j * n + i], H[j * n + i + 1], f), lerp(H[j * n + n + i], H[j * n + n + i + 1], f), g);
    };
  })(), blk = patch(new T.MeshStandardMaterial({ color: 855567, roughness: 0.55 }), { solid: !0 }), web = patch(new T.MeshStandardMaterial({ color: new T.Color(...S.web), roughness: 0.9 }), { solid: !0 }), alu = patch(new T.MeshStandardMaterial({ color: 11449530, metalness: 1, roughness: 0.32 }), { solid: !0 }), pol = patch(new T.MeshStandardMaterial({ color: 5988971, metalness: 1, roughness: 0.28 }), { solid: !0 }), cord = patch(new T.MeshStandardMaterial({ color: 16777215, roughness: 0.75 }), { solid: !0, vp: "varying float vL;", v: "vL=uv.y;", fp: "varying float vL;", color: "diffuseColor.rgb=mix(" + v3(S.cord[0]) + "," + v3(S.cord[1]) + ",step(.86,fract(vL*22.)));" }), V = (x, y, z) => new T.Vector3(x, y, z), hw = new T.Group();
  scene.add(hw);
  const bar = (a, b, r, m, r2 = r) => {
    const d = b.clone().sub(a), me = new T.Mesh(new T.CylinderGeometry(r2, r, d.length(), 10, 1), m);
    return me.position.copy(a).addScaledVector(d, 0.5), me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()), me.castShadow = !0, hw.add(me), me;
  }, strap = (a, b, w, m) => {
    const d = b.clone().sub(a), g = new T.BoxGeometry(w, d.length(), 16e-4), me = new T.Mesh(g, m), y = d.clone().normalize(), x = V(-d.z, 0, d.x).normalize(), z = x.clone().cross(y);
    return me.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)), me.position.copy(a).addScaledVector(d, 0.5), me.castShadow = !0, hw.add(me), me;
  }, bk = (() => {
    const s = new T.Shape(), w = 0.017, h = 0.013;
    s.moveTo(-w, -h), s.lineTo(w, -h), s.lineTo(w * 0.9, h), s.lineTo(-w * 0.9, h), s.closePath();
    for (const y of [-45e-4, 45e-4]) {
      const o = new T.Path();
      o.moveTo(-w * 0.68, y - 26e-4), o.lineTo(-w * 0.68, y + 26e-4), o.lineTo(w * 0.68, y + 26e-4), o.lineTo(w * 0.68, y - 26e-4), o.closePath(), s.holes.push(o);
    }
    return new T.ExtrudeGeometry(s, { depth: 3e-3, bevelEnabled: !0, bevelSize: 12e-4, bevelThickness: 12e-4, bevelSegments: 2 });
  })(), vg = (() => {
    const s = new T.Shape(), w = 75e-4, h = 9e-3, t2 = 14e-4;
    return s.moveTo(0, 0), s.lineTo(w, h), s.lineTo(w - t2 * 1.3, h), s.lineTo(0, t2 * 1.9), s.lineTo(-w + t2 * 1.3, h), s.lineTo(-w, h), s.closePath(), new T.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: !1 });
  })();
  function peg(x, z, ox, oz, up = 0.045) {
    const y = gh(x, z), d = V(ox * 0.55, 1, oz * 0.55).normalize(), me = new T.Mesh(vg, alu);
    me.quaternion.setFromUnitVectors(V(0, 0, 1), d), me.position.set(x, y + up, z).addScaledVector(d, -0.15), me.castShadow = !0, hw.add(me);
    const top = V(x, y + up - 0.012, z);
    return bar(top.clone().add(V(-9e-3, 0, 0)), top.clone().add(V(9e-3, 0, 0)), 12e-4, blk), top;
  }
  const hA = hw.children.length;
  info.corners.forEach(([x, y, z]) => {
    const l = Math.hypot(x, z), ox = x / l, oz = z / l, c = V(x, y, z), p = peg(x + ox * 0.105, z + oz * 0.105, ox, oz);
    strap(c.clone().add(V(-ox * 0.03, 0.022, -oz * 0.03)), c.clone().add(V(ox * 0.028, -6e-3, oz * 0.028)), 0.02, web);
    const b = new T.Mesh(bk, blk), q = c.clone().add(V(ox * 0.036, -6e-3, oz * 0.036)), yv = p.clone().sub(q).normalize(), xv = V(-oz, 0, ox), zv = xv.clone().cross(yv);
    b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xv, yv, zv)), b.position.copy(q), b.castShadow = !0, hw.add(b), strap(q, p, 0.015, web);
    const t2 = c.clone().add(V(-ox * 0.055, 0.05, -oz * 0.055)), f = V(x + ox * 4e-3, gh(x, z) + 0.01, z + oz * 4e-3);
    bar(t2, f, 425e-5, pol), bar(f, f.clone().add(V(ox * 0.012, -4e-3, oz * 0.012)), 65e-4, blk, 4e-3);
  });
  const hB = hw.children.length;
  info.stakes.forEach(([x, y, z], i) => {
    const [a, s] = info.sd ? info.sd[i] : [0, Math.sign(z)], p = peg(x + a * 0.085, z + s * 0.085, a, s);
    strap(V(x - a * 0.02, y + 0.02, z - s * 0.02), V(x + a * 0.022, y - 2e-3, z + s * 0.022), 0.018, web);
    for (const e of [-6e-3, 6e-3]) bar(V(x + a * 0.02 + s * e, y, z + s * 0.02 - a * e), p, 16e-4, MDW ? web : blk);
  });
  const hC = hw.children.length, guys = (info.guys || ["C1", "C2", "C3", "C4"].map((c, i) => {
    const [x, , z] = info.corners[i], l = Math.hypot(x, z), k = 0.98;
    return { a: info.anchors[c], p: [x + x / l * k, z + z / l * k * 1.15] };
  })).map(({ a, p: [x, z] }) => {
    const l = Math.hypot(x, z), p = peg(x, z, x / l, z / l, 0.05), m = bar(V(0, 0, 0), V(0, 1, 0), 13e-4, cord);
    m.castShadow = !1;
    const tb = new T.Mesh(new T.BoxGeometry(5e-3, 0.018, 3e-3), blk);
    hw.add(tb);
    const lp = bar(V(0, 0, 0), V(0, 1, 0), 22e-4, web);
    return { a: a * 3, p, e: p.clone(), m, tb, lp };
  }), hD = hw.children.length, tabs = (info.tabs || []).map((a) => {
    const g = new T.Group(), k = new T.Mesh(new T.CylinderGeometry(42e-4, 42e-4, 0.03, 10), blk), w = new T.Mesh(new T.BoxGeometry(0.01, 0.022, 2e-3), web);
    return k.position.set(0, -0.012, 6e-3), k.rotation.z = 0.5, g.add(k, w), hw.add(g), { a: a * 3, g };
  }), va = V(0, 0, 0), vb = V(0, 0, 0), vd = V(0, 0, 0), UP = V(0, 1, 0);
  function rig(t2, w) {
    tabs.forEach(({ a, g }) => {
      vd.fromArray(nor, a), g.position.fromArray(pos, a).addScaledVector(vd, 4e-3), g.quaternion.setFromUnitVectors(va.set(0, 0, 1), vd);
    }), guys.forEach((g, i) => {
      va.fromArray(pos, g.a), vd.fromArray(nor, g.a), vb.copy(va).addScaledVector(vd, 4e-3);
      const o = vd.clone();
      vd.copy(g.e).sub(vb);
      const L = vd.length();
      vd.normalize();
      const s = vb.clone();
      s.addScaledVector(vd, 0.03), g.lp.position.copy(vb).add(s).multiplyScalar(0.5), g.lp.scale.set(1, vb.distanceTo(s), 1), g.lp.quaternion.setFromUnitVectors(UP, vd);
      const wob = Math.sin(t2 * 41 + i * 2) * 12e-4 * w;
      g.m.position.copy(s).add(g.e).multiplyScalar(0.5), g.m.position.y += wob, g.m.scale.set(1, s.distanceTo(g.e), 1), g.m.quaternion.setFromUnitVectors(UP, vd), g.tb.position.copy(s).lerp(g.e, 0.28), g.tb.position.y += wob, g.tb.quaternion.copy(g.m.quaternion);
    });
  }
  const rides = [], pegs = [];
  if (LIFT) {
    const k = hw.children, near = (x, y, z) => {
      let b = 0, m = 9;
      for (let i = 0; i < nv; i++) {
        const d = Math.hypot(mean[i * 3] - x, mean[i * 3 + 1] - y, mean[i * 3 + 2] - z);
        d < m && (m = d, b = i);
      }
      return b * 3;
    };
    info.corners.forEach((c, i) => {
      const o = hA + i * 7;
      pegs.push(k[o], k[o + 1]), k[o + 5].visible = k[o + 6].visible = !1;
      for (const m of k.slice(o + 2, o + 5)) rides.push({ m, h: m.position.clone(), v: near(...c) });
    }), info.stakes.forEach((c, i) => {
      const o = hB + i * 5;
      pegs.push(k[o], k[o + 1]);
      for (const m of k.slice(o + 2, o + 5)) rides.push({ m, h: m.position.clone(), v: near(...c) });
    });
    for (let o = hC; o < hD; o += 5) pegs.push(k[o], k[o + 1]);
  }
  function fittings(t2) {
    for (const { m, h, v } of rides) m.position.set(h.x + pos[v] - calm0[v], h.y + pos[v + 1] - calm0[v + 1], h.z + pos[v + 2] - calm0[v + 2]);
    const r = sst(1, 34, Lf);
    guys.forEach((g, i) => {
      va.fromArray(pos, g.a);
      const L = Math.hypot(calm0[g.a] - g.p.x, calm0[g.a + 1] - g.p.y, calm0[g.a + 2] - g.p.z);
      if (vb.copy(va), vb.y -= L * lerp(0.97, XP ? 0.04 : 0.45, r), vb.x += Math.sin(t2 * 1.7 + i) * 0.09, vb.z += Math.cos(t2 * 1.3 + i * 2) * 0.07, g.e.lerpVectors(g.p, vb, r), r > 0 && r < 1) {
        va.sub(g.e);
        const d = va.length();
        g.e.addScaledVector(va, (d - L) / d * r);
      }
    }), guys.forEach((g) => {
      const v = Lf < (XP ? 36 : 104);
      g.m.visible = g.tb.visible = g.lp.visible = v;
    });
    const q = 1 - sst(0.42, 0.3, U.front.value);
    pegs.forEach((m) => m.scale.setScalar(Math.max(q, 1e-4)));
  }
  const calm0 = new Float32Array(mean);
  if (LIFT) for (let k = 0; k < K; k++) for (let i = 0; i < nv * 3; i++) calm0[i] += calm[k] * cs * modesF[k * nv * 3 + i];
  hw.traverse((o) => o.layers.set(1));
  let inn = { group: new T.Group(), show() {
  } }, mat = { group: new T.Group() }, gate = 0, here = !1;
  async function rest_of_it() {
    const [a, b] = (await Promise.all([D + "yinner-cba211e5.json", D + "ysheet.json"].map((f) => bytes(f).then(unpack)))).map(open_), mk = (data) => {
      PART = 2, PUSH = !0;
      const o = mod.buildInner({ T, patch, v3, scene, U, SUN, env: { sunC }, NOISE, data, phone });
      return PUSH = !1, scene.remove(o.group), o;
    };
    b.info.lamps = a.info.lamps;
    const i = mk(a);
    await new Promise((r) => setTimeout(r, 30));
    const m = mk(b);
    m.show(9);
    const hx = D3.B("hX");
    i.group.traverse((o) => {
      const g = o.geometry;
      if (g && g.attributes.aK && g.attributes.position.count === hx.length) {
        const x = g.index.array, y = [];
        for (let i2 = 0; i2 < x.length; i2 += 3) hx[x[i2]] || y.push(x[i2], x[i2 + 1], x[i2 + 2]);
        g.setIndex(y);
      }
    });
    for (const g of [i.group, m.group]) g.traverse((o) => {
      o.isMesh && !o.material.transparent && (o.renderOrder = -3);
    });
    if (!Q.has("shot")) for (const g of [i.group, m.group]) {
      R.setRenderTarget(sharp);
      const c = R.compileAsync(g, camS, scene);
      R.setRenderTarget(null), await Promise.race([c, new Promise((r) => setTimeout(r, 5e3))]).catch(() => {
      });
    }
    if (RAIN) for (const g of [i.group, m.group]) g.traverse((o) => o.layers.enable(5));
    scene.add(i.group, m.group), inn = i, mat = m, inTent.visible = !1, here = !0;
  }
  const key_ = LIFT ? new T.PointLight(16777215, 0, 0, 0) : null, dome = LIFT ? new T.HemisphereLight(16777215, 15328993, 0) : null;
  LIFT && (key_.position.set(-3.2, 4.6, 4.4), key_.layers.enable(1), dome.layers.enable(1), scene.add(key_, dome)), sun.layers.enable(1);
  {
    const f = (o, k) => o && o.traverse((m) => {
      m.isMesh && !m.material.transparent && (m.renderOrder = k);
    });
    f(fly, -4), f(hw, -4), f(inTent, -3);
    for (const o of stat) o.renderOrder = o === ground ? 0 : o.isInstancedMesh ? -1 : -2;
  }
  const NS = MDW ? phone ? 260 : 420 : phone ? 3e3 : 5200;
  let snowM;
  const flakeS = new T.Scene();
  {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)), g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Float32Array(NS * 4);
    for (let i = 0; i < NS * 4; i++) s[i] = Math.random();
    g.setAttribute("sd", new T.InstancedBufferAttribute(s, 4)), g.instanceCount = NS, snowM = new T.ShaderMaterial({
      transparent: !0,
      side: T.DoubleSide,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { ...U, off: { value: new T.Vector3() }, vel: { value: new T.Vector3(1, -1, 0.5) }, amt: { value: 0.3 }, px: { value: 1 } },
      vertexShader: `attribute vec4 sd;uniform float time,amt,px;uniform vec3 off,vel,lampC;varying vec2 q;varying float a;varying vec3 gl;
     bool hid(vec3 c,vec3 p){if(p.y<.04)return true;vec3 r=vec3(1.02,1.13,.86);vec3 a=c/r,d=p/r-a;float A=dot(d,d),B=dot(a,d),C=dot(a,a)-1.,D=B*B-A*C;if(D<0.)return false;float t=(-B-sqrt(D))/A;return t>0.&&t<1.;}
     void main(){q=position.xy;vec3 bx=vec3(9.,5.,9.);vec3 p=sd.xyz*bx+off*(.75+.5*sd.w)+vec3(sin(time*1.3+sd.x*40.),0.,cos(time*1.1+sd.y*40.))*.09;vec3 c=cameraPosition;p=mod(p-c+bx*.5,bx)-bx*.5+c;
      vec4 v=viewMatrix*vec4(p,1.);vec3 vv=(viewMatrix*vec4(vel,0.)).xyz;float d=-v.z;float r=mix(${MDW ? ".0010,.0024" : ".0012,.0036"},pow(sd.w,3.));float mr=d*px*.62;float al=min(1.,r/mr);r=max(r,mr);
      vec2 dir=normalize(vv.xy+1e-4);float st=length(vv.xy)*.0024;v.xy+=dir*(q.y*(r+st))+vec2(-dir.y,dir.x)*q.x*r;
      a=al*.85*r/(r+st*.16)*smoothstep(.15,.7,d)*smoothstep(4.6,3.,length(p-c))*step(fract(sd.w*7.31+sd.x),amt);gl_Position=projectionMatrix*v;gl=lampC*${v3(S.TR)}*.30/(.35+dot(p-vec3(0.,.5,0.),p-vec3(0.,.5,0.))*1.6);if(a<.004||hid(c,p))gl_Position=vec4(2.);}`,
      fragmentShader: `varying vec2 q;varying float a;varying vec3 gl;uniform float night;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(mix(${MDW ? "vec3(1.,.86,.62)" : "vec3(.86,.88,.92)"},vec3(.36,.42,.54),night)+gl,a*(1.-r)*1.35);}`
    });
    const m = new T.Mesh(g, snowM);
    m.frustumCulled = !1, flakeS.add(m);
  }
  let splash = null, pudM = null, rr = null, vc = null, tm = null;
  if (RAIN) {
    flakeS.clear();
    const N = phone ? 5200 : 10500, g = new T.InstancedBufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)), g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) a[i] = Math.random();
    g.setAttribute("sd", new T.InstancedBufferAttribute(a, 4)), g.instanceCount = N, snowM = new T.ShaderMaterial({
      transparent: !0,
      side: T.DoubleSide,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { ...U, off: { value: new T.Vector3() }, vel: { value: new T.Vector3(1, -8, 0.5) }, amt: { value: 1 }, px: { value: 1 } },
      vertexShader: `attribute vec4 sd;uniform float amt,px,night;uniform vec3 off,vel,lampC;varying vec2 q;varying float a;varying vec3 gl;
     bool hid(vec3 c,vec3 p){if(p.y<.02)return true;vec3 r=vec3(1.,1.02,.80);vec3 a=c/r,d=p/r-a;float A=dot(d,d),B=dot(a,d),C=dot(a,a)-1.,D=B*B-A*C;if(D<0.)return false;float t=(-B-sqrt(D))/A;return t>0.&&t<1.;}
     void main(){q=position.xy;float nr=step(sd.w,.16);vec3 bx=mix(vec3(12.,7.,12.),vec3(3.2,3.,3.2),nr),fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]),c=cameraPosition+fw*mix(5.2,1.7,nr);float sp=.82+.36*fract(sd.w*7.3);
      vec3 p=sd.xyz*bx+off*sp;p=mod(p-c+bx*.5,bx)-bx*.5+c;vec3 ax=normalize(vel);float L=(.045+.055*fract(sd.w*13.7))*sp;
      vec3 A=(viewMatrix*vec4(p-ax*L,1.)).xyz,B=(viewMatrix*vec4(p+ax*L,1.)).xyz;float d=-.5*(A.z+B.z);if(d<.22||A.z>-.1||B.z>-.1||sd.z*0.+fract(sd.w*3.7+sd.x)>amt||hid(cameraPosition,p)){gl_Position=vec4(2.);return;}
      vec2 dr=normalize(B.xy/-B.z-A.xy/-A.z+1e-6);float r0=.00080,r=max(r0+.00105*abs(d-5.6)*step(d,5.6)+.0003*max(0.,d-5.6),d*px*.52);
      vec3 v=mix(A,B,q.y*.5+.5);v.xy+=vec2(-dr.y,dr.x)*q.x*r;a=min(1.,r0*mix(1.8,1.25,nr)/r)*smoothstep(.22,.55,d)*smoothstep(12.,8.,d)*(.55+.45*fract(sd.w*29.));gl_Position=projectionMatrix*vec4(v,1.);vec3 k=p-vec3(0.,.5,0.);gl=lampC*${v3(S.TR)}*.55/(.30+dot(k,k)*1.3);}`,
      fragmentShader: "varying vec2 q;varying float a;varying vec3 gl;uniform float night;void main(){float e=1.-q.x*q.x,t=smoothstep(1.,.35,abs(q.y));vec3 c=mix(vec3(.78,.83,.90),vec3(.34,.40,.50),night)+gl;gl_FragColor=vec4(min(c,1.),a*e*t*mix(.52,.46,night));}"
    });
    {
      const m = new T.Mesh(g, snowM);
      m.frustumCulled = !1, flakeS.add(m);
    }
    class Dots extends T.Object3D {
      constructor(g2, m) {
        super(), this.isPoints = !0, this.geometry = g2, this.material = m;
      }
    }
    const PM = (gr) => new T.ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneMinusSrcAlphaFactor,
      uniforms: { ...U, ps: { value: 800 } },
      vertexShader: `uniform float rt,rain,ps,night;uniform vec3 envT,lampC;varying float ag,cv;varying vec4 h;varying vec3 col;${RND}
     void main(){vec4 a=r4(vec2(float(gl_VertexID),${gr ? "7." : "3."}));float T=.34+.34*a.x,u=rt/T+a.y,k=floor(u);ag=fract(u)/${gr ? ".42" : ".36"};h=r4(vec2(float(gl_VertexID)+k*3.,a.z*60.+k));vec3 n=normalize(normal);float ex=max(0.,dot(n,normalize(vec3(-.24,1.,-.13))));
      if(ag>1.||h.x>rain*${gr ? ".85" : ".60*smoothstep(.10,.85,ex)"}){gl_Position=vec4(2.);gl_PointSize=0.;return;}
      vec3 p=position+n*.004+(h.yzw-.5)*vec3(.02,0.,.02);float s=${gr ? "(.0042+.0068*h.w*h.w)" : "(.0020+.0030*h.w*h.w)"}*(.55+.75*sqrt(ag))${gr ? "*1.25" : ""};p.y+=s*.55;vec4 v=viewMatrix*vec4(p,1.);v.z+=.03;gl_Position=projectionMatrix*v;float z_=s*2.*ps/-v.z;gl_PointSize=clamp(z_,2.,96.);cv=min(1.,z_*z_*.25);
      vec3 L=p-vec3(0.,.55,0.);col=envT*vec3(.30,.335,.38)+lampC*${v3(S.TR)}*${gr ? ".10/(.25+dot(L,L))" : ".34"};}`,
      fragmentShader: `varying float ag,cv;varying vec4 h;varying vec3 col;void main(){vec2 c=vec2(gl_PointCoord.x*2.-1.,1.-gl_PointCoord.y*2.);float m=0.,fw=max(.09,2./max(2.,1./fwidth(gl_PointCoord.x)));
      for(int i=0;i<6;i++){float f=float(i),q=fract(h.y+f*.618),an=1.5708+(q-.5)*2.5,sp=.55+.65*fract(h.z+f*.37);vec2 d=vec2(cos(an),sin(an))*sp*ag*1.05+vec2(0.,-.75-1.15*ag*ag*sp*.55);float r=fw*(.55+.7*fract(h.w+f*.71));m+=(1.-smoothstep(r*.35,r,length((c-d)*vec2(1.,.8))));}
      float mist=(1.-smoothstep(0.,1.,length((c-vec2(0.,-.55))*vec2(1.,1.7))))*.38*(1.-ag);float a=clamp(m*(1.-ag*ag)*.85+mist,0.,1.);${gr ? "a*=.50*cv;" : "float so=1.-smoothstep(.1,1.,length(c));a=mix(so*(1.-ag),a,smoothstep(.10,.30,1.-fw*3.))*.17*cv;"}gl_FragColor=vec4(col*${gr ? "(1.+.6*m)" : ".85"}*a,a*.85);}`
    });
    {
      const m = new Dots(tg, PM(!1));
      m.frustumCulled = !1, m.layers.set(1), m.renderOrder = 5, scene.add(m);
      const P2 = [], N2 = phone ? 700 : 1500;
      let i = 0;
      for (; P2.length < N2 * 3 && i++ < N2 * 20; ) {
        const a2 = Math.random() * 6.283, r = 1.05 + 3.8 * Math.sqrt(Math.random()), x = Math.cos(a2) * r, z = Math.sin(a2) * r, d = pud(x, z);
        d < 0.9 && d > -0.02 || P2.push(x, gh(x, z) + 0.02 + 0.09 * Math.random(), z);
      }
      PU.forEach(([a2, b, r, w], j) => {
        for (let i2 = 0; i2 < (phone ? 150 : 260) * r * w * 2.2; i2++) {
          const x = a2 + (Math.random() * 2 - 1) * r * 1.2, z = b + (Math.random() * 2 - 1) * w * 1.2;
          pud(x, z) < -0.05 && P2.push(x, PY[j], z);
        }
      });
      const g2 = new T.BufferGeometry();
      g2.setAttribute("position", new T.Float32BufferAttribute(P2, 3)), g2.setAttribute("normal", new T.Float32BufferAttribute(P2.map((_, i2) => i2 % 3 === 1 ? 1 : 0), 3));
      const q = new Dots(g2, PM(!0));
      q.frustumCulled = !1, q.layers.set(1), q.renderOrder = 5, scene.add(q), splash = [m, q];
    }
    rr = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), vc = new T.PerspectiveCamera(), vc.layers.set(5), tm = new T.Matrix4();
    const P = [], I = [];
    {
      const q = [9, 9, -9, -9];
      for (const [a2, b, r, w] of PU)
        q[0] = Math.min(q[0], a2 - r * 1.4), q[1] = Math.min(q[1], b - w * 1.4), q[2] = Math.max(q[2], a2 + r * 1.4), q[3] = Math.max(q[3], b + w * 1.4);
      P.push(q[0], PY[0], q[1], q[2], PY[0], q[1], q[2], PY[0], q[3], q[0], PY[0], q[3]), I.push(0, 2, 1, 0, 3, 2);
    }
    const pg = new T.BufferGeometry();
    pg.setAttribute("position", new T.Float32BufferAttribute(P, 3)), pg.setIndex(I), pudM = new T.ShaderMaterial({
      transparent: !0,
      depthWrite: !0,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneMinusSrcAlphaFactor,
      uniforms: { ...U, refl: { value: rr.texture }, tm: { value: tm }, view: { value: X.view }, fogc: skyU.fogc },
      vertexShader: "varying vec3 w;varying vec4 pj;uniform mat4 tm;void main(){w=position;pj=tm*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 w;varying vec4 pj;uniform sampler2D refl,view;uniform float rt,rain,night;uniform vec3 envT,lampC,fogc;${RND}${PUD}${WH}
     vec2 ring(vec2 p,float s,float sp){vec2 g=p/s,i=floor(g);vec4 a=r4(i+s*331.);float u=rt*sp*(.8+.5*a.x)+a.y,k=floor(u),t=u-k;vec4 h=r4(i+k*5.+s*71.);vec2 v=fract(g)-.5-(h.xy-.5)*.42;float l=length(v),R=t*.34,x=(l-R)*(34.-14.*t);return v/(l+1e-3)*sin(x*1.9)*exp(-x*x*.55)*(1.-t)*(1.-t)*step(h.z,rain*.92);}
     void main(){float d=pud(w.xz);float e=smoothstep(.07,-.05,d);if(e<.01)discard;vec2 p=w.xz;float dist=length(cameraPosition-w);
      vec2 n=ring(p,.105,2.1)*.9+ring(p*mat2(.8,.6,-.6,.8)+.31,.165,1.7)+ring(p*mat2(.6,-.8,.8,.6)+1.7,.24,1.35)*1.1+ring(p+vec2(.052,.047),.080,2.5)*.7;n*=.52;n+=(vec2(wv(p*17.+vec2(rt*1.3,0.)),wv(p*17.+vec2(5.,rt*1.1)))-.5)*.055*(.4+.6*rain);
      vec3 V=normalize(cameraPosition-w),N=normalize(vec3(n.x,1.,n.y));float F=.05+.95*pow(1.-max(dot(N,V),0.),3.6);
      vec2 u=pj.xy/pj.w;vec2 k=vec2(n.x,n.y*1.6);vec4 r=(textureLod(refl,u+k*.08+vec2(0.,-.006),0.)+textureLod(refl,u+k*.10,0.)+textureLod(refl,u+k*.125+vec2(.001,.006),0.)+textureLod(refl,u+k*.15+vec2(-.001,.013),0.))*.25;
      vec3 Q=reflect(-V,N);float el=asin(clamp(abs(Q.y),0.,1.))*57.29578;vec2 q=vec2(atan(Q.x,-Q.z)/6.2831853+.5,clamp((40.-el)/65.,.002,.998));vec3 b=pow(textureLod(view,q,0.).rgb,vec3(2.2));b/=1.-min(b,vec3(.985));b=mix(b,fogc,.22)*envT;
      vec3 m=vec3(.026,.021,.014)*(envT*.55+lampC*.8/(.4+dot(p,p)*.5))*(.8+.4*wv(p*9.));vec3 c=mix(m,r.rgb*.80+b*(1.-clamp(r.a,0.,1.)),clamp(F*1.22,0.,1.));c+=b*.9*smoothstep(.10,.34,length(n))*.35;
      float f=max(wm(w),1.-e);gl_FragColor=vec4(c*(1.-f),1.-f);}`
    });
    {
      const m = new T.Mesh(pg, pudM);
      m.frustumCulled = !1, m.layers.set(1), m.renderOrder = 2, scene.add(m), stat.push(m);
    }
    for (const o of [fly, sun, key_, dome]) o.layers.enable(5);
    hw.traverse((o) => o.layers.enable(5));
  }
  let rk_ = 0;
  const mirror_ = () => {
    if (!RAIN || bare_ || force == null && rk_++ & 1) return;
    const y = PY[0] || 0, h = Math.round(FH * (phone ? 0.34 : 0.42)), w = Math.round(FW * (phone ? 0.34 : 0.42));
    (rr.width !== w || rr.height !== h) && rr.setSize(w, h);
    const e = cam.matrixWorld.elements, dx = -e[8], dy = -e[9], dz = -e[10];
    vc.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z), vc.up.set(-e[4], e[5], -e[6]).negate(), vc.up.set(e[4], -e[5], e[6]), vc.lookAt(cam.position.x + dx, 2 * y - cam.position.y - dy, cam.position.z + dz), vc.projectionMatrix.copy(cam.projectionMatrix), vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse), vc.updateMatrixWorld(), vc.matrixWorldInverse.copy(vc.matrixWorld).invert(), tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse), R.setRenderTarget(rr), R.setClearColor(0, 0), R.clear(), R.render(scene, vc);
  };
  let drift;
  if (!MDW) {
    const n = phone ? 26 : 44, g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2, 6, 1)), s = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) s[i] = Math.random();
    g.setAttribute("sd", new T.InstancedBufferAttribute(s, 4)), g.instanceCount = n, drift = new T.ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
      uniforms: { ...U, adv: { value: 0 } },
      vertexShader: `attribute vec4 sd;uniform float time,wind,adv;varying vec2 q;varying float a,s;void main(){q=position.xy;s=sd.w;vec3 wd=vec3(.88,0.,.47),sdw=vec3(-.47,0.,.88);float L=16.;float al=mod(sd.x*L+adv*(.8+.5*sd.y),L)-L*.5;float ac=(sd.z-.5)*13.;
      vec3 p=wd*al+sdw*ac;float cl=smoothstep(1.0,2.2,length(p.xz));p.y=.10+.13*sd.y+.05*sin(al*2.+sd.x*20.);p+=wd*q.x*(1.0+sd.w)+vec3(0.,1.,0.)*q.y*(.10+.12*sd.y);
      a=smoothstep(-L*.5,-L*.3,al)*smoothstep(L*.5,L*.3,al)*cl;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 q;varying float a,s;uniform float time,wind,sharpP;uniform vec3 envT;${NOISE}void main(){float n=fb(vec2(q.x*2.6-time*(1.+wind*3.)+s*30.,q.y*2.2+s*9.));float e=(1.-q.x*q.x)*(1.-q.y*q.y);gl_FragColor=vec4(vec3(.74,.77,.82),smoothstep(.30,.85,n)*e*e*a*smoothstep(.25,1.,wind)*.42);gl_FragColor.rgb*=envT;if(sharpP>.5)gl_FragColor.rgb*=gl_FragColor.a;}`
    });
    const m = new T.Mesh(g, drift);
    m.frustumCulled = !1, m.renderOrder = 4, m.layers.enable(1), scene.add(m);
  }
  const HF = { type: T.HalfFloatType }, sharp = new T.WebGLRenderTarget(4, 4, { ...HF, samples: 4 }), b1 = new T.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: !1 }), b2 = b1.clone(), fs = (u, f) => new T.ShaderMaterial({ depthTest: !1, depthWrite: !1, uniforms: u, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 v;" + f }), LAY = "uniform sampler2D st;uniform float top;uniform vec2 sc,sm;vec4 lay(vec2 v){return v.y<top?texture2D(st,min(vec2(v.x,v.y/top)*sc,sm)):vec4(0.);}", cu = { st: { value: sharp.texture }, top: { value: 1 }, sc: { value: new T.Vector2(1, 1) }, sm: { value: new T.Vector2(1, 1) }, rt: U.rt, rain: U.rain, iv: skyU.iv, ip: skyU.ip, view: { value: X.view || null }, warm: { value: X.warm || null }, open: { value: 0 }, storm: U.storm, night: U.night, envT: U.envT, fogc: skyU.fogc, front: U.front, white: U.white, cov: U.cov, up: U.up, nz: U.nz }, COMP = LAY + WH + `
    /* the whole blurred surroundings are one small image, so there is no second scene to draw and nothing to blur */
    uniform mat4 iv,ip;uniform sampler2D view,warm;uniform float storm,night,open;${RAIN ? "uniform float rt,rain;" : ""}float hj(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}uniform vec3 envT,fogc;
    vec4 smooth4(vec2 u){vec2 z=vec2(textureSize(view,0)),p=u*z-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/z,b=(i+1.5+w3/g1)/z;
      return (textureLod(view,a,0.)*g0.x+textureLod(view,vec2(b.x,a.y),0.)*g1.x)*g0.y+(textureLod(view,vec2(a.x,b.y),0.)*g0.x+textureLod(view,b,0.)*g1.x)*g1.y;}
    float wmsk;vec3 bgAt(vec2 v){vec4 q=ip*vec4(v*2.-1.,1.,1.);vec3 d=normalize((iv*vec4(q.xyz/q.w,0.)).xyz);float el=asin(d.y)*57.29578;wmsk=0.;${LIFT ? "if(front<-.095&&white>.9995){wmsk=1.;return vec3(1.);}if(front<1.6){vec2 dn=d.xz*2.4+vec2(d.y*5.,-d.y*3.);float rho,nn=wn(dn);if(d.y<-.002){vec2 p=iv[3].xz+d.xz*(iv[3].y/-d.y);float r=length(p);rho=.7*r/(r+3.)+mix(wn(p*.75)*(.25+.75*smoothstep(1.,5.,r)),nn,smoothstep(7.,24.,r));}else rho=.7+.0125*el+nn;wmsk=smoothstep(-.035,.045,rho-front);if(wmsk>.998)return vec3(1.);}" : ""}

      vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5,(40.-el)/65.);vec3 c;float wm;
      #define LIN(e) (pow(e,vec3(2.2))/(1.-min(pow(e,vec3(2.2)),vec3(.985))))
      if(open<.03){c=LIN(smooth4(uv).rgb);wm=textureLod(warm,uv,0.).r;}
      else{ /* closer to the tent the same lens gives a wider disc: gather it over the baked one, in linear light */
        float j=hj(gl_FragCoord.xy)*6.2832,W=0.;c=vec3(0.);wm=0.;vec2 k=open*vec2(1./360./max(.4,cos(radians(el))),1./65.);
        for(int i=0;i<26;i++){float f=sqrt((float(i)+.5)/26.),a=float(i)*2.39996+j*.35;vec2 p=uv+vec2(cos(a),sin(a))*f*k;p.y=clamp(p.y,.001,.999);vec3 q=LIN(textureLod(view,p,0.).rgb);float w=1.+1.4*smoothstep(.5,1.8,q.r);c+=q*w;wm+=textureLod(warm,p,0.).r*w;W+=w;}c/=W;wm/=W;}
      ${RAIN ? "{wm=0.;float a=atan(d.x,-d.z),v1=wv(vec2(a*7.+rt*.22+el*.035,el*.045+rt*.7)),v2=wv(vec2(a*21.+rt*.35+el*.10,el*.10+rt*1.9)),v3=wv(vec2(a*70.+el*.33,el*.16+rt*4.2));float k=smoothstep(.30,.85,v1*.50+v2*.32+v3*.18);c=mix(c,fogc*(.72+.42*k),rain*(.06+.36*k)*smoothstep(-9.,5.,el)*(1.-.45*smoothstep(12.,34.,el)));}" : "c=mix(c,fogc,clamp(storm*(.50+.45*smoothstep(34.,-2.,el))*.95,0.,.95));"}
      wm*=1.-storm;c*=mix(envT,mix(vec3(1.),${v3(S.dusk)},night),wm);
      return c;}
    vec3 comp(vec2 v){vec4 s=lay(v);if(s.a>.997)return s.rgb;return bgAt(v)*(1.-s.a)+s.rgb;}`, mP = fs(cu, COMP + "void main(){vec3 s=comp(v);s=(s.r>=0.&&s.g>=0.&&s.b>=0.)?min(s,vec3(6.)):vec3(0.);gl_FragColor=vec4(max(s-.72,0.)*.9+s*.05,1.);}"), mB = fs({ t: { value: null }, d: { value: new T.Vector2() } }, "uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i),g=exp(-f*f/18.);c+=texture2D(t,v+d*f).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}"), mF = fs({ ...cu, b: { value: b1.texture }, time: U.time, ex: { value: 1 }, r: { value: new T.Vector2() } }, COMP + `uniform sampler2D b;uniform float time,ex;uniform vec2 r;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    vec3 grade(vec3 c){if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(.05);float wk=${LIFT ? "1.-white" : "1."};
     c+=texture2D(b,v).rgb*mix(.20,.42,night)*wk;vec2 q=v-.5;c*=1.-dot(q,q)*mix(.62,.85,night)*wk;c*=ex;
     {float m=max(c.r,max(c.g,c.b)),lm=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(lm),smoothstep(.5,4.,m)*.30);}
     c=aces(clamp(c,0.,400.));float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.08),0.);c=mix(c,mix(c*vec3(.955,.995,1.05),c*vec3(1.045,1.,.93),smoothstep(.12,.8,l)),wk);return pow(c,vec3(1./2.2));}
    void main(){vec2 p=1./r;vec4 s0=lay(v);wmsk=0.;vec3 bg=s0.a>.997?vec3(0.):bgAt(v),c=bg*(1.-s0.a)+s0.rgb,sd=vec3(0.);
     if(s0.a>.5){vec4 bl=lay(v+vec2(p.x,0.))+lay(v-vec2(p.x,0.))+lay(v+vec2(0.,p.y))+lay(v-vec2(0.,p.y));if(bl.a>3.9){sd=clamp(s0.rgb-bl.rgb*.25,-.15,.15)*.38;c=max(c+sd,0.);}}
     c=grade(c);
     ${LIFT ? "if(front<1.6){vec3 B=wmsk>.998?vec3(1.):mix(grade(bg),vec3(1.),wmsk),F=s0.a>.004?grade(max(s0.rgb/s0.a+sd,0.)):vec3(0.);c=mix(c,F*s0.a+B*(1.-s0.a),(1.-smoothstep(1.25,1.6,front)));}" : ""}
     c+=(h(gl_FragCoord.xy+fract(time*7.)*300.)-.5)*${LIFT ? "mix(.026,.007,white)*step(c.r,.9995)" : ".026"};gl_FragColor=vec4(c,1.);}`), pq = new T.Mesh(new T.PlaneGeometry(2, 2), mF);
  pq.frustumCulled = !1;
  const pS = new T.Scene();
  pS.add(pq);
  const pc = new T.Camera(), camS = new T.PerspectiveCamera();
  camS.layers.set(1);
  const ctl = new OrbitControls(cam, R.domElement);
  Object.assign(ctl, { enableDamping: !0, dampingFactor: 0.06, rotateSpeed: 0.55, zoomSpeed: 0.7, enablePan: !1 });
  const bare = () => ST && ST !== "build" ? U.cut.value < -1.5 : LIFT ? sp > 0.5 : INNER, XV = XP && ((k) => {
    const c = W / Hh < 1 ? 1.75 : 0.75, i = W / Hh < 1 ? 1.05 : 0;
    return { ridge: S.views.ridge, door: [[-1.75, YC + c + 0.8, 4.1], [0, YC + c + 0.5, 0]], fabric: [[1.25, YI + i + 0.98, 3.9], [0.05, YI + i + 0.46, 0]], corner: [[-1.75, YS + 0.85, 2.7], [-0.3, YS + 0.02, 0.12]] }[k];
  }), VW = new Proxy({}, { get: (_, k) => bare() ? XV ? XV(k) : (D2.info.views || S.views)[k] : S.views[k] });
  let now_ = "ridge", rk = 1;
  const base = new T.Vector3(), ax = new T.Spherical(), LIM = { ridge: [0.5, 1.18, 1 / 0], door: [0.72, 1.5, 1 / 0], fabric: [0.6, 1.3, 0.6], corner: [0.6, 1.4, 0.75] };
  function lock(k, t2, e) {
    const s = new T.Spherical().setFromVector3(e.clone().sub(t2)), [a, b, z] = LIM[k];
    ctl.minPolarAngle = ctl.maxPolarAngle = s.phi, ctl.minDistance = s.radius * a, ctl.maxDistance = s.radius * b, ctl.minAzimuthAngle = s.theta - z, ctl.maxAzimuthAngle = s.theta + z;
  }
  let lastW = 0, lastH = 0, Fr = 6.3, FW = 4, FH = 4, sw = 0, sh = 0, W = 2, Hh = 2, fly_ = null, dpr = Math.min(devicePixelRatio || 1, phone ? 3 : 2), ps = dpr;
  const fit = (p, t2, k) => {
    const d = p.clone().sub(t2), a = W / Hh, f = k === "ridge" ? clamp(1.5 / a, 1, 1.62) : !bare() && k === "door" ? a >= 1 ? 1.24 : clamp(1.2 / a, 1, 1.45) : clamp(1 / a, 1, 1.25);
    return t2.clone().addScaledVector(d, f);
  };
  function go(k, snap) {
    now_ = k, document.documentElement.classList.toggle("close", k !== "ridge");
    const [p, t2] = VW[k].map((a) => V(...a));
    !bare() && k === "door" && W / Hh >= 1 && (p.y -= 0.15, t2.y -= 0.15);
    const e = fit(p, t2, k);
    if (k === "ridge" && W / Hh < 1 && (t2.y = 0.62), t2.y += 0, document.querySelectorAll("#views button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)), snap || still) {
      cam.position.copy(e), ctl.target.copy(t2), lock(k, t2, e), ctl.update(), base.copy(cam.position), fly_ = null;
      return;
    }
    LIFT && cam.position.copy(base);
    const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), q = new T.Spherical().setFromVector3(e.clone().sub(t2));
    let d = q.theta - s.theta;
    d -= Math.round(d / 6.28318) * 6.28318, fly_ = { t: 0, s, q, d, a: ctl.target.clone(), b: t2, k, e };
  }
  $("views").addEventListener("click", (e) => {
    const k = e.target.dataset?.v;
    k && go(k);
  }), ctl.addEventListener("start", () => {
    if (fly_) {
      const { k, b, e } = fly_;
      fly_ = null, lock(k, b, e), ctl.target.copy(b);
    }
  }), $("c").addEventListener("keydown", (e) => {
    if (LIFT) {
      if (!/^Arrow(Left|Right)$/.test(e.key)) return;
      cam.position.copy(base);
    }
    const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), k = { ArrowLeft: ["theta", -0.12], ArrowRight: ["theta", 0.12], ArrowUp: ["radius", -0.3], ArrowDown: ["radius", 0.3], "+": ["radius", -0.3], "=": ["radius", -0.3], "-": ["radius", 0.3] }[e.key];
    !k || fly_ || (e.preventDefault(), s[k[0]] += k[1], cam.position.copy(ctl.target).add(V().setFromSpherical(s)), base.copy(cam.position));
  }), LIFT && (ctl.enableZoom = !1, R.domElement.style.touchAction = "pan-y", addEventListener("touchstart", (e) => {
    ctl.enableZoom = e.touches.length > 1;
  }, { capture: !0, passive: !0 }), addEventListener("touchend", (e) => {
    e.touches.length < 2 && (ctl.enableZoom = !1);
  }, { capture: !0, passive: !0 }));
  const scr = () => {
    const e = document.scrollingElement;
    return clamp(e.scrollTop / Math.max(1, e.scrollHeight - innerHeight), 0, 1);
  };
  let force = null, ph = "", G = 0, hold = 1, orb = 0, bareC = !1;
  function story(dt) {
    if (!LIFT) return;
    const g = force ?? scr();
    if (ST)
      G = still || force != null ? g : G + (g - G) * (1 - Math.exp(-dt * 7)), Math.abs(g - G) < 2e-5 && (G = g), sp = ST === "build" ? 1 - clamp((G - 0.38) / 0.6, 0, 1) : ST === "drawing" ? 1 - clamp((G - 0.6) / 0.38, 0, 1) : 0;
    else if (XP) {
      G = still || force != null ? g : G + (g - G) * (1 - Math.exp(-dt * 7)), Math.abs(g - G) < 2e-5 && (G = g);
      const LP = 0.2;
      gate = here ? force != null ? 1 : gate + (1 - gate) * (1 - Math.exp(-dt * 4)) : 0, gate > 0.999 && (gate = 1), sp = clamp((G - LP) / (1 - LP), 0, 1) * gate, lm = lmT = 150 * clamp((G - 8e-3) / (LP - 0.018), 0, 1);
    } else
      sp = still || force != null ? g : sp + (g - sp) * (1 - Math.exp(-dt * 7)), Math.abs(g - sp) < 2e-5 && (sp = g), G = sp;
    hold = 1 - sst(0.8, 0.965, G), Lf = sst(0, 0.05, sp) * 2 + clamp((sp - 0.03) / 0.7, 0, 1) * (LN + 2), U.cov.value = sst(14, 60, Lf), U.gone.value = 1 - 0.72 * sst(30, 125, Lf), U.push.value = 0.022 * (1 - sst(10, 46, Lf)) + 0.05 * (1 - sst(0, 16, Lf)), U.front.value = sp < 0.18 ? 9 : lerp(1.12, -0.1, sst(0.18, 0.9, sp) * 0.35 + 0.65 * clamp((sp - 0.18) / 0.72, 0, 1)), U.white.value = sst(0.46, 0.92, sp), fly.visible = caster.visible = Lf < LE && U.cut.value > -5 && (ST !== "drawing" || !0), hw.visible = !(ST && U.cut.value < -5);
    for (const c of hw.children) c.userData.fly === void 0 && (c.userData.fly = !pegs.includes(c) && c.visible);
    const v = Lf < LE;
    for (const c of hw.children) c.userData.fly && (c.visible = v);
    G > 0.06 && G < 0.94 && now_ !== "ridge" && go("ridge"), rk += ((now_ === "ridge") - rk) * (1 - Math.exp(-dt * 3)), force != null && (rk = now_ === "ridge" ? 1 : 0);
    const h = document.documentElement, q = (G < 0.05 ? "a" : G > 0.95 ? "c" : "b") + (U.front.value < (ST ? 0.8 : XP ? W / Hh < 1 ? 0.955 : 0.91 : 0.925) ? "t" : "") + (U.front.value < 0.33 ? "n" : U.front.value < 0.8 ? "m" : "") + ((ST ? bareC : sp > 0.6) ? "i" : "");
    if (q !== ph) {
      ph = q, h.classList.toggle("at0", q[0] === "a"), h.classList.toggle("at1", q[0] === "c"), h.classList.toggle("wt", q.includes("t")), h.classList.toggle("wn", q.includes("n")), h.classList.toggle("mid", q.includes("m"));
      const br = q.includes("i");
      if (h.classList.toggle("bare", br), ST === "tour" || ST === "drawing") return;
      for (const [k, n] of XP ? [["door", br ? "Cover" : "Door"], ["fabric", br ? "Inner" : "Fabric"], ["corner", br ? "Groundsheet" : "Corner"]] : [["fabric", br ? "Joint" : "Fabric"]]) document.querySelector(`[data-v=${k}]`).textContent = n;
    }
    h.style.setProperty("--st", sst(XP ? 0.89 : 0.93, XP ? 1.02 : 1.06, U.front.value).toFixed(3)), h.style.setProperty("--sh", sst(0.45, 0.85, U.front.value).toFixed(3));
  }
  function stack(dt) {
    if (!XP) return;
    const n = W / Hh < 1, c = (n ? { door: 1.75, fabric: 2.6, corner: 1.9 } : { door: 0.75, fabric: 0.85, corner: 1 })[now_] || 0, i = (n ? { fabric: 1.05, corner: 1.6 } : { corner: 0.85 })[now_] || 0, k = force != null ? 1 : 1 - Math.exp(-dt * 3.2);
    gapC += ((sp > 0.5 ? c : 0) - gapC) * k, gapI += ((sp > 0.5 ? i : 0) - gapI) * k;
    const f = still ? 0 : hold * sst(0.45, 0.8, sp);
    U.up.value = inn.group.position.y = YI * rise(0.13, 0.74, sp) + gapI + f * 0.01 * Math.sin(t * 0.8 - 0.9), mat.group.position.y = -0.302 + YS * (1 - Math.exp(-YI * rise(0.13, 0.74, sp) / YS * 1.15)) / (1 - Math.exp(-YI / YS * 1.15)) + f * 8e-3 * Math.sin(t * 0.8 - 1.8), mat.group.visible = sp > 0.24;
  }
  const tags = XP ? [...document.querySelectorAll("#tags>*")] : [], tp = new T.Vector3(), rt_ = new T.Vector3();
  function label() {
    if (!XP) return;
    const o = sst(0.84, 0.95, sp) * rk, n = W / Hh < 1;
    $("tags").style.opacity = o, $("tags").style.visibility = o > 0.01 ? "visible" : "hidden", !(o < 0.01) && (rt_.setFromMatrixColumn(cam.matrixWorld, 0), [[YC, n ? 1 : 0.5], [YI, n ? 0.86 : 0.42], [YS, n ? -0.18 : 0]].forEach(([y, dy], i) => {
      !n && W < 900 && tags[i].classList.add("sm"), tp.set(0, y + dy, 0).addScaledVector(rt_, n ? 0 : i === 2 ? 1.34 : 1.3).project(cam);
      const x = n ? W - 16 : Math.min((tp.x * 0.5 + 0.5) * W, W - 20 - tags[i].offsetWidth), Y = (-tp.y * 0.5 + 0.5) * Hh;
      tags[i].style.transform = `translate(${x.toFixed(1)}px,${Y.toFixed(1)}px)` + (n ? " translateX(-100%)" : "");
    }));
  }
  const STOP = () => {
    const o = S.views, i = D2.info.views || S.views, F = (k, v) => {
      const [p, t2] = v[k].map((a) => V(...a));
      return [fit(p, t2, k), t2];
    }, r = F("ridge", o), r2 = F("ridge", i);
    return W / Hh < 1 && (r[1].y = r2[1].y = 0.62), [[0, r], [0.17, F("fabric", o)], [0.25, F("fabric", o)], [0.36, F("corner", o)], [0.43, F("corner", o)], [0.55, F("door", i)], [0.64, F("door", i)], [0.75, F("fabric", i)], [0.84, F("fabric", i)], [0.97, r2], [1.01, r2]];
  };
  let stops = null, sW = 0;
  function tour() {
    (!stops || sW !== W / Hh) && (sW = W / Hh, stops = STOP());
    let i = 0;
    for (; i < stops.length - 2 && stops[i + 1][0] <= G; ) i++;
    const [a, A] = stops[i], [b, B2] = stops[i + 1], k = rise(0, 1, (G - a) / (b - a)), q = ax.setFromVector3(base.clone().sub(ctl.target)).theta - new T.Spherical().setFromVector3(V(...S.views.ridge[0]).sub(V(...S.views.ridge[1]))).theta, s0 = new T.Spherical().setFromVector3(A[0].clone().sub(A[1])), s1 = new T.Spherical().setFromVector3(B2[0].clone().sub(B2[1]));
    let d = s1.theta - s0.theta;
    d -= Math.round(d / 6.28318) * 6.28318;
    const lift2 = Math.sin(k * Math.PI) * Math.min(1.2, A[1].distanceTo(B2[1]) * 0.8);
    tg_.lerpVectors(A[1], B2[1], k);
    const sr = new T.Spherical(Math.exp(lerp(Math.log(s0.radius), Math.log(s1.radius), k)) + lift2, lerp(s0.phi, s1.phi, k), s0.theta + d * k + q * (1 - 0.6 * sst(3.5, 1.2, lerp(s0.radius, s1.radius, k))));
    cam.position.copy(tg_).add(V().setFromSpherical(sr));
  }
  function frame() {
    if (!LIFT) return;
    if (base.copy(cam.position), ST === "tour") return tour();
    if (ST && ST !== "build") {
      const e2 = ST === "drawing" ? sp * rk : 0;
      if (ax.setFromVector3(cam.position.sub(ctl.target)), ax.theta += orb * rk - 0.3 * e2, ax.radius *= 1 + 0.06 * e2, tg_.copy(ctl.target), tg_.y -= 0.12 * e2, W / Hh > 1.2) {
        const c = Math.cos(ax.theta), q = Math.sin(ax.theta);
        tg_.x -= c * 0.3 * e2, tg_.z += q * 0.3 * e2;
      }
      cam.position.copy(tg_).add(V().setFromSpherical(ax));
      return;
    }
    const e = sst(0.1, 0.95, sp) * rk;
    if (ax.setFromVector3(cam.position.sub(ctl.target)), ax.radius *= XP ? 1 + (W / Hh < 1 ? 0.02 : 0.2) * e : 1 - 0.2 * e * (W / Hh < 1 ? 0.8 : 1), XP && (ax.phi -= 0.17 * e), ax.theta += (S.turn ?? -0.42) * e, tg_.copy(ctl.target), tg_.y += XP ? (W / Hh < 1 ? 0.16 : 0.42) * e : -(W / Hh < 1 ? 0.18 : 0.34) * e, W / Hh > 1.2) {
      const c = Math.cos(ax.theta), q = Math.sin(ax.theta), k = XP ? 0.3 : 0.52;
      tg_.x -= c * k * e, tg_.z += q * k * e, XP && bare() && (tg_.x -= c * 0.42 * (1 - rk), tg_.z += q * 0.42 * (1 - rk));
    } else XP && W / Hh < 1 && (tg_.x += Math.cos(ax.theta) * 0.2 * e, tg_.z -= Math.sin(ax.theta) * 0.2 * e);
    cam.position.copy(tg_).add(V().setFromSpherical(ax));
  }
  const tg_ = new T.Vector3();
  let film = null;
  function size() {
    film ? (W = film.w / film.r, Hh = film.h / film.r) : (W = innerWidth, Hh = innerHeight), !film && LIFT && phone && W === lastW && Math.abs(Hh - lastH) < 130 && (Hh = Math.max(Hh, lastH)), lastW = W, lastH = Hh, R.domElement.style.height = film ? "100%" : Hh + "px";
    const cap = Math.sqrt((phone ? 3e6 : 56e5) / (W * Hh)), p = film ? film.r : Math.min(ps, cap);
    R.setPixelRatio(p), R.setSize(W, Hh, !1);
    const w = Math.floor(W * p), h = Math.floor(Hh * p);
    FW = w, FH = h, sw = sh = 0, b1.setSize(W >> 2, Hh >> 2), b2.setSize(W >> 2, Hh >> 2), mF.uniforms.r.value.set(w, h);
    {
      const [p2, t2] = VW.ridge.map((a) => V(...a)), e = fit(p2, t2, "ridge");
      Fr = Math.hypot(e.x, e.z);
    }
    cam.aspect = W / Hh, cam.fov = W / Hh < 1 ? 44 : 32, cam.updateProjectionMatrix(), snowM.uniforms.px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / h;
  }
  addEventListener("pagehide", () => {
    R.setAnimationLoop(null), R.dispose(), R.forceContextLoss();
  }), addEventListener("pageshow", (e) => {
    e.persisted && location.reload();
  }), addEventListener("resize", size), document.addEventListener("visibilitychange", () => {
    idle = 0;
  }), size(), go(Q.get("v") || "ridge", !0);
  let target = +(Q.get("w") || S.wind), kmh = target;
  const ui = () => {
  };
  let lmT = +(Q.get("l") ?? S.lumens), lm = lmT, kind = +(Q.get("k") || 1);
  const kw = new T.Vector3(kind === 0, kind === 1, kind === 2), lc3 = [[1, 0.7, 0.4], [0.9, 0.95, 1], [1, 0.58, 0.24]].map((a) => V(...a)), lk = [1, 1.15, 1.25], tmp = V(0, 0, 0), lui = () => {
  };
  let ready = 0, avg = 16, t = 0, ct = 3, last = 0, fr = 0, slow = 0, seen = 0;
  const off = snowM.uniforms.off.value, vel = snowM.uniforms.vel.value;
  function step(dt) {
    story(dt), t += dt, stack(dt), kmh += (target - kmh) * (1 - Math.exp(-dt * 1.6));
    const kh = kmh * hold, w = kh / 60, st = MDW ? 0 : sst(0.52, 1.02, w);
    RAIN && (U.rt.value += dt * (still ? 0 : hold), U.rain.value = 1 - sst(0.18, 0.42, sp), U.wet.value = 1 - 0.35 * U.white.value), U.time.value = t, U.wind.value = w * 1.2, U.storm.value = st, lm += (lmT - lm) * (1 - Math.exp(-dt * 2.2));
    const lk_ = LIFT ? 1 - sst(0.42, 0.8, sp) : 1, lm_ = lm * lk_, nt = sst(0, 110, lm_), wh = U.white.value;
    if (U.night.value = nt, U.envT.value.set(lerp(1, 0.125, nt), lerp(1, 0.165, nt), lerp(1, 0.25, nt)), tmp.set(kind === 0, kind === 1, kind === 2), kw.lerp(tmp, 1 - Math.exp(-dt * 3.5)), U.lampW.value.copy(kw), LIFT) {
      const m = (envAvg[0] + envAvg[1] + envAvg[2]) / 3, e = U.envT.value;
      e.set(lerp(e.x, Math.min(3, 0.62 / envAvg[0]), wh), lerp(e.y, Math.min(3, 0.62 / envAvg[1]), wh), lerp(e.z, Math.min(3, 0.62 / envAvg[2]), wh)), key_.intensity = wh * (S.key ?? (XP ? 1.9 : 1.5)), dome.intensity = wh * (S.dome ?? (XP ? 0.95 : 1.15));
    }
    const li = Math.pow(lm_ / 160, 1.15) * 0.4;
    U.lampC.value.set(0, 0, 0);
    for (let i = 0; i < 3; i++) U.lampC.value.addScaledVector(lc3[i], kw.getComponent(i) * lk[i] * li);
    ct += dt * (still ? 0 : lerp(0.55, 1.3, sst(0.1, 0.8, w))), inn.show(ST && (U.bld.value < 1.3 || U.bp.value < 5) ? 9 : kind), LIFT && Lf < LE && ((fr & 1) === 0 || force != null) || !INNER && (fr & 1) === 0 ? (idle < 20 && cloth(ct, LIFT ? kh * (1 - (XP ? 0.7 : 0.55) * sst(4, 40, Lf)) : kmh), LIFT && fittings(t), rig(t, w)) : LIFT && Lf >= LE && fittings(t), still || (RAIN ? (vel.set(1.9 + 0.5 * Math.sin(t * 0.6), -8.4, 1 + 0.3 * Math.sin(t * 0.43)), off.addScaledVector(vel, dt)) : (vel.set(0.88 * (0.4 + kh / 3.6 * 0.62), MDW ? 0.12 * Math.sin(t * 0.7) : -1.05 + 0.35 * w, 0.47 * (0.4 + kh / 3.6 * 0.62)), off.addScaledVector(vel, dt * (MDW ? 0.27 : 1.2))), drift && (drift.uniforms.adv.value += dt * (kh / 3.6) * 0.55)), snowM.uniforms.amt.value = (LIFT && sp > 0.9 ? 0 : 1) * (MDW ? 1 : lerp(0.05, 0.3, sst(0.05, 0.5, w)) + 0.7 * st) * (LIFT ? 1 - sst(0.2, 0.42, sp) : 1), LIFT && drift && (U.wind.value *= 1 - sst(0.2, 0.42, sp));
    const cl = MDW ? 1 : 0.8 + 0.2 * Math.sin(t * 0.13) + 0.12 * Math.sin(t * 0.31 + 1);
    sun.intensity = S.sunE * cl * (1 - 0.88 * st) * (1 - nt) * (1 - 0.6 * nt) * (1 - wh), sunC.setRGB(...S.sunC).multiplyScalar(sun.intensity), scene.environmentIntensity = lerp(1, 0.74, st), scene.fog.density = RAIN ? 0.026 : MDW ? 8e-4 : lerp(35e-4, 0.046, st);
    const f = RAIN ? 0.185 : lerp(0.38, 0.27, st);
    skyU.fogc.value.setRGB(f * 0.97, f, f * 1.055);
    {
      const e = U.envT.value;
      scene.fog.color.setRGB(f * 0.97 * e.x, f * e.y, f * 1.055 * e.z);
    }
    if (mF.uniforms.ex.value = lerp(lerp(lerp(S.ex[0], 1.08, st), S.ex[1], nt), S.exW ?? 1, wh), LIFT && (scene.fog.density *= 1 - wh), LIFT && cam.position.copy(base), fly_) {
      fly_.t = Math.min(1, fly_.t + dt / 1.9);
      const e = fly_.t, k = e < 0.5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2, s = new T.Spherical(lerp(fly_.s.radius, fly_.q.radius, k), lerp(fly_.s.phi, fly_.q.phi, k), fly_.s.theta + fly_.d * k);
      if (ctl.target.lerpVectors(fly_.a, fly_.b, k), cam.position.copy(ctl.target).add(V().setFromSpherical(s)), e >= 1) {
        const q = fly_;
        fly_ = null, ctl.target.copy(q.b), lock(q.k, q.b, cam.position.clone());
      }
    }
    fly_ || ctl.update(), frame(), cam.lookAt(LIFT ? tg_ : ctl.target), cam.updateMatrixWorld(), label(), U.camM.value.copy(cam.matrixWorld), U.focusD.value = clamp(Math.hypot(cam.position.x, cam.position.z), 0.6, 14) - (cam.position.distanceTo(ctl.target) < 2 ? 0.5 : 0);
  }
  const LIN = 0.34, cn = V(0, 0, 0);
  function topOf() {
    if (LIFT && Lf > 6 && Lf < LE || ST === "tour") return 1;
    let m = 0.12;
    for (let i = 0; i < 8; i++) {
      if (cn.set(i & 1 ? 1.2 : -1.2, i & 2 ? 1.32 : 0, i & 4 ? 1.2 : -1.2).applyMatrix4(cam.matrixWorldInverse), cn.z > -0.1) return 1;
      cn.applyMatrix4(cam.projectionMatrix), m = Math.max(m, cn.y);
    }
    return clamp((m + 1) / 2 + 0.02, 0.3, 1);
  }
  function pass(m, to) {
    pq.material = m, R.setRenderTarget(to), R.render(pS, pc);
  }
  const SPLIT = !1, NT = 4;
  let held = !1, keep = null, kt = 0, ktime = 0, kw_ = 0, kh_ = 0, calmF = 0;
  const mPrev = new T.Matrix4(), kcam = new T.PerspectiveCamera(), kv = new T.Vector4();
  let mK = null, lift_ = null;
  {
    const r0 = R.shadowMap.render;
    R.shadowMap.render = (l, s, c) => {
      lift_?.[0](), r0.call(R.shadowMap, l, s, c), lift_?.[1]();
    };
  }
  function around() {
    const moving = mPrev.equals(cam.matrixWorld) ? 0 : 1;
    mPrev.copy(cam.matrixWorld);
    const k = U.front.value + U.night.value * 7 + U.lampC.value.x * 31 + U.lampW.value.x * 3 + U.lampW.value.y * 5 + U.up.value, ch = Math.abs(k - around.k) > 1e-3;
    if (around.k = k, calmF = moving || ch || bare_ || kw_ !== FW || kh_ !== sh ? 0 : calmF + 1, kw_ = FW, kh_ = sh, !calmF)
      return keep && (keep.ok = !1), kt = 0, held = !1, !1;
    if (!keep || keep.w !== FW || keep.h !== sh) {
      keep?.a.dispose(), keep?.b.dispose(), keep?.t.dispose();
      const mk = (w, o) => new T.WebGLRenderTarget(w, sh, { ...HF, ...o }), D4 = () => new T.DepthTexture(1, 1, T.UnsignedIntType), tw = Math.ceil(FW / NT);
      keep = { w: FW, h: sh, tw, ok: !1, a: mk(FW, { depthTexture: D4() }), b: mk(FW, { depthTexture: D4() }), t: mk(tw, { samples: 4, depthTexture: D4() }) }, keep.t.resolveDepthBuffer = !0, mK = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: null } }, depthFunc: T.AlwaysDepth, depthTest: !0, depthWrite: !0, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 v;uniform sampler2D t,d;void main(){gl_FragColor=texture2D(t,v);gl_FragDepth=texture2D(d,v).r;}" });
    }
    kt === 0 && (ktime = U.time.value);
    const now = U.time.value;
    U.time.value = ktime, held = !0;
    const dyn = [];
    scene.children.forEach((o) => {
      !stat.includes(o) && !o.isLight && dyn.push([o, o.visible]);
    }), dyn.forEach(([o]) => o.visible = !1), lift_ = [() => dyn.forEach(([o, v]) => o.visible = v), () => dyn.forEach(([o]) => o.visible = !1)];
    const x = kt * keep.tw;
    if (kcam.copy(cam, !1), kcam.layers.set(1), kcam.setViewOffset(FW, FH, x, FH - sh, keep.tw, sh), kcam.matrixAutoUpdate = !1, kcam.matrixWorldAutoUpdate = !1, kcam.matrixWorld.copy(cam.matrixWorld), kcam.matrixWorldInverse.copy(cam.matrixWorldInverse), turf?.(cam, U.focusD.value + 4.1, [x / FW, (x + keep.tw) / FW]), R.setRenderTarget(keep.t), R.setClearColor(0, 0), R.clear(), R.render(scene, kcam), lift_ = null, dyn.forEach(([o, v]) => o.visible = v), U.time.value = now, keep.b.viewport.set(x, 0, keep.tw, sh), mK.uniforms.t.value = keep.t.texture, mK.uniforms.d.value = keep.t.depthTexture, pass(mK, keep.b), keep.b.viewport.set(0, 0, FW, sh), ++kt >= NT) {
      kt = 0;
      const t2 = keep.a;
      keep.a = keep.b, keep.b = t2, keep.ok = !0;
    }
    return keep.ok ? !0 : (turf?.(cam, U.focusD.value + 4.1, null, !0), !1);
  }
  let busy = 0, idle = 0, gp = 0, kd = 1;
  const mp = new T.Matrix4(), same = () => {
    const a = mp.elements, b = cam.matrixWorld.elements;
    let d = 0;
    for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
    return mp.copy(cam.matrixWorld), d;
  };
  function draw() {
    if ((fr === 0 || sun.intensity > 0.02 && fr % (LIFT && Lf > 1 && sp < 0.93 ? 2 : 6) === 0) && (R.shadowMap.needsUpdate = !0), fr++, LIFT) {
      const b = U.front.value < -0.095 && U.white.value > 0.9995;
      if (b !== bare_) {
        bare_ = b;
        for (const o of stat) o.visible = !b;
        ground.visible = !0, ground.material = b ? ground.userData.lite : ground.userData.full;
      }
    }
    skyU.iv.value.copy(cam.matrixWorld), skyU.ip.value.copy(cam.projectionMatrixInverse), R.setClearColor(0, 0), !bare_ && !(SPLIT && held) && turf?.(cam, U.focusD.value + 4.1);
    const H = Math.min(FH, Math.ceil(topOf() * FH / 32) * 32);
    if (FW !== sw || H > sh || H < sh - 96) {
      {
        const n = dpr > 1 && ps >= 2.6 ? 2 : 4;
        sharp.samples !== n && (sharp.samples = n, sharp.dispose());
      }
      sharp.setSize(FW, H), sw = FW, sh = H;
    }
    camS.copy(cam, !1), camS.layers.set(1), camS.setViewOffset(FW, FH, 0, FH - sh, FW, sh), camS.matrixAutoUpdate = !1, camS.matrixWorld.copy(cam.matrixWorld), camS.matrix.copy(cam.matrixWorld), camS.matrixWorldInverse.copy(cam.matrixWorldInverse), camS.matrixWorldAutoUpdate = !1, cu.top.value = sh / FH, cu.open.value = LIN * clamp(Fr / U.focusD.value - 1.06, 0, 1.9);
    {
      const kt2 = busy > 0 ? clamp(Math.min(dpr, 2.25) / (FW / W), 0.7, 1) : 1;
      kd += clamp(kt2 - kd, -0.03, 0.02);
      const k = kd, w = Math.round(FW * k), h = Math.round(sh * k);
      sharp.viewport.set(0, 0, w, h), cu.sc.value.set(w / FW, h / sh), cu.sm.value.set((w - 0.5) / FW, (h - 0.5) / sh);
    }
    if (RAIN) {
      for (const m of splash)
        m.material.uniforms.ps.value = FH * kd / (2 * Math.tan(cam.fov * Math.PI / 360)), m.visible = U.rain.value > 0.01;
      mirror_(), R.setClearColor(0, 0);
    }
    if (U.sharpP.value = 1, drift && (drift.blendSrc = T.DstAlphaFactor), SPLIT && around()) {
      const v = stat.map((o) => o.visible);
      stat.forEach((o) => o.visible = !1), lift_ = [() => stat.forEach((o, i) => o.visible = v[i]), () => stat.forEach((o) => o.visible = !1)], mK.uniforms.t.value = keep.a.texture, mK.uniforms.d.value = keep.a.depthTexture, R.setRenderTarget(sharp), R.clear(), pass(mK, sharp), R.render(scene, camS), lift_ = null, stat.forEach((o, i) => o.visible = v[i]);
    } else
      R.setRenderTarget(sharp), R.clear(), R.render(scene, camS);
    pass(mP, b1);
    for (const k of [1, 2.3])
      mB.uniforms.t.value = b1.texture, mB.uniforms.d.value.set(k * 1.1 / b1.width, 0), pass(mB, b2), mB.uniforms.t.value = b2.texture, mB.uniforms.d.value.set(0, k * 1.1 / b1.height), pass(mB, b1);
    pass(mF, null), R.render(flakeS, cam);
  }
  if (Q.has("dbg") && (window.dbg = () => {
    const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));
    return [s.phi, s.theta, s.radius].map((x) => +x.toFixed(4));
  }), Q.has("shot")) {
    window.shot = (o = {}) => {
      if (o.p != null && (force = sp = o.p), o.fly && go(o.fly), o.v && go(o.v, !0), o.cam && (cam.position.set(...o.cam), base.copy(cam.position), ctl.target.set(...o.tgt || [0, 0.5, 0])), o.w != null && (target = kmh = o.w, ui()), o.l != null && (lmT = lm = o.l, lui()), busy = o.busy | 0, kd = busy ? clamp(2.25 / (FW / W), 0.7, 1) : 1, o.k != null && (kind = o.k, kw.set(kind === 0, kind === 1, kind === 2), lui()), o.az != null) {
        const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));
        s.theta += o.az, cam.position.copy(ctl.target).add(V().setFromSpherical(s)), base.copy(cam.position);
      }
      for (let i = 0; i < (o.n || 3); i++) step(0.04);
      return fr = 0, draw(), !0;
    }, window.bench = (n = 6) => {
      const px = new Uint8Array(4), gl = R.getContext(), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), med = (a2) => a2.sort((x, y) => x - y)[a2.length >> 1], avg2 = (a2) => a2.reduce((x, y) => x + y, 0) / a2.length, o = {};
      let a = [];
      for (let i = 0; i < 20; i++) {
        const t2 = performance.now();
        cloth(i * 0.3, S.wind), a.push(performance.now() - t2);
      }
      o.cloth = med(a);
      for (let i = 0; i < 8; i++)
        step(0.016), fr = 1, draw();
      fin(), a = [];
      for (let i = 0; i < n; i++) {
        fr = 1, R.info.reset();
        const t2 = performance.now();
        step(0.016), draw(), fin(), a.push(performance.now() - t2);
      }
      o.frame = Q.has("mn") ? Math.min(...a) : avg2(a), o.calls = R.info.render.calls, o.tris = R.info.render.triangles;
      let mem = 0;
      for (const t2 of new Set(Object.values(X))) if (t2 && t2.isTexture && t2.image) {
        const b = t2.isCompressedTexture ? 1 : 4;
        mem += t2.image.width * t2.image.height * b * (t2.minFilter === T.LinearMipmapLinearFilter ? 1.333 : 1);
      }
      return o.texMB = mem / 1e6, o.buf = [FW, sh], o.targetMB = (FW * sh * 4 * 12 + FW * sh * 8 + (keep ? FW * sh * 12 * 2 + keep.tw * sh * 4 * 12 : 0)) / 1e6, o;
    }, await rest_of_it(), $("load").remove(), Q.has("noui") && ($("ui").style.display = "none"), window.ready = !0;
    return;
  }
  R.setRenderTarget(sharp);
  try {
    await Promise.race([R.compileAsync(scene, cam), new Promise((r) => setTimeout(r, 6e3))]);
  } catch {
  }
  R.setRenderTarget(null);
  let gC = 0, gI = 0, iW = 0, iH = 0, iP = 0;
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1e3 || 0.016), raw = now - last;
    last = now, step(dt), cam.updateMatrixWorld();
    const mv = same(), dg = Math.abs(G - gp) + Math.abs(gapC - gC) + Math.abs(gapI - gI);
    if (gp = G, gC = gapC, gI = gapI, busy = mv > 3e-4 || dg > 2e-5 ? 9 : busy - 1, idle = here && hold === 0 && gate === 1 && mv < 1e-6 && dg < 1e-6 && W === iW && Hh === iH && ps === iP ? idle + 1 : 0, iW = W, iH = Hh, iP = ps, idle < 40 && draw(), ++seen === 2 && (rest_of_it().catch((e) => console.error(e)), $("load").classList.add("off"), ready = ((performance.now() - T0) / 1e3).toFixed(1)), raw < 400 && (avg = avg * 0.96 + raw * 0.04), seen % 40 === 0 && ($("stat").textContent = `${(done / 1e6).toFixed(1)} MB, ready in ${ready} s, ${Math.min(120, Math.round(1e3 / avg))} fps`), seen > 40) {
      if (slow = slow * 0.95 + raw * 0.05, slow > 38 && seen % 45 === 0) {
        if (ps > Math.min(dpr, 2)) ps = Math.max(Math.min(dpr, 2), ps * 0.88);
        else return;
        size();
      }
    } else slow = 16;
    seen === 12 && window.LAB && window.LAB.ready({ mb: done / 1e6, s: +ready, run: (n) => {
      R.setAnimationLoop(null);
      const px = new Uint8Array(4), gl = R.getContext(), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), a = [];
      for (let i = 0; i < 10; i++)
        step(0.016), draw();
      fin();
      for (let i = 0; i < n; i++) {
        const t2 = performance.now();
        step(0.016), draw(), fin(), a.push(performance.now() - t2);
      }
      return last = performance.now(), R.setAnimationLoop(loop), a.reduce((x, y) => x + y, 0) / n;
    } });
  };
  window.FILM = { async open(w, h, fps = 60) {
    for (; !here; ) await new Promise((r) => setTimeout(r, 100));
    const sph = () => new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), turn = (s) => {
      const q = sph();
      q.theta += s.a, q.radius *= s.k, cam.position.copy(ctl.target).add(V().setFromSpherical(q)), base.copy(cam.position);
    };
    R.setAnimationLoop(null);
    const own = now_ === "ridge", c = sph();
    go("ridge", !0);
    const d = sph(), was = own ? { a: c.theta - d.theta, k: c.radius / d.radius } : { a: 0, k: 1 };
    film = { w, h, r: Math.min(w, h) / (w < h ? 430 : 1080) }, size(), go("ridge", !0), turn(was), busy = 0, kd = 1, force = 0;
    for (let i = 0; i < 40; i++)
      idle = 0, step(1 / 30);
    return {
      frame(p) {
        force = p, idle = 0, busy = 0, kd = 1, fr = 0;
        for (let q = 0; q < 60 / fps; q++) step(1 / 60);
        return draw(), R.domElement;
      },
      close() {
        film = null, force = null, size(), go("ridge", !0), turn(was), idle = 0, last = performance.now(), R.setAnimationLoop(loop);
      }
    };
  } }, R.setAnimationLoop(loop);
}
addEventListener("hashchange", () => {
  (window.pick() !== S.id || window.wet() !== !!S.rain) && location.reload();
}), main().catch((e) => {
  console.error(e), $("load").classList.add("bad"), $("load").querySelector("b").textContent = "This view couldn\u2019t start. Reload, or try a browser with WebGL 2.";
});
