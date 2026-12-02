// 案例與相簿各自篩選；所有真實內容由 Python 預先輸出，沒有 JS 亦可閱讀。
(() => {
 const all=(s)=>[...document.querySelectorAll(s)];
 const cards=all('.event-card[data-category]');
 const categoryButtons=all('[data-event-filter]');
 let category='all',format='all';
 function filterCases(){
  let count=0;
  cards.forEach(card=>{const show=(category==='all'||card.dataset.category===category)&&(format==='all'||card.dataset.format===format);card.hidden=!show;if(show)count++;});
  categoryButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.eventFilter===category)));
  all('[data-format-filter]').forEach(a=>{a.classList.toggle('is-selected',a.dataset.formatFilter===format);a.setAttribute('aria-pressed',String(a.dataset.formatFilter===format));});
  const status=document.getElementById('case-filter-status');
  if(status)status.textContent=(format==='all'?'':({classroom:'小型',zone:'中型',expo:'大型'}[format]+' · '))+`顯示 ${count} 個活動案例`;
  const empty=document.getElementById('case-empty');if(empty)empty.hidden=count>0;
 }
 categoryButtons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.eventFilter;filterCases();}));
 all('[data-format-filter]').forEach(a=>a.addEventListener('click',()=>{format=a.dataset.formatFilter;filterCases();}));
 if(categoryButtons.length)filterCases();
 // 一個活動一個相簿；搜尋及分類只篩選相簿封面。
 const photos=all('.gallery-photo'),galleryButtons=all('[data-gallery-filter]');
 const search=document.getElementById('gallery-search'),more=document.getElementById('show-albums');
 let galleryCategory='all',expanded=false,matchingPhotos=[];
 function filterGallery(){
  const query=(search?.value||'').trim().toLocaleLowerCase();
  matchingPhotos=photos.filter(a=>(galleryCategory==='all'||a.dataset.galleryCategory===galleryCategory)&&(!query||a.dataset.search.toLocaleLowerCase().includes(query)));
  const shown=expanded?matchingPhotos:matchingPhotos.slice(0,6);
  photos.forEach(a=>a.hidden=!shown.includes(a));
  galleryButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.galleryFilter===galleryCategory)));
  document.getElementById('gallery-empty').hidden=matchingPhotos.length>0;
  document.getElementById('gallery-status').textContent=`顯示 ${shown.length} / ${matchingPhotos.length} 個相簿`;
  more.hidden=matchingPhotos.length<=6;more.textContent=expanded?'收起相簿':`查看全部 ${matchingPhotos.length} 個相簿`;
 }
 if(photos.length){galleryButtons.forEach(b=>b.addEventListener('click',()=>{galleryCategory=b.dataset.galleryFilter;expanded=false;filterGallery();}));search.addEventListener('input',()=>{expanded=false;filterGallery();});more.addEventListener('click',()=>{expanded=!expanded;filterGallery();});filterGallery();}
 // 原生 dialog 支援 Escape、鍵盤箭咀及手機滑動，關閉後返回原相片。
 const photoDialog=document.getElementById('gallery-dialog');
 let photoIndex=0,photoOrigin=null,swipeStart=null,activeAlbum=null;
 function showPhoto(){
  if(!activeAlbum)return;
  const image=document.getElementById('gallery-photo');image.src=activeAlbum.images[photoIndex];image.alt=activeAlbum.name+' · 相片 '+(photoIndex+1);
  document.getElementById('gallery-caption').textContent=activeAlbum.name+' · '+activeAlbum.date;
  document.getElementById('gallery-position').textContent=`${photoIndex+1} / ${activeAlbum.images.length}`;
  for(const id of ['gallery-prev','gallery-next'])document.getElementById(id).disabled=activeAlbum.images.length<2;
 }
 function movePhoto(step){if(activeAlbum?.images.length){photoIndex=(photoIndex+step+activeAlbum.images.length)%activeAlbum.images.length;showPhoto();}}
 if(photoDialog){
  photos.forEach(button=>button.addEventListener('click',()=>{activeAlbum=jobReferences.find(r=>r.id===button.dataset.albumId);if(!activeAlbum?.images.length)return;photoOrigin=button;photoIndex=0;showPhoto();photoDialog.showModal();}));
  document.getElementById('gallery-close').addEventListener('click',()=>photoDialog.close());
  document.getElementById('gallery-prev').addEventListener('click',()=>movePhoto(-1));document.getElementById('gallery-next').addEventListener('click',()=>movePhoto(1));
  photoDialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();movePhoto(event.key==='ArrowLeft'?-1:1);}});
  photoDialog.addEventListener('click',event=>{if(event.target===photoDialog)photoDialog.close();});photoDialog.addEventListener('close',()=>photoOrigin?.focus());
  photoDialog.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')swipeStart={x:event.clientX,y:event.clientY};});
  photoDialog.addEventListener('pointerup',event=>{if(!swipeStart)return;const dx=event.clientX-swipeStart.x,dy=event.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2)movePhoto(dx<0?1:-1);});
 }
 // 人次只以案例的安排速度估算，無效輸入不保留舊數字冒充新結果。
 const number=document.getElementById('capacity-number');
 function estimate(){
  const n=Number(number.value),valid=number.value.trim()!==''&&Number.isInteger(n)&&n>=1&&n<=10000;
  const output=document.getElementById('capacity-result'),error=document.getElementById('capacity-error');
  number.setAttribute('aria-invalid',String(!valid));
  all('[data-capacity]').forEach(b=>b.setAttribute('aria-pressed',String(valid&&Number(b.dataset.capacity)===n)));
  if(!valid){output.textContent='請輸入有效人次';error.textContent='請輸入 1 至 10,000 之間的整數。';document.getElementById('capacity-note').textContent='';return;}
  error.textContent='';const minutes=Math.ceil(n/20*60),hours=Math.floor(minutes/60),rest=minutes%60;
  output.textContent='約 '+(hours?`${hours} 小時`:'')+(rest?`${hours?' ':''}${rest} 分鐘`:'');
  document.getElementById('capacity-note').textContent=hours>6?'如超過當日可用時數，可商討分天進行或增設體驗站。':'實際安排按內容與現場條件確認。';
 }
 if(number){number.addEventListener('input',estimate);all('[data-capacity]').forEach(b=>b.addEventListener('click',()=>{number.value=b.dataset.capacity;estimate();}));estimate();}
 // 平面圖使用原生 dialog 放大；關閉後返回原按鈕，手機可在圖內捲動。
 const plan=document.getElementById('plan-dialog'),openPlan=document.getElementById('open-plan');
 if(openPlan){openPlan.addEventListener('click',()=>plan.showModal());document.getElementById('plan-close').addEventListener('click',()=>plan.close());plan.addEventListener('click',e=>{if(e.target===plan)plan.close();});plan.addEventListener('close',()=>openPlan.focus());}
 const form=document.getElementById('enquiry-form');
 if(form){
  // 查詢表格：直接提交去官網 Elementor 表格（跨網站，瀏覽器讀唔到回覆，所以必填欄喺呢度先驗證）
  const status=document.getElementById('enquiry-status'),button=form.querySelector('button[type=submit]');
  const lead=form.querySelector('.lead-name');
  form.querySelectorAll('input[name="form_fields[worked_before]"]').forEach(r=>r.addEventListener('change',()=>{lead.hidden=!(r.checked&&r.value==='是');if(lead.hidden)lead.value='';}));
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   form.querySelectorAll('input').forEach(i=>i.setCustomValidity(''));
   const name=form.elements['form_fields[name]'];
   if(name.value.trim()==='')name.setCustomValidity('請輸入姓名。');
   if(!form.reportValidity())return;
   const data=new FormData(form);data.append('action','elementor_pro_forms_send_form');
   // 官網電話欄只收數字同 + - ( ) # * . 等符號，唔收空格：提交前刪走空格
   data.set('form_fields[field_7282b40]',String(data.get('form_fields[field_7282b40]')).replace(/\s+/g,''));
   button.disabled=true;status.className='form-status';status.textContent='提交中…';
   try{
    await fetch('https://vtmdigital.com/wp-admin/admin-ajax.php',{method:'POST',mode:'no-cors',body:data});
    form.reset();lead.hidden=true;status.classList.add('ok');status.textContent='已收到你的查詢，我們會盡快聯絡你。';
   }catch(err){
    status.classList.add('bad');status.textContent='暫時未能提交，請直接電郵 info@vtmdigital.com 或致電 +852 3590 3127。';
   }finally{button.disabled=false;}
  });
 }
})();
