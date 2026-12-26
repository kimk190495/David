import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const nodes={}, calls=[]
let rank=''
const ctx=vm.createContext({assert,console,URL,Blob,fetch:async(url,params)=>{
 calls.push(url)
 const result=url.includes('kids_weeks')?[{revision:'id',info:{title:'Test'}}]:url.includes('kids_roles')?[{role:rank}]:url.includes('kids_family')?[{roster:[['반','교사','아동']],pictures:[]}]:[]
 return new Response(JSON.stringify(result))
},window:{settings:{url:'https://example.supabase.co',key:'public'}},sessionStorage:{getItem(){},setItem(){},removeItem(){}},document:{
 querySelector:s=>nodes[s]??={addEventListener(){},insertAdjacentHTML(){},closest(){return this},showModal(){},children:[]},
 querySelectorAll:()=>[]
},scrollTo(){},alert(msg){throw Error(msg)}})
const run=code=>vm.runInContext(code,ctx)
for(const name of ['worship','cloud','app'])run(readFileSync('web/'+name+'.js','utf8'))
await run('read()')
assert(!calls.some(s=>s.includes('family')))
assert(nodes['#page'].innerHTML.includes('Test'))
assert(nodes['.edit'].hidden)
for(rank of ['member','admin']){
 await run("tab=0;remember({access_token:'test',expires_at:9999999999});read()")
 assert(nodes['#page'].innerHTML.includes('아동'))
 assert.equal(nodes['.edit'].hidden,rank!=='admin')
 run('for(let i=0;i<6;i++)go(i)')
}
run("edit();assert(dlg.innerHTML.includes('지난주 복사'));assert(bulletin(true).order.length===10)")
console.log('Guest, member, admin and editor UI checks passed (mock API).')
