import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'

export async function POST(request){
  const invalid=()=>new Response(null,{status:400})
  if(!request.headers.get('content-type')?.startsWith('application/json'))return invalid()
  if(Number(request.headers.get('content-length'))>10000)return invalid()
  const data=await request.json().catch(()=>null)
  const record={created:new Date().toISOString()}
  for(const [key,max] of Object.entries({name:100,email:254,zeit:150,aufgabe:1000})){
    if(typeof data?.[key]!=='string'||data[key].length>max)return invalid()
    record[key]=data[key].trim()
  }
  if(!record.name||!/^\S+@[^\s@]+$/.test(record.email))return invalid()
  const dir=path.join(process.cwd(),'.data','anfragen')
  await mkdir(dir,{recursive:true})
  await writeFile(path.join(dir,crypto.randomUUID()+'.json'),JSON.stringify(record,null,2),{flag:'wx',mode:0o600})
  return Response.json({ok:true},{status:201})
}
