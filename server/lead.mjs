import { createHmac, randomBytes } from 'node:crypto'

// Lambda HTTP API v2. Mount only at /api/boomline-lead on the approved website.
export async function handler(event) {
  const reply = (statusCode, body = '', type = 'application/json') => ({
    statusCode, body, headers: {'content-type':type,'cache-control':'no-store',
      'content-security-policy':"frame-ancestors 'self'",'x-content-type-options':'nosniff'}
  })
  try {
    const {SITE, COMPANY, API, WIDGET_KEY, SIGNING_SECRET, TURNSTILE_SECRET, TURNSTILE_SITEKEY} = process.env
    const secret = Buffer.from(SIGNING_SECRET || '', 'base64')
    if (!SITE?.startsWith('https://') || new URL(SITE).origin !== SITE ||
        !/^[1-9][0-9]*$/.test(COMPANY) || !/^pk_[a-f0-9]{32}$/.test(WIDGET_KEY) ||
        !['https://api-staging.boomline.app','https://api.boomline.app'].includes(API) ||
        (SITE === 'https://boomline.co' && (COMPANY !== '13' || API !== 'https://api-staging.boomline.app')) ||
        secret.length !== 32 || !TURNSTILE_SECRET || !TURNSTILE_SITEKEY ||
        !/^[a-zA-Z0-9_-]+$/.test(TURNSTILE_SITEKEY)) return reply(503)
    const request = (url,opts={}) => fetch(url,{...opts,redirect:'error',signal:AbortSignal.timeout(8000)})
    const method = event.requestContext.http.method
    if (method === 'GET') {
      if (event.queryStringParameters?.key !== WIDGET_KEY) return reply(404)
      const r = await request(API+'/api/widget/form?key='+WIDGET_KEY)
      if (!r.ok || r.headers.get('content-security-policy') !== 'frame-ancestors '+SITE) return reply(503)
      return reply(200,(await r.text()).replace('__TURNSTILE_SITEKEY__',TURNSTILE_SITEKEY),'text/html; charset=utf-8')
    }
    if (method !== 'POST' || event.headers.origin !== SITE) return reply(403)
    if (!event.body || event.body.length > 32000 || event.isBase64Encoded) return reply(400)
    let b
    try { b=JSON.parse(event.body) } catch { return reply(400) }
    if (!b || typeof b.proof !== 'string' || !b.proof || b.proof.length>2048 ||
        b.website || (b.key && b.key!==WIDGET_KEY)) return reply(403)
    const data={key:WIDGET_KEY,name:b.name,company:b.company??'',phone:b.phone??'',email:b.email??'',message:b.message??'',website:''}
    if (Object.values(data).some(s=>typeof s!=='string') || !data.name.trim() ||
        !(data.phone.trim() || data.email.trim())) return reply(400)
    const check=await request('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret:TURNSTILE_SECRET,response:b.proof})})
    if (!check.ok) return reply(503)
    const proof=await check.json()
    if (proof.success!==true || proof.hostname!==new URL(SITE).hostname || proof.action!=='lead') return reply(403)
    const ts=String(Math.floor(Date.now()/1000)), nonce=randomBytes(16).toString('hex')
    const wire=['widget-v1',COMPANY,SITE,ts,nonce,...Object.values(data)].map(s=>Buffer.from(s).toString('base64')).join('.')
    const signature=createHmac('sha256',secret).update(wire).digest('base64')
    const r=await request(API+'/api/widget/lead',{method:'POST',headers:{'Content-Type':'application/json',
      'X-Widget-Time':ts,'X-Widget-Nonce':nonce,'X-Widget-Signature':signature},body:JSON.stringify(data)})
    if (!r.ok || (await r.json()).success!==true) return reply(r.status===429?429:502)
    return reply(200,'{"success":true}')
  } catch { return reply(503) }
}
