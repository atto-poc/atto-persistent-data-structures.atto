// Bounded host-only append-history model; not a runtime allocation proof.
const stats=(function verifyArena(){
 const cap=5, values=[-1,0,1];let histories=0,edges=0,rejections=0,snapshots=0,mutationWitnesses=0;
 function check(b,m){if(!b)throw Error(m)}
 function walk(v,t,ref){
   let n=v.length-1; histories++;
   for(let i=0;i<=n;i++){let got=[],r=i;while(r){check(r>0&&r<=n&&t[r]<r,"bad tail");got.push(v[r]);r=t[r]}check(JSON.stringify(got)===JSON.stringify(ref[i]),"snapshot mismatch");snapshots++}
   for(let root=-1;root<=n+1;root++)for(let value of values){edges++;let admit=root>=0&&root<=n&&n<cap;if(!admit){rejections++;if(root>n&&root<=cap&&n<cap)mutationWitnesses++;continue}
     walk([...v,value],[...t,root],[...ref,[value,...ref[root]]]);
   }
 }
 walk([0],[0],[[]]);check(mutationWitnesses>0,"mutation not detected");return {capacity:cap,histories,edges,rejections,snapshots,mutationWitnesses}
})();
console.log(JSON.stringify(stats));
