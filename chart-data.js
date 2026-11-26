(function(root){
 'use strict';
 function technique(work){
  const medium=String(work.medium||'');
  return /темпер|tempera/i.test(medium)?'tempera':/масло|\boil\b/i.test(medium)?'oil':'other';
 }
 function summarize(items,chapters){
  const exact=items.filter(w=>!w.approximate&&Number.isInteger(w.yearStart)&&w.yearStart===w.yearEnd);
  const sources=[...new Set(items.map(w=>w.source))];
  const countSources=rows=>({counts:Object.fromEntries(sources.map(id=>[id,rows.filter(w=>w.source===id).length]))});
  const decades=Array.from({length:6},(_,i)=>{
   const from=1890+i*10,to=Math.min(from+9,1947),rows=exact.filter(w=>w.yearStart>=from&&w.yearStart<=to);
   return {from,to,label:`${from}–${to}`,total:rows.length,...countSources(rows)};
  });
  const techniques=chapters.filter(p=>p.id!=='all').map(p=>{
   const rows=exact.filter(w=>w.yearStart>=p.start&&w.yearStart<=p.end),tempera=rows.filter(w=>technique(w)==='tempera').length;
   return {id:p.id,from:p.start,to:p.end,label:`${p.start}–${p.end}`,title:p.label,total:rows.length,tempera,share:rows.length?tempera/rows.length:null};
  });
  const counts=new Map();exact.forEach(w=>counts.set(w.yearStart,(counts.get(w.yearStart)||0)+1));
  const topYears=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,5).sort((a,b)=>a[0]-b[0]).map(([year,total])=>({year,total,...countSources(exact.filter(w=>w.yearStart===year))}));
  return {total:items.length,exact:exact.length,uncertain:items.length-exact.length,decades,techniques,topYears};
 }
 root.RoerichAnalysis={technique,summarize};
})(typeof window==='undefined'?globalThis:window);
