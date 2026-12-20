const fs=require('fs');eval(fs.readFileSync(process.argv[2],'utf8')+';global.MAPS=MAPS');
for(const m of MAPS){const g=m.grid;let errs=[];
 if(g.length!==17)errs.push('rows '+g.length);
 g.forEach((r,i)=>{if(r.length!==26)errs.push(`row${i} len ${r.length}`)});
 const W=26,H=17,walk=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&'.,KPVCG'.includes(g[y][x]);
 let s;g.forEach((r,y)=>{const x=r.indexOf('P');if(x>=0)s=[x,y]});
 const seen=new Set([s+'']);const q=[s];while(q.length){const [x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(walk(nx,ny)&&!seen.has(nx+','+ny)){seen.add(nx+','+ny);q.push([nx,ny])}}}
 const cnt={};g.forEach((r,y)=>[...r].forEach((c,x)=>{cnt[c]=(cnt[c]||0)+1;
  if('KVCG'.includes(c)&&!seen.has(x+','+y))errs.push(`${c} unreachable at ${x},${y}`);
  if(c==='H'){if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has((x+dx)+','+(y+dy))))errs.push(`H unreachable ${x},${y}`)}
  if('VC'.includes(c)&&!(x==0||y==0||x==W-1||y==H-1))errs.push(c+' not on border');
 }));
 console.log(m.id.padEnd(8),`K${cnt.K} H${cnt.H} G${cnt.G||0} V${cnt.V} C${cnt.C}`,errs.join('; ')||'OK');}
