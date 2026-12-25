// Kovové a diamantové zvieratá. Odlesk sa počíta priamo v programe z vymyslenej oblohy a zeme, netreba naň žiadny obrázok ani ďalšie kreslenie scény.
// Všetky kovy majú spoločný program, líšia sa len číslami: sila odlesku, drsnosť, sýtosť oblohy, diamant.
import * as T from 'three';
export const KOV = { 1: [.95, .16, .12, 0], 6: [.88, .34, .35, 0], 7: [1, .02, 1, 0], 8: [.96, .1, .7, 1] };
const ENV = `varying float vKov;varying vec3 vNo,vPo;uniform vec4 kovP;uniform mat3 normalMatrix;
vec3 kovObloha(vec3 r,float d,float s){float y=r.y,h=smoothstep(-.02-d*.7,.03+d*.7,y);
vec3 zem=mix(vec3(.09+d,.12+d,.22+d*.9),vec3(.7,.76,.88),smoothstep(-.02,1.,-y)),neb=mix(vec3(.93,.97,1.),vec3(.2,.48,.95),smoothstep(.02,.95,y));
float o=sin(r.x*4.6+r.z*2.3+.6)*sin(r.z*5.2-r.x*1.7+2.);neb=mix(neb,vec3(1.),smoothstep(.12-d,.5+d,o)*.75*smoothstep(0.,.3,y));
vec3 c=mix(zem,neb,h);c+=vec3(1.,.97,.9)*exp(-pow((y-.07)/(.07+d*.4),2.))*.45;
float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,s);float n=max(dot(r,normalize(vec3(.45,.8,.4))),0.);return c+vec3(1.,.95,.82)*(pow(n,90.-d*150.)*(2.2-d*3.)+pow(n,7.)*.28);}
vec3 kovFarba(vec3 svetlo,vec3 farba,vec3 normal){float jas=clamp(dot(svetlo,vec3(.33))/(dot(farba,vec3(.33))+.04),0.,1.5),lf=.16+.8*jas;vec3 V=normalize(vViewPosition),N=normal;
if(kovP.w>.5){vec3 q=floor(vec3(dot(vPo,vec3(.86,.42,.28)),dot(vPo,vec3(-.46,.8,.38)),dot(vPo,vec3(.24,-.5,.83)))*4.3),a=fract(sin(vec3(dot(q,vec3(12.98,78.23,37.72)),dot(q,vec3(39.35,11.13,83.15)),dot(q,vec3(73.16,52.24,9.15))))*437.58);
N=normalize(normal+normalMatrix*(a-.5)*1.5);vec3 R=inverseTransformDirection(reflect(-V,N),viewMatrix);float c=clamp(dot(N,V),0.,1.);
vec3 ohen=.5+.5*cos(6.2832*(a.x*1.3+c*.8+vec3(0.,.33,.67)));float z=pow(.5+.5*sin(a.y*41.+R.x*8.+R.z*6.+R.y*4.),18.);
return (farba*(.34+.62*kovObloha(R,.34,.55))+ohen*(.12+.22*(1.-c))+vec3(1.)*z*.8)*lf*1.08+.05;}
vec3 R=inverseTransformDirection(reflect(-V,N),viewMatrix);float f=pow(1.-clamp(dot(N,V),0.,1.),4.);return kovObloha(R,kovP.y,kovP.z)*mix(farba,vec3(1.),f*.6)*lf*(1.08+kovP.y*.6);}
void main() {`;
const kov = (v, kosti) => { const m = new T.MeshLambertMaterial({ vertexColors: true }), u = { value: new T.Vector4(...KOV[v]) }; m.onBeforeCompile = s => { s.uniforms.kovP = u; s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float kov;varying float vKov;varying vec3 vNo,vPo;\nvoid main() {vKov=kov;vNo=normal;vPo=position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', ENV).replace('#include <opaque_fragment>', 'if(vKov>.01)outgoingLight=mix(outgoingLight,kovFarba(outgoingLight,diffuseColor.rgb,normal),vKov*kovP.x);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'kov'; return m; };
const M = new Map(), daj = (v, k) => { const q = v + k; return M.get(q) || M.set(q, kov(v)).get(q); };
export const jeKov = v => !!KOV[v];
export const kovMat = v => daj(v, 'p'), kovKosti = v => daj(v, 'k'); // druhý je pre zvieratá s kosťami
// označí, ktoré časti tvaru sa lesknú: celý povrch dostane rovnakú hodnotu
export const leskni = (g, k = 1) => { g.setAttribute('kov', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; };
// dva neviditeľné tvary, aby sa program preložil už na načítacej obrazovke a prvé kovové zviera nesekalo
export function kovVopred() { const g = new T.Group(), b = leskni(new T.BoxGeometry(.01, .01, .01)); b.setAttribute('color', new T.BufferAttribute(new Float32Array(b.attributes.position.count * 3).fill(1), 3)); const n = b.attributes.position.count; b.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(n * 4), 4)); b.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 ? 0 : 1), 4)); const s = new T.SkinnedMesh(b, kovKosti(1)), o = new T.Bone(); s.add(o); s.bind(new T.Skeleton([o])); g.add(new T.Mesh(b, kovMat(1)), s); g.visible = false; return g; }
