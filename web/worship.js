const sampleDay='2026-12-27'
function bulletin(example){
 return {
 time:example?'오전 11시':'',leader:example?'담당 선생님':'',
 order:example?[
 ['찬양 / 율동','','인도자'],['성경암송','','다 같이'],['사도신경','','다 같이'],['대표기도','','담당 전도사'],['성경봉독','마태복음 5장 13절','인도자'],['설교','하나님 나라 백성의 정체성','설교자'],['헌금','','인도자'],['기도','','설교자'],['광고','','총무 선생님'],['반별 성경 공부','[45과] 세상에서 빛과 소금 같은 나라예요','']]:[],
 helpers:example?[['안내','부장 선생님','부장 선생님'],['대표기도','담당 전도사','담당 선생님'],['헌금','회계 선생님','회계 선생님']]:[],
 memory:example?'고린도후서 6:10':'',
 lines:example?[['sorrowful,','근심하는 자 같으나'],['yet always rejoicing;','항상 기뻐하고'],['poor,','가난한 자 같으나'],['yet making many rich;','많은 사람을 부요하게 하고'],['having nothing,','아무 것도 없는 자 같으나'],['and yet possessing everything.','모든 것을 가진 자로다']]:[],
 words:example?[['Sorrowful','근심하는 (마음이 슬프고 걱정되는)','소로우풀'],['Always','항상 (언제나 변함없이)','올웨이즈'],['Rejoicing','기뻐하는 (크게 즐거워하는)','리조이싱'],['Poor','가난한 (가진 것이 부족한)','푸어'],['Possessing','소유하는, 가진 (내 것으로 가지고 있는)','퍼제싱'],['Everything','모든 것 (세상의 전부, 온전한 것)','에브리띵']]:[]
 }}
const specs={order:['예배순서','순서','내용','담당'],helpers:['예배 섬김이','섬김','이번 주','다음 주'],lines:['아이들과 함께 외울 말씀','영어','한글'],words:['핵심 단어','단어','뜻','발음 가이드']}
function tableFor(key){
 return d[key].length?'<table><thead><tr>'+specs[key].slice(1).map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+d[key].map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':empty
}
function worship(parts=false){
 let order='<section><h2>'+icon('list')+'예배순서</h2>'+((d.time||d.leader)?'<div class=service>'+[d.time,d.leader?'인도 · '+d.leader:''].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+
 (d.order.map(([a,b,c])=>'<div class=step><div><b>'+esc(a)+'</b><span>'+esc(c)+'</span></div>'+(b?'<div class=detail>'+esc(b)+'</div>':'')+'</div>').join('')||empty)+'</section>'
 let help='<section><h2>'+icon('group')+'예배 섬김이</h2>'+tableFor('helpers')+'</section>'
 let memory='<section class=memory><h2>'+icon('book')+'아이들과 함께 외울 말씀</h2><div class=passage>'+esc(d.memory)+'</div>'+(d.lines.map(([en,ko])=>'<div class=phrase><span lang=en>'+esc(en)+'</span>'+esc(ko)+'</div>').join('')||empty)+(d.words.length?'<details '+(tab===5?'open':'')+'><summary>핵심 단어와 발음 가이드</summary>'+tableFor('words')+'</details>':'')+'</section>'
 if(parts)return {order,help,memory}
 return tab===5?'<div class=solo>'+memory+'</div>':'<div class="grid worship">'+order+'<div>'+help+(tab===4?'':memory)+'</div></div>'
}
function addItem(k,row=[]){
 const labels=specs[k].slice(1)
 $('#'+k).insertAdjacentHTML('beforeend','<div class="item cols'+labels.length+'">'+labels.map((x,i)=>'<input aria-label="'+x+'" placeholder="'+x+'" value="'+esc(row[i])+'">').join('')+'<button type=button aria-label="행 삭제" onclick="this.parentNode.remove()">×</button></div>')
}
function worshipForm(){
 let html=''
 for(let k in specs){
 html+='<details class=editor><summary>'+specs[k][0]+'</summary>'
 if(k==='order')html+='<label>예배 시간<input id=time value="'+esc(d.time)+'"></label><label>인도자<input id=leader value="'+esc(d.leader)+'"></label>'
 if(k==='lines')html+='<label>암송 구절<input id=memory value="'+esc(d.memory)+'"></label>'
 html+='<div class="item cols'+(specs[k].length-1)+'">'+specs[k].slice(1).map(x=>'<small>'+x+'</small>').join('')+'</div><div id="'+k+'"></div><button type=button onclick="addItem(\''+k+'\')">＋ 행 추가</button></details>'
 }
 $('#ref').closest('label').insertAdjacentHTML('afterend',html)
 for(let k in specs){
 let rows=d[k]
 if(!rows.length&&!d.savedWorship&&['order','helpers'].includes(k))rows=bulletin(true)[k].map(([a])=>[a,'',''])
 rows.forEach(r=>addItem(k,r))
 }
}
function saveWorship(data){
 data.savedWorship=true
 for(let k of ['time','leader','memory'])data[k]=$('#'+k).value.trim()
 for(let k in specs)data[k]=Array.from($('#'+k).children,r=>Array.from(r.querySelectorAll('input'),x=>x.value.trim())).filter(r=>r.some(Boolean))
}
