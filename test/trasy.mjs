// výpočet trás troch neznámych lodí: node test/trasy.mjs
import { ISLES, SIZE, height } from '../src/zem.js';
const TAU=Math.PI*2;
function trasa(B, v) {
  const N = 900, P = [], n = B.length; for (let i = 0; i < N; i++) { const u = i / N * n, k = Math.floor(u), t = u - k, [a, b, c, d] = [-1, 0, 1, 2].map(j => B[(k + j + n) % n]), f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); P.push([f(0), f(1)]); }
  return P; }
const S=[...ISLES].map(I=>[Math.atan2(I.z,I.x),I,Math.hypot(I.x,I.z)]).sort((a,b)=>a[0]-b[0]);
console.log(S.map(s=>[s[1].id,(s[0]*57.3).toFixed(0),s[2].toFixed(0),s[1].r].join(' ')).join(' | '));
// vzor: pre každý ostrov 'i' vnútri / 'o' vonku
const plan=(p,med)=>S.flatMap(([a,I,R],i)=>{ const b=S[(i+1)%S.length]; let d=b[0]-a; if(d<=0)d+=TAU; const rf=(q,s)=>s==='i'?Math.min(262,(176+q[2]-q[1].r-26)/2+4):q[2]+q[1].r+27; const r1=rf(S[i],p[i]),r2=rf(b,p[(i+1)%p.length]); const w=Math.asin(Math.min(.9,(I.r+26)/R))*.62; const out=p[i]==='o'?[[a-w,r1-14],[a,r1],[a+w,r1-14]]:[[a,r1]]; const m=Math.max(1,Math.round(d/ .62)-1); const am0=a+(p[i]==='o'?w:0), am1=a+d-(p[(i+1)%p.length]==='o'?Math.asin(Math.min(.9,(b[1].r+26)/b[2]))*.62:0); for(let j=1;j<=m;j++){const u=j/(m+1); out.push([am0+(am1-am0)*u, r1+(r2-r1)*u+(med[i]||0)*Math.sin(u*Math.PI)]);} return out.map(([a,r])=>[Math.cos(a)*r,Math.sin(a)*r]);});
const cl=P=>{let m=1e9,w='',b=0;for(const [x,z] of P){for(const [,I] of S){const d=Math.hypot(x-I.x,z-I.z)-I.r;if(d<m){m=d;w=I.id}}const d=Math.hypot(x,z)-SIZE;if(d<m){m=d;w='pev'}b=Math.max(b,((x-41)/415)**4+((z-56)/365)**4);}return [m.toFixed(1),w,b.toFixed(2)];};
const lat=[]; for(let k=0;k<128;k++){const p=[...k.toString(2).padStart(7,'0')].map(c=>c==='1'?'o':'i');const P=trasa(plan(p,[]));const c=cl(P);lat.push([p.join(''),...c]);}
lat.sort((a,b)=>b[1]-a[1]);console.log(lat.filter(l=>l[3]<.93).slice(0,60).map(l=>l.join(' ')).join('\n'));
console.log('----');
const hust=(P,n)=>{const L=[0];for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];L.push(L[i]+Math.hypot(q[0]-P[i][0],q[1]-P[i][1]));}const T=L[P.length];return Array.from({length:n},(_,j)=>{const s=j/n*T;let i=0;while(L[i+1]<s)i++;const t=(s-L[i])/(L[i+1]-L[i]),a=P[i],b=P[(i+1)%P.length];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];});};
const elast=(P,n=120,cl_=27)=>{P=hust(P,n);for(let k=0;k<1500;k++){P=P.map((p,i)=>{const a=P[(i-1+n)%n],b=P[(i+1)%n],a2=P[(i-2+n)%n],b2=P[(i+2)%n];let x=p[0]+((a[0]+b[0])/2-p[0])*.35-((a2[0]+b2[0])/2-(a[0]+b[0])/2)*.12,z=p[1]+((a[1]+b[1])/2-p[1])*.35-((a2[1]+b2[1])/2-(a[1]+b[1])/2)*.12;for(const O of [...S.map(s=>[s[1].x,s[1].z,s[1].r+cl_]),[0,0,SIZE+24]]){const dx=x-O[0],dz=z-O[1],d=Math.hypot(dx,dz);if(d<O[2]){x=O[0]+dx/d*O[2];z=O[1]+dz/d*O[2];}}const A=(x-41)/415,C=(z-56)/365,q=A**4+C**4;if(q>.86){const m=(.86/q)**.25;x=41+A*m*415;z=56+C*m*365;}return[x,z];});if(k%50===49)P=hust(P,n);}return P;};
const V={noc:'oioiooi',para:'ioioioi',drak:'iooioio'},DIR={noc:1,para:-1,drak:1},out={};
for(const k in V){let P=elast(plan([...V[k]],[]));P=hust(P,34);if(DIR[k]<0)P.reverse();const T=trasa(P);let L=0;for(let i=0;i<900;i++)L+=Math.hypot(T[(i+1)%900][0]-T[i][0],T[(i+1)%900][1]-T[i][1]);let krut=0;for(let i=0;i<900;i++){const a=T[i],b=T[(i+4)%900],c=T[(i+8)%900];let d=Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);d-=Math.round(d/TAU)*TAU;krut=Math.max(krut,Math.abs(d)/Math.hypot(b[0]-a[0],b[1]-a[1]));}out[k]={P,T,L};console.log(k,V[k],'L',L.toFixed(0),'clear',cl(T).join(' '),'min R',(1/krut).toFixed(0));}
// spoločná perióda: najmenšia vzdialenosť medzi loďami podľa posunov
const at=(k,f)=>{const T=out[k].T;if(!out[k].S){const s=[0];for(let i=0;i<900;i++)s.push(s[i]+Math.hypot(T[(i+1)%900][0]-T[i][0],T[(i+1)%900][1]-T[i][1]));out[k].S=s;}const s=(f%1+1)%1*out[k].L;let a=0,b=900;while(b-a>1){const m=a+b>>1;out[k].S[m]<=s?a=m:b=m;}return T[a];};
let best=[0];for(let i=0;i<24;i++)for(let j=0;j<24;j++){let m=1e9;for(let t=0;t<240;t++){const A=at('noc',t/240),B=at('para',t/240+i/24),C=at('drak',t/240+j/24);m=Math.min(m,Math.hypot(A[0]-B[0],A[1]-B[1]),Math.hypot(A[0]-C[0],A[1]-C[1]),Math.hypot(C[0]-B[0],C[1]-B[1]));}if(m>best[0])best=[m,i/24,j/24];}console.log('odstup',best);
for(const k in out)console.log(k+': '+JSON.stringify(out[k].P.map(p=>p.map(Math.round))));
