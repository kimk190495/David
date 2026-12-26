const $=s=>document.querySelector(s),dlg=$('dialog'),esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',pen:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',notice:'M3 9h5L20 4v16L8 15H3zM8 9v6l2 6H6l-2-6',group:'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7M17 14q5 1 5 7',photo:'M2 4h20v16H2zM2 17l6-6 5 5 4-4 5 5M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0'}
const icon=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
$('.edit').insertAdjacentHTML('afterbegin',icon('pen'));document.querySelectorAll('.date button').forEach((b,i)=>b.innerHTML=icon(i?'next':'prev'))
let day=new Date(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})+'T00:00:00Z');day.setUTCDate(day.getUTCDate()+(7-day.getUTCDay())%7)
const key=()=>day.toISOString().slice(0,10),current=key(),names=['주보','공지사항','유치부 반 편성','사진첩','예배순서','외울 말씀']
let tab=0,c=0,d,photos




function move(n){day.setUTCDate(day.getUTCDate()+n);read()}
function go(i){tab=i;render();scrollTo(0,0)}
function section(i,body){return '<section><div class=flex><h2>'+icon(['','notice','group','photo'][i])+names[i]+'</h2>'+(tab?'':'<button class=more onclick="go('+i+')">전체보기 '+icon('next')+'</button>')+'</div>'+body+'</section>'}
const empty='<div class=empty>아직 등록된 내용이 없어요.</div>'
function groupName(value){
 return String(value??'').trim().slice(0,24)||'유치부 반 편성'
}
function render(){
 names[2]=esc(groupName(d.groupTitle))
 labelsById.group=names[2]
$('nav').innerHTML=[0,4,5,1,2,3].map(i=>'<button class="'+(tab===i?'on':'')+'" onclick="go('+i+')">'+names[i]+'</button>').join('')
$('h1').textContent=day.getUTCFullYear()+'년 '+(day.getUTCMonth()+1)+'월 '+day.getUTCDate()+'일 주일'
let hero='<div class=hero><div class=label>'+icon('book')+' 이번 주 말씀</div><strong>'+esc(d.title||'주보 준비 중이에요')+'</strong><div class=verse>'+esc(d.verse)+'</div><div class=ref>'+esc(d.ref)+'</div></div>'
let news=section(1,d.news.slice(0,tab?undefined:3).map(([tag,title],i)=>'<button class=row onclick="notice('+i+')"><b class="tag t'+i%3+'">'+esc(tag)+'</b><span>'+esc(title)+'</span>'+icon('next')+'</button>').join('')||empty)
let group=section(2,d.groups.length?'<div class=tabs>'+d.groups.map(([n],i)=>'<button class="'+(i===c?'on':'')+'" onclick="c='+i+';render()">'+esc(n)+'</button>').join('')+'</div>'+d.groups.map(([n,t,k],i)=>i===c?'<div class=teacher><span class=avatar>👩🏻‍🏫</span>'+esc(t)+' 선생님</div><div class=kids><small>친구들</small>'+esc(k.split(',').map(x=>x.trim()).join(' · '))+'</div>':'').join(''):empty)
let gallery=section(3,d.photos.length?'<div class=photos>'+d.photos.slice(0,tab?undefined:3).map((p,i)=>'<button onclick="showPhoto('+i+')"><img alt="활동 사진 '+(i+1)+'" src="'+p+'"></button>').join('')+'</div>':empty)
if(role==='admin'){
 group=group.replace('</h2>','</h2><small>'+(Array.isArray(d.publicGroups)?'공개':'비공개')+'</small>')
 gallery=gallery.replace('</h2>','</h2><small>'+(Array.isArray(d.publicPhotos)?'공개':'비공개')+'</small>')
}
$('#page').innerHTML=tab===0 ? homeView({hero,news,group,gallery,...worship(true)},d.layout) :
 tab>=4?worship():[null,news,group,gallery][tab]
$('footer').innerHTML=(key()!==current?'<button style="margin:auto" onclick="day=new Date(current);read()">이번 주로 돌아가기</button>':'')+'서울보은유치부'
}
function popup(title,body){dlg.innerHTML='<div class=flex><h2>'+esc(title)+'</h2><button aria-label="닫기" onclick="dlg.close()">✕</button></div>'+body;dlg.showModal();dlg.scrollTop=0}
function notice(i){popup(d.news[i][1],'<p>'+esc(d.news[i][2]||d.news[i][0])+'</p>')}
function showPhoto(i){popup('사진첩 '+(i+1)+' / '+d.photos.length,'<img alt="활동 사진" src="'+d.photos[i]+'">')}
function block(id,a=['','','']){
let labels=id==='news'?['분류','공지 제목','상세 내용']:['반 이름','담임 이름 (호칭 제외)','아이들 이름 (쉼표로 구분)']
$('#'+id).insertAdjacentHTML('beforeend','<fieldset>'+labels.map((s,i)=>'<label>'+s+(i===2?'<textarea>'+esc(a[i])+'</textarea>':'<input required value="'+esc(a[i])+'">')+'</label>').join('')+'<button type=button onclick="this.parentNode.remove()">삭제</button></fieldset>')}
function edit(){
if(role!=='admin')return
photos=d.photos.slice()
popup($('h1').textContent+' 편집','<small>주보는 로그인 없이 열립니다. 반 편성과 사진은 아래에서 공개 범위를 선택하세요.</small><form><label>반 편성 메뉴 제목<input maxlength=24 id=groupTitle value="'+esc(groupName(d.groupTitle))+'"></label><div class=visibility><strong>이번 주 공개 설정</strong><label><input type=checkbox id=shareGroups>반 편성 공개 (교사·아이들 이름 포함)</label><label><input type=checkbox id=sharePhotos>사진첩 공개 (이번 주 사진 전체)</label><small>체크한 자료는 인터넷에서 누구나 볼 수 있습니다. 공개 동의를 받은 자료만 게시하세요. 체크를 해제하고 저장하면 관리자만 볼 수 있습니다.</small></div><details class="editor arrange"><summary>주보 배치 변경</summary><small>끌어서 놓거나 위아래 버튼으로 옮기세요. 저장하면 이번 주 주보에 반영됩니다.</small><div id="placement"></div><button type=button onclick="resetOrder()">기본 순서로 되돌리기</button></details><button type=button onclick="fillWeek(false)">지난주 복사 (사진 제외)</button><button type=button onclick="fillWeek(true)">45과 예시 불러오기</button><label>말씀 제목<input id=title value="'+esc(d.title)+'"></label><label>말씀 본문<textarea id=verse>'+esc(d.verse)+'</textarea></label><label>성경 구절<input id=ref value="'+esc(d.ref)+'"></label><h3>공지사항</h3><div id=news></div><button type=button onclick="block(\'news\')">＋ 공지 추가</button><h3>반 편성 관리</h3><div id=groups></div><button type=button onclick="block(\'groups\')">＋ 반 추가</button><h3>사진첩</h3><div id=pics class=photos></div><label>사진 추가<input id=upload type=file accept="image/*" multiple></label><button class=save style="width:100%;margin-top:20px">주보 저장 및 게시</button></form>')
$('#shareGroups').checked=Array.isArray(d.publicGroups)
$('#sharePhotos').checked=Array.isArray(d.publicPhotos)
$('#groupTitle').oninput=()=>{labelsById.group=esc(groupName($('#groupTitle').value));drawOrder()}
labelsById.group=esc(groupName(d.groupTitle))
draftOrder=normalizeOrder(d.layout);drawOrder();worshipForm();for(let id of ['news','groups'])d[id].forEach(a=>block(id,a))
thumbs()
$('#upload').onchange=async e=>{
let btn=$('.save'),list=photos;btn.disabled=true
try{for(let f of e.target.files){let b=await createImageBitmap(f),s=Math.min(1,1500/Math.max(b.width,b.height)),canvas=document.createElement('canvas');canvas.width=b.width*s;canvas.height=b.height*s;canvas.getContext('2d').drawImage(b,0,0,canvas.width,canvas.height);b.close();list.push(canvas.toDataURL('image/jpeg',.85))}}catch{alert('읽을 수 없는 사진입니다. JPG나 PNG로 다시 선택해 주세요.')}finally{if(list===photos&&dlg.open&&$('#pics'))thumbs();btn.disabled=false;e.target.value=''}}
$('form').onsubmit=e=>{e.preventDefault();if($('.save').disabled)return
let data={photos,layout:draftOrder.slice(),groupTitle:groupName($('#groupTitle').value),shareGroups:$('#shareGroups').checked,sharePhotos:$('#sharePhotos').checked}
for(let id of ['title','verse','ref'])data[id]=$('#'+id).value
for(let id of ['news','groups'])data[id]=Array.from(document.querySelectorAll('#'+id+' fieldset'),f=>Array.from(f.querySelectorAll('input,textarea'),x=>x.value.trim()))
saveWorship(data)
const exposed=[]
if(data.shareGroups&&data.groups.length)exposed.push('반 편성 '+data.groups.length+'개 반의 전체 명단')
if(data.sharePhotos&&photos.length)exposed.push('사진 '+photos.length+'장')
if(exposed.length&&!confirm(exposed.join(' 및 ')+'을 누구나 로그인 없이 볼 수 있게 게시할까요?'))return
save(data)}}
function thumbs(){$('#pics').innerHTML=photos.map((p,i)=>'<div><img src="'+p+'" alt="사진"><button type=button onclick="photos.splice('+i+',1);thumbs()">삭제</button></div>').join('')}
dlg.addEventListener('cancel',e=>{if(dlg.querySelector('.save:disabled'))e.preventDefault()})
dlg.addEventListener('click',e=>{if(dlg.querySelector('.save:disabled')){e.preventDefault();e.stopPropagation()}},true)

