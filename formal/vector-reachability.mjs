// Bounded host-only fixed-storage model versus immutable vector snapshots.
const result=(function verifyVector(){
 const cap=8,zero=()=>Array(cap+1).fill(0);
 const fresh=()=>({n:0,L:zero(),R:zero(),A:zero(),B:zero()});
 const clone=s=>({n:s.n,L:s.L.slice(),R:s.R.slice(),A:s.A.slice(),B:s.B.slice()});
 const pair=(s,r,i)=>(i<2?s.L:s.R)[r], read=(s,r,i)=>(i%2?s.B:s.A)[pair(s,r,i)];
 const check=(x,m)=>{if(!x)throw Error(m)};
 function impl(s,r,i,v,mut=0){
  if(r<0||r>s.n||i<0||i>=4||Math.abs(v)>1000000)return -1;
  if(read(s,r,i)===v&&mut!==1)return r;
  if(s.n>=cap)return -1;
  const p=pair(s,r,i),k=s.n+1,write=mut===2?p:k;
  s.A[write]=i%2?s.A[p]:v;s.B[write]=i%2?v:s.B[p];
  s.L[k]=i<2?k:s.L[r];s.R[k]=i<2?s.R[r]:k;
  if(mut===3){if(i<2)s.R[k]=k;else s.L[k]=k}
  s.n=k;return k
 }
 function ref(a,r,i,v){
  if(r<0||r>=a.length||i<0||i>=4||Math.abs(v)>1000000)return [a,-1];
  if(a[r][i]===v)return [a,r];
  if(a.length===cap+1)return [a,-1];
  const x=a[r].slice();x[i]=v;return [[...a,x],a.length]
 }
 const stats={prefixes:0,operations:0,snapshotCells:0,rejections:0,noops:0,changed:0,mutationWitnesses:[0,0,0]};
 function compare(s,a){
  check(s.n===a.length-1,"count");for(let r=0;r<a.length;r++)for(let i=0;i<4;i++){check(pair(s,r,i)>=0&&pair(s,r,i)<=r,"pair bound");check(read(s,r,i)===a[r][i],"snapshot");stats.snapshotCells++}
 }
 function test(s,a,r,i,v){
  const n=clone(s),[b,k]=ref(a,r,i,v),got=impl(n,r,i,v);stats.operations++;check(got===k,"result");compare(n,b);
  if(k<0||b===a){check(JSON.stringify(n)===JSON.stringify(s),"atomicity");if(k<0)stats.rejections++;else stats.noops++}
  else {stats.changed++;check(pair(n,k,i)===k,"fresh pair");check(pair(n,k,i^2)===pair(s,r,i^2),"untouched pair");for(let j=0;j<4;j++)check(n[["L","R","A","B"][j]].slice(0,s.n+1).every((v,i)=>v===s[["L","R","A","B"][j]][i]),"old storage overwritten")}
  for(let m=1;m<=3;m++){let x=clone(s),result=impl(x,r,i,v,m);if(result!==got||JSON.stringify(x)!==JSON.stringify(n))stats.mutationWitnesses[m-1]++}
  return [n,b,k]
 }
 function walk(s,a,depth){stats.prefixes++;for(const e of [[-1,0,1],[s.n+1,0,1],[0,-1,1],[0,4,1],[0,0,1000001],[0,0,-1000001]])test(s,a,...e);if(depth===3)return;
  for(let r=0;r<=s.n;r++)for(let i=0;i<4;i++)for(let v=-1;v<=1;v++){let [n,b]=test(s,a,r,i,v);walk(n,b,depth+1)}
 }
 walk(fresh(),[[0,0,0,0]],0);
 let s=fresh(),a=[[0,0,0,0]],r=0;
 for(let i=1;i<=cap;i++){[s,a,r]=test(s,a,r,0,i)}
 for(let j=0;j<=cap;j++)for(let i=0;i<4;i++){test(s,a,j,i,a[j][i]);test(s,a,j,i,a[j][i]+1)}
 check(stats.mutationWitnesses.every(x=>x>0),"mutation coverage");return stats
})();
console.log(JSON.stringify(result));
