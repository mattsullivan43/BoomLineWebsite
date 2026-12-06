import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,createHmac} from 'node:crypto'
import {handler} from './lead.mjs'

test('only verified site challenges reach the pinned company, with a signed body',async t=>{
  const secret=randomBytes(32)
  const key='pk_'+'a'.repeat(32)
  Object.assign(process.env,{SITE:'https://boomline.co',COMPANY:'13',API:'https://api-staging.boomline.app',
    WIDGET_KEY:key,SIGNING_SECRET:secret.toString('base64'),TURNSTILE_SECRET:'test',TURNSTILE_SITEKEY:'test'})
  const calls=[]
  let proof={success:true,hostname:'wrong.test',action:'lead'}
  let success=true
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return Response.json(proof)
    calls.push({url,options})
    return Response.json({success})
  })
  const post=(origin='https://boomline.co',token='test')=>handler({requestContext:{http:{method:'POST'}},
    headers:{origin},body:JSON.stringify({proof:token,name:'Zoë',phone:'555',company_id:8})})
  assert.equal((await post()).statusCode,403)
  proof.hostname='boomline.co'
  assert.equal((await post('https://wrong.test')).statusCode,403)
  assert.equal((await post(undefined,'')).statusCode,403)
  proof.success=false
  assert.equal((await post()).statusCode,403)
  assert.equal(calls.length,0)
  proof.success=true
  assert.equal((await post()).statusCode,200)
  const {url,options}=calls[0]
  assert.equal(url,'https://api-staging.boomline.app/api/widget/lead')
  const h=options.headers
  const fields=['widget-v1','13','https://boomline.co',h['X-Widget-Time'],h['X-Widget-Nonce'],key,'Zoë','','555','','','']
  assert.equal(h['X-Widget-Signature'],createHmac('sha256',secret).update(fields.map(s=>Buffer.from(s).toString('base64')).join('.')).digest('base64'))
  assert.equal(JSON.parse(options.body).company_id,undefined)
  success=false
  assert.equal((await post()).statusCode,502)
  process.env.COMPANY='8'
  assert.equal((await post()).statusCode,503)
})