async function fillWeek(example){
 if(role!=='admin'||!confirm('현재 편집 중인 내용을 바꿉니다. 저장 전까지는 게시되지 않습니다. 계속할까요?'))return
 const old=d, here=key(),target=$('form')
 try{
  if(example){
   d={...bulletin(true),layout:draftOrder,title:'하나님 나라 백성의 정체성',ref:'마태복음 5장 13절',verse:'너희는 세상의 소금이니',news:[],groups:old.groups,photos:old.photos}
  }else{
   const last=new Date(day.getTime()-604800000).toISOString().slice(0,10)
   const [weeks,families]=await Promise.all([rest('weeks',last),rest('family',last)])
   if(!weeks.length)return alert('지난주에 게시한 주보가 없습니다.')
   if(key()!==here||!dlg.open||target!==$('form')||$('.save').disabled)return
   d={...weeks[0].info,groups:families[0]?.roster||[],photos:old.photos}
  }
  if(example)d.groupTitle=old.groupTitle
  d.publicGroups=old.publicGroups
  d.publicPhotos=old.publicPhotos
  dlg.close();edit()
 }catch(err){alert(err.message)}finally{d=old}
}

// Public layout is independent of the publication settings.
const labelsById={hero:'이번 주 말씀',order:'예배순서',help:'예배 섬김이',memory:'외울 말씀',news:'공지사항',group:'유치부 반 편성',gallery:'사진첩'}
const defaults=Object.keys(labelsById)
let draftOrder=[], dragFrom=null
function normalizeOrder(value){
 const known=Array.isArray(value)?value.filter(id=>defaults.includes(id)):[]
 return [...new Set([...known,...defaults])]
}
function homeView(parts,layout){
 const ids=normalizeOrder(layout)
 if(ids.every((x,i)=>x===defaults[i])){
  return parts.hero+worship()+'<div class=grid>'+parts.news+parts.group+'</div>'+parts.gallery
 }
 // The banner and gallery always span the page. Pair adjacent text cards.
 const wide=id=>id==='hero'||id==='gallery'
 let html=''
 for(let i=0;i<ids.length;i++){
  let id=ids[i]
  if(!wide(id)&&ids[i+1]&&!wide(ids[i+1])){
   html+='<div class="grid worship">'+parts[id]+parts[ids[++i]]+'</div>'
  }else html+=parts[id]
 }
 return '<div class="arranged">'+html+'</div>'
}
function shiftCard(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=draftOrder.length||to<0||to>=draftOrder.length||from===to)return
 draftOrder.splice(to,0,draftOrder.splice(from,1)[0])
 drawOrder()
 document.querySelector('#placement [data-at="'+to+'"]')?.focus?.({preventScroll:true})
}
function resetOrder(){draftOrder=defaults.slice();drawOrder()}
function drawOrder(){
 const list=$('#placement')
 list.innerHTML=draftOrder.map((id,i)=>{
  const name=labelsById[id]
  return '<div class="place" tabindex="-1" draggable="true" data-at="'+i+'"><span aria-hidden="true">⠿</span><b>'+name+'</b>'+
   [-1,1].map(step=>'<button type="button" aria-label="'+name+(step<0?' 위로':' 아래로')+'" '+(!draftOrder[i+step]?'disabled':'')+' onclick="shiftCard('+i+','+(i+step)+')">'+icon(step<0?'prev':'next')+'</button>').join('')+'</div>'
 }).join('')
 list.ondragstart=e=>{
  const item=e.target.closest('[data-at]')
  if(!item)return
  dragFrom=Number(item.dataset.at)
  e.dataTransfer.setData('text/plain',String(dragFrom))
  e.dataTransfer.effectAllowed='move'
 }
 const clear=()=>list.querySelectorAll('.before,.after').forEach(el=>el.classList.remove('before','after'))
 list.ondragover=e=>{
  if(dragFrom===null)return
  e.preventDefault()
  clear()
  const item=e.target.closest('[data-at]')
  if(item&&dragFrom!==Number(item.dataset.at))item.classList.add(dragFrom<Number(item.dataset.at)?'after':'before')
 }
 list.ondrop=e=>{
  e.preventDefault()
  const item=e.target.closest('[data-at]')
  if(item)shiftCard(dragFrom,Number(item.dataset.at))
  dragFrom=null;clear()
 }
 list.ondragend=()=>{dragFrom=null;clear()}
}
read()
