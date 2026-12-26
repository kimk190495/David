import {cpSync,writeFileSync} from 'node:fs'
const url=process.env.SUPABASE_URL?.trim().replace(/\/$/,'')
const key=process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))
 throw Error('SUPABASE_URL 및 SUPABASE_PUBLISHABLE_KEY 설정을 확인하세요. sb_publishable_ 공개 키만 허용합니다.')
cpSync('web','dist',{recursive:true})
writeFileSync('dist/config.js','window.settings='+JSON.stringify({url,key})+';')
