// Supabase REST. The browser never holds a service key.
let role='',revision=null,seq=0,photoPaths=new Map(),refreshing
let session=JSON.parse(sessionStorage.getItem('kids-login')||'null')
function remember(s){
 session=s
 if(s)sessionStorage.setItem('kids-login',JSON.stringify(s))
 else sessionStorage.removeItem('kids-login')
}
async function request(path,body,format='json',login=false,method){
 const cfg=window.settings
 if(!cfg)throw Error('설정이 없습니다. 설치 안내에 따라 빌드하세요.')
 if(!login && session && session.expires_at*1000<Date.now()+60000){
  refreshing??=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token},'json',true)
   .then(remember).finally(()=>refreshing=null)
  await refreshing
 }
 const headers={apikey:cfg.key}
 if(!login&&session)headers.Authorization='Bearer '+session.access_token
 const upload=body instanceof Blob
 if(body)headers['Content-Type']=upload?'image/jpeg':'application/json'
 const response=await fetch(cfg.url+path,{method:method||(body?'POST':'GET'),headers,
 body:upload?body:JSON.stringify(body),cache:'no-store'})
 if(!response.ok){
  const msg=await response.text()
  if(msg.includes('stale_week')||msg.includes('23505'))throw Error('이미 변경된 주보입니다. 새로고침 후 다시 편집하세요.')
  if(login||response.status===401){remember(null);throw Error('계정을 확인하고 다시 로그인하세요.')}
  throw Error('서버 요청 실패 ('+response.status+'). 연결 설정과 권한을 확인하세요.')
 }
 if(format==='blob')return response.blob()
 const raw=await response.text()
 return raw?JSON.parse(raw):null
}
const rest=(name,k)=>request('/rest/v1/kids_'+name+'?select=*'+(k?'&sunday=eq.'+k:''))
const storage='/storage/v1/object/'
async function account(){
 if(session){
  if(confirm('로그아웃할까요?')){try{await request('/auth/v1/logout?scope=local',{},'json')}catch{}remember(null);location.reload()}
  return
 }
 popup('관리자 로그인','<form><label>이메일<input type=email required autocomplete=username></label><label>비밀번호<input type=password required autocomplete=current-password></label><p>주보 편집용 관리자 계정으로 로그인하세요.</p><button class=save>로그인</button></form>')
 $('form').onsubmit=async e=>{
  e.preventDefault()
  const [email,password,btn]=e.target.elements
  btn.disabled=true
  try{
   remember(await request('/auth/v1/token?grant_type=password',{email:email.value.trim(),password:password.value},'json',true))
   dlg.close();await read()
  }catch(err){alert(err.message)}finally{btn.disabled=false}
 }
}
async function read(){
 const id=++seq,k=key()
 $('.edit').hidden=true
 $('nav').innerHTML='';$('#page').textContent='주보를 불러오는 중입니다…'
 $('footer').innerHTML=''
 for(const url of photoPaths.keys())URL.revokeObjectURL(url)
 photoPaths=new Map()
 try{
  const [weeks,roles]=await Promise.all([rest('weeks',k),session?rest('roles'):[]])
  const rank=roles[0]?.role==='admin'?'admin':''
  if(session&&!rank){remember(null);alert('관리자 권한이 없는 계정입니다. 공개 주보는 바로 볼 수 있습니다.')}
  const info=weeks[0]?.info||{}
  const family=rank?(await rest('family',k))[0]:{roster:info.publicGroups||[],pictures:info.publicPhotos||[]}
  const fresh=new Map()
  for(const name of family?.pictures||[]){
   if(!/^\d{4}-\d\d-\d\d\/[a-f0-9-]+\.jpg$/.test(name))throw Error('사진 경로 오류')
   let blob
   try{blob=await request(storage+'authenticated/kids-gallery/'+name,undefined,'blob')}
   catch(err){if(rank)throw err;fresh.failed=true;continue}
   if(id!==seq)return
   fresh.set(URL.createObjectURL(blob),name)
  }
  if(id!==seq)return
  photoPaths=fresh;role=rank;revision=weeks[0]?.revision||null
  d={...bulletin(false),title:'',verse:'',ref:'',news:[],...weeks[0]?.info,groups:family?.roster||[],photos:[...photoPaths.keys()]}
  c=0;render();if(fresh.failed)$('footer').insertAdjacentHTML('beforeend','<p>일부 사진을 불러오지 못했습니다.</p>')
  $('.edit').hidden=role!=='admin'
  $('#accountButton').textContent=session?'로그아웃':'관리자 로그인'
 }catch(err){
  if(id!==seq)return
  $('#accountButton').textContent=session?'로그아웃':'관리자 로그인'
  $('#page').innerHTML='<section>'+esc(err.message)+'<button onclick="read()">다시 시도</button></section>'
 }
}
async function save(data){
 const btn=$('.save');btn.disabled=true;btn.textContent='저장 중…'
 const {groups,photos,shareGroups,sharePhotos,...content}=data
 const files=[],week_date=key()
 try{
  if(photos.length>20)throw Error('주당 사진은 최대 20장입니다.')
  for(const p of photos){
   if(photoPaths.has(p)){files.push(photoPaths.get(p));continue}
   const blob=await (await fetch(p)).blob()
   if(blob.size>2097152)throw Error('압축 후 2MB를 초과한 사진이 있습니다.')
   const name=week_date+'/'+crypto.randomUUID()+'.jpg'
   await request(storage+'kids-gallery/'+name,blob)
   files.push(name)
  }
  if(shareGroups)content.publicGroups=groups
  if(sharePhotos)content.publicPhotos=files
  await request('/rest/v1/rpc/kids_save',{week_date,content,names_list:groups,files,previous:revision})
  const removed=[...photoPaths.values()].filter(x=>!files.includes(x))
  if(removed.length)try{await request(storage+'kids-gallery',{prefixes:removed},'json',false,'DELETE')}catch{alert('주보는 저장됐지만 기존 사진 파일은 저장소에서 삭제해야 합니다.')}
  dlg.close();tab=0;await read()
 }catch(err){alert(err.message)}
 finally{btn.disabled=false;btn.textContent='주보 저장 및 게시'}
}
