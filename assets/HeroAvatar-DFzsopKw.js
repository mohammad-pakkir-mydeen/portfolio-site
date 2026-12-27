import{r as m,j as h}from"./index-DFbukiKI.js";import{u as y,a as S,C as w,V as b,b as C,A as E,N as z,B,c as x,S as F,P as R,d as A}from"./SceneCanvas-lnhXwtDk.js";import{u as T}from"./useReducedMotion-B9aIqlni.js";import{c as I,S as _,A as L,a as G,C as H,p as k}from"./ScrollRig-631uZfj5.js";import"./drawStats-BjO4VJar.js";const j="/portfolio-site/assets/intro-Ri4b82v6.glb",P=7,D=2.2,N=4;function q(t,o,c){const s=document.createElement("canvas");s.width=420,s.height=180;const l=s.getContext("2d",{willReadFrequently:!0});l.font="700 150px monospace",l.textAlign="center",l.textBaseline="middle",l.fillText(t,210,95);const{data:r}=l.getImageData(0,0,420,180),d=[];for(let e=0;e<420*180;e++)r[e*4+3]>128&&d.push(e);const i=new Float32Array(o*3);for(let e=0;e<o;e++){const n=d[Math.floor(Math.random()*d.length)]??0;i[e*3]=((n%420+Math.random())/420-.5)*c,i[e*3+1]=(.5-(Math.floor(n/420)+Math.random())/180)*c*(180/420),i[e*3+2]=(Math.random()-.5)*.25}return i}function M(t,o){const c=new Float32Array(t*3);for(let s=0;s<t;s++)c.set(o(s/t,s),s*3);return c}function O(t){const o=Math.PI*(3-Math.sqrt(5)),c=M(t,(d,i)=>{const e=1-2*d,n=Math.sqrt(1-e*e);return[Math.cos(i*o)*n*1.75,e*1.75,Math.sin(i*o)*n*1.75]}),s=M(t,(d,i)=>{const e=i%6,n=u=>[Math.cos(u/6*Math.PI*2)*1.8,Math.sin(u/6*Math.PI*2)*1.45],[p,a]=n(e);if(i%5<2){const[u,v]=n((e+1+i%3)%6),g=Math.random();return[p+(u-p)*g,a+(v-a)*g,0]}const f=Math.random()*Math.PI*2;return[p+Math.cos(f)*.34,a+i%4*.12-.18+Math.sin(f)*.09,Math.sin(f)*.34]}),l=M(t,(d,i)=>{const e=.4+Math.sqrt(d)*1.9,n=e*2.6+i%3*(Math.PI*2/3)+(Math.random()-.5)*.7;return[Math.cos(n)*e,Math.sin(n)*e*.42+(Math.random()-.5)*.16,Math.sin(n)*e*.5]}),r=new B;return r.setAttribute("position",new x(c,3)),r.setAttribute("aCode",new x(q("</>",t,3.7),3)),r.setAttribute("aCluster",new x(s,3)),r.setAttribute("aGalaxy",new x(l,3)),r.setAttribute("aSeed",new x(Float32Array.from({length:t},Math.random),1)),r}const V=`
attribute vec3 aCode, aCluster, aGalaxy;
attribute float aSeed;
uniform float uTime, uFrom, uTo, uMorph, uSize, uPulse;
uniform vec2 uPointer;
varying float vSeed;
varying float vAlpha;
vec3 shape(float id) {
  if (id < 0.5) return position;
  if (id < 1.5) return aCode;
  if (id < 2.5) return aCluster;
  return aGalaxy;
}
void main() {
  float t = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uMorph);
  vec3 p = mix(shape(uFrom), shape(uTo), t);
  float loose = sin(t * 3.14159);
  vec3 drift = vec3(sin(aSeed * 91.0 + uTime), cos(aSeed * 57.0 + uTime * 0.8), sin(aSeed * 33.0 - uTime * 0.6));
  p += drift * (0.018 + loose * 0.7);
  float turn = sin(uTime * 0.25) * 0.45;
  p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
  float ring = uPulse * 4.0;
  float d = length(p.xy);
  p *= 1.0 + 0.35 * exp(-pow((d - ring) * 3.0, 2.0)) * (1.0 - uPulse) * step(0.001, uPulse);
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * view;
  vec2 away = clip.xy / clip.w - uPointer;
  away.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
  float push = exp(-dot(away, away) * 26.0) * 0.14;
  clip.xy += normalize(away + 0.0001) * push * clip.w;
  gl_Position = clip;
  gl_PointSize = uSize * (0.6 + aSeed * 1.1) * (6.0 / -view.z);
  vSeed = aSeed;
  vAlpha = 0.35 + 0.65 * smoothstep(-9.5, -6.0, view.z);
}`,W=`
uniform vec3 uColorA, uColorB;
varying float vSeed;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(mix(uColorA, uColorB, smoothstep(0.55, 0.9, vSeed)), vAlpha * smoothstep(0.5, 0.15, d) * 0.62);
  #include <colorspace_fragment>
}`;function J({count:t}){const o=y(),c=T(),s=S(e=>e.gl.domElement),l=m.useMemo(()=>O(t),[t]),r=m.useRef(null),d=m.useRef({inShape:0,pulse:0}),i=m.useMemo(()=>({uTime:{value:0},uFrom:{value:0},uTo:{value:0},uMorph:{value:0},uPulse:{value:0},uSize:{value:3},uPointer:{value:new b(9,9)},uColorA:{value:new w},uColorB:{value:new w}}),[]);return m.useEffect(()=>()=>l.dispose(),[l]),m.useEffect(()=>{const e=s.closest("section"),n=p=>{p.target.closest("a, button")||(d.current={inShape:P,pulse:.01})};return e?.addEventListener("click",n),()=>e?.removeEventListener("click",n)},[s]),C(({pointer:e,gl:n},p)=>{const a=r.current?.uniforms;if(!a)return;const f=Math.min(p,.05),u=d.current;if(a.uColorA.value.set(o.particles[0]),a.uColorB.value.set(o.particles[1]),a.uSize.value=3*n.getPixelRatio(),c){a.uMorph.value=1;return}u.inShape+=f,u.inShape>P&&(u.inShape=0,a.uFrom.value=a.uTo.value,a.uTo.value=(a.uTo.value+1)%N),u.pulse>0&&(u.pulse=u.pulse>=1?0:u.pulse+f*1.2),a.uTime.value+=f,a.uMorph.value=Math.min(u.inShape/D,1),a.uPulse.value=u.pulse,(e.x!==0||e.y!==0)&&a.uPointer.value.lerp(e,.15)}),h.jsx("points",{geometry:l,frustumCulled:!1,children:h.jsx("shaderMaterial",{ref:r,uniforms:i,vertexShader:V,fragmentShader:W,transparent:!0,depthWrite:!1,blending:o.glow?E:z},String(o.glow))})}k(j);const K=[-.3,.75];function Q({lens:t,center:o}){const c=A(),s=T(),l=y();return m.useEffect(()=>{t.color.value.set(l.particles[0]).convertLinearToSRGB()},[t,l]),C(({pointer:r,gl:d,clock:i,viewport:e})=>{const{width:n,height:p}=d.domElement,a=t.circle.value;let[f,u]=[(r.x+1)/2*n,(r.y+1)/2*p],v=0;c?s||(f=(o[0]/e.width+.5)*n,u=(o[1]/e.height+.5+Math.sin(i.elapsedTime*.7)*.07)*p,v=n*.13):(r.x!==0||r.y!==0)&&(v=p*.12);const g=s?1:.16;a.x+=(f-a.x)*g,a.y+=(u-a.y)*g,a.z+=(v-a.z)*.08}),null}function U(){const{width:t,height:o}=S(s=>s.viewport),c=S(s=>s.size.width>=1024);return m.useMemo(()=>c?{scale:.86,position:[0,-1.45,0]}:t>o?{scale:1,position:[t*.24,-1.42,0]}:{scale:t/2.75*1.05,position:[0,-o/2+.05,0]},[t,o,c])}function X({containerRef:t}){const o=m.useMemo(I,[]),c=y(),s=A(),{scale:l,position:r}=U(),d=[r[0],r[1]+1.2*l];return h.jsxs(h.Fragment,{children:[h.jsxs("group",{position:r,scale:l,children:[h.jsx("group",{position:[0,1.42,-1.6],scale:.76,children:h.jsx(J,{count:s?5e3:1e4})}),h.jsx(_,{containerRef:t,isHero:!0,rotationRange:K,inertiaSpeed:4.4,depthIntensity:.25,pitchIntensity:.15,mouseInfluence:.12,children:h.jsx(m.Suspense,{fallback:h.jsx(G,{}),children:h.jsx(L,{url:j,targetHeight:2.55,lens:o})})}),!c.glow&&!s&&h.jsx(H,{opacity:.55,scale:6,blur:2.6,far:3,resolution:256,color:"#000000"})]}),h.jsx(Q,{lens:o,center:d})]})}function oe({active:t,containerRef:o}){return h.jsxs(F,{active:t,shadows:!0,className:"!absolute inset-0",eventSource:o.current?.closest("section")??void 0,children:[h.jsx(R,{makeDefault:!0,fov:30,position:[0,0,6.2]}),h.jsx(X,{containerRef:o})]})}export{oe as default};
