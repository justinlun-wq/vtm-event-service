// 示範方案與真實活動相簿分開；切換規模只更新規劃示例。
(() => {
 const all=s=>[...document.querySelectorAll(s)];
 const node=all('[data-demo-config]')[0];if(!node)return;
 const demo=JSON.parse(node.dataset.demoConfig),buttons=all('[data-demo-size]');
 let current=demo.layouts.find(l=>l.size===window.location.hash.slice(1))||demo.layouts[1];
 function render(){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demoSize===current.size)));
  const values={area:current.area+' m²',stations:current.stations+' 人',staff:current.staff+' 人',duration:current.minutes+' 分鐘'};
  all('[data-demo-fact]').forEach(el=>el.textContent=values[el.dataset.demoFact]);
  const image=document.getElementById('demo-floorplan');image.src=current.floorplan;image.alt=demo.title+' · '+current.label+'配置示例';
  all('[data-demo-dimensions]').forEach(el=>el.textContent=`${current.width} × ${current.depth} m`);all('[data-demo-people]').forEach(el=>el.textContent=current.people);all('[data-demo-stations]').forEach(el=>el.textContent=current.stations+' 個');all('[data-demo-staff]').forEach(el=>el.textContent=current.staff+' 名');
  // 各階段以五分鐘單位分配，最後一段補足總時數。
  const parts=[.1,.65,.15],times=parts.map(p=>Math.round(current.minutes*p/5)*5);times.push(current.minutes-times.reduce((a,b)=>a+b,0));let elapsed=0;
  all('[data-demo-step-time]').forEach((el,i)=>{el.textContent=elapsed+'–'+(elapsed+times[i])+' 分鐘';elapsed+=times[i];});
  const list=document.getElementById('demo-provide').querySelectorAll('li');demo.provide.forEach((text,i)=>{list[i].textContent=text.replace(/\{(stations|staff)\}/g,(_,key)=>current[key]);});
  all('[data-enquiry]').forEach(a=>a.dataset.enquiry=demo.title+' · '+current.label+' · '+current.area+' m² 規劃示例');
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{current=demo.layouts.find(l=>l.size===b.dataset.demoSize);render();}));render();
})();
