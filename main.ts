import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const R=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<=|>=|<>|[-+*/^&=<>%(),]))/yg;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const err=c=>({e:c}),isE=v=>v&&typeof v.e=='string',fin=x=>isFinite(x)?x:err('#NUM!'),wh=v=>isE(v)?v:Math.trunc(v);
let M,T=0,RF;
function parse(src){
const ts=[...src.matchAll(R)];RF=[];
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=[7,ts[i++][5],a,nx()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1]||t[2])return[0,t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const p=t[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]),a=p[0],b=p[1]||a,n=p[1]?[2,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:[1,a[0],a[1]];RF.push(n);return n}
if(t[4]){const w=t[4].toUpperCase();if(!op('('))return w==='TRUE'?[0,true]:w==='FALSE'?[0,false]:[3,w];i++;const a=[];while(!op(')')){a.push(cmp());if(op(','))i++}i++;return[6,w,a]}
const e=cmp();i++;return e;
};
const pc=()=>{let a=op('-')||op('+')?[4,ts[i++][5],pc()]:prim();while(op('%')){i++;a=[5,a]}return a};
const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'<>=<><=');
return cmp();
}
function wb(text){
const at=[],fs=[];
for(const line of text.split('\n'))if(line){
const[q,s]=line.split('\t'),c=q.charCodeAt(0)-64,r=+q.slice(1),f=s[0]==='=';
const x={c,r,f};
if(f){x.ast=parse(s.slice(1));x.rf=RF;fs.push(x)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
at[r*32+c]=x;
}
for(const f of fs){
const out=new Set();
for(const g of f.rf){if(g[0]===1){const x=at[g[2]*32+g[1]];if(x&&x.f)out.add(x)}else for(const x of fs)if(x.c>=g[1]&&x.c<=g[3]&&x.r>=g[2]&&x.r<=g[4])out.add(x)}
f.dp=out;
}
const circ=new Set();
for(const f of fs){const st=[f];f.tk=++T;let cy=0;while(st.length&&!cy){const v=st.pop();for(const w of v.dp){if(w===f){cy=1;break}if(w.tk!==T){w.tk=T;st.push(w)}}}if(cy)circ.add(f)}
const val=(c,r)=>{const x=at[r*32+c];if(!x)return null;if(!x.f)return x.v;if(circ.has(x))return err('#CIRC!');if(x.v===undefined&&(x.v=ev(x.ast))===null)x.v=0;return x.v};
const toN=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?v?1:0:((M=v.match(NT))?+M[1]/(M[2]?100:1):err('#VALUE!'));
const toT=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:((M=v.toUpperCase())==='TRUE'?true:M==='FALSE'?false:err('#VALUE!'));
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const nz=(v,t)=>v===null?(typeof t=='number'?0:typeof t=='string'?'':false):v;
const cmp2=(a,b)=>{a=nz(a,b);b=nz(b,a);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const l=a.toLowerCase(),m=b.toLowerCase();return l<m?-1:l>m?1:0}return Math.sign(a-b)};
const lk=(v,l,t)=>{let f=-1,k=-1;for(const x of l){k++;if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=cmp2(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const rc=n=>n[0]===2?n.slice(1):n[0]===1?[n[1],n[2],n[1],n[2]]:null;
const cs=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(val(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rc(x);if(q){for(const v of cs(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}}else{const v=toN(ev(x));if(isE(v))return v;o.push(v)}}return o};
const side=(a,l)=>{const t=toT(ev(a[0]));if(isE(t))return t;const n=a[1]?wh(toN(ev(a[1]))):1;if(isE(n))return n;if(n<0)return err('#VALUE!');return l?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{let n=toN(ev(a[0]));if(isE(n))return n;n|=0;if(n<61||n>2958465)return err('#NUM!');const g=new Date((n-25569)*864e5);return[g.getUTCFullYear(),g.getUTCMonth()+1,g.getUTCDate()][k]};
const AR={IF:'23',VLOOKUP:'34',INDEX:'23',MATCH:'23',LEFT:'12',RIGHT:'12',LEN:'11',DATE:'33',YEAR:'11',MONTH:'11',DAY:'11'};
const VR=a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return err('#N/A');const q=rc(a[1]);if(!q)return err('#VALUE!');return[q,v]};
const F={SUM(a){const x=nums(a);return isE(x)?x:fin(x.reduce((s,v)=>s+v,0))},AVERAGE(a){const x=nums(a);return isE(x)?x:x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):err('#DIV/0!')},MIN(a){const x=nums(a);return isE(x)?x:x.length?Math.min(...x):0},MAX(a){const x=nums(a);return isE(x)?x:x.length?Math.max(...x):0},COUNT(a){let n=0;for(const x of a){const q=rc(x),vs=q?cs(q):[ev(x)];for(const v of vs)if(typeof v=='number')n++;else if(!q&&(typeof v=='boolean'||(typeof v=='string'&&v.match(NT))))n++}return n},IF(a){const c=toB(ev(a[0]));if(isE(c))return c;if(c)return ev(a[1]);return a.length===3?ev(a[2]):false},VLOOKUP(a){const r=VR(a);if(isE(r))return r;const[q,v]=r;const col=wh(toN(ev(a[2])));if(isE(col))return col;const ap=a.length===4?toB(ev(a[3])):true;if(isE(ap))return ap;if(col<1||col>q[2]-q[0]+1)return err(col<1?'#VALUE!':'#REF!');const k=lk(v,cs([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return err('#N/A');return val(q[0]+col-1,q[1]+k)},INDEX(a){const q=rc(a[0]);if(!q)return err('#VALUE!');let row=wh(toN(ev(a[1]))),col=1;if(isE(row))return row;if(a.length===3){col=wh(toN(ev(a[2])));if(isE(col))return col}else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1}if(row<1||col<1||row>q[3]-q[1]+1||col>q[2]-q[0]+1)return err(row<1||col<1?'#VALUE!':'#REF!');return val(q[0]+col-1,q[1]+row-1)},MATCH(a){const r=VR(a);if(isE(r))return r;const[q,v]=r;let t=1;if(a.length===3){t=wh(toN(ev(a[2])));if(isE(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return err('#N/A');const k=lk(v,cs(q),t);return k<0?err('#N/A'):k+1},CONCAT(a){let s='';for(const x of a){const q=rc(x);for(const v of q?cs(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},LEFT:a=>side(a,1),RIGHT:a=>side(a,0),LEN(a){const t=toT(ev(a[0]));return isE(t)?t:t.length},DATE(a){const p=a.map(x=>wh(toN(ev(x))));for(const v of p)if(isE(v))return v;const[y,m,d]=p;if(y<1900||y>9999)return err('#NUM!');const s=Math.round(Date.UTC(y,m-1,d)/864e5)+25569;if(!(s>=61&&s<=2958465))return err('#NUM!');return s},YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
const bn=(o,a,b)=>{
if(o==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if('<>=<><='.includes(o)){if(isE(a))return a;if(isE(b))return b;const c=cmp2(a,b);return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(o==='+'||o==='-'||o==='*')return fin(o==='+'?x+y:o==='-'?x-y:x*y);
if(o==='/')return y===0?err('#DIV/0!'):fin(x/y);
if(x===0&&(y===0||y<0))return err(y===0?'#NUM!':'#DIV/0!');
const p=x**y;return p!==p?err('#NUM!'):fin(p);
};
const ev=n=>{
switch(n[0]){
case 0:return n[1];case 1:return val(n[1],n[2]);case 2:return err('#VALUE!');case 3:return err('#NAME?');
case 4:case 5:{if(n[0]===4&&n[1]==='+')return ev(n[2]);const x=toN(ev(n[n[0]===4?2:1]));if(isE(x))return x;return n[0]===4?(x===0?0:-x):x/100}
case 6:{const f=F[n[1]];if(!f)return err('#NAME?');const r=AR[n[1]];if(r&&(n[2].length<r[0]||n[2].length>r[1]))return err('#VALUE!');return f(n[2])}
default:return bn(n[1],ev(n[2]),ev(n[3]));
}
};
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):''+v;
return fs.map(x=>String.fromCharCode(64+x.c)+x.r+'\t'+fmt(val(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
