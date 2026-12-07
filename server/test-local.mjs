const BASE = 'http://127.0.0.1:8787'
const ORIGIN = 'http://localhost:4173'
const SAMPLE = 'https://samplelib.com/mp4/sample-5s.mp4'

const results = []
const log = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

async function post(path, body, headers = {}) {
  return fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
    body: JSON.stringify(body),
  })
}

// 1. health
{
  const res = await fetch(`${BASE}/health`)
  const json = await res.json()
  log('GET /health', res.ok && json.ok === true, `${res.status} ${JSON.stringify(json)}`)
}

// 2. CORS preflight
{
  const res = await fetch(`${BASE}/v1/analyze`, {
    method: 'OPTIONS',
    headers: {
      Origin: ORIGIN,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  })
  log(
    'OPTIONS /v1/analyze (preflight)',
    res.status === 204 || res.status === 200,
    `${res.status} allow-origin=${res.headers.get('access-control-allow-origin')}`,
  )
}

// 3. analyze
let media = null
{
  const res = await post('/v1/analyze', { url: SAMPLE })
  const json = await res.json()
  media = json
  const format = json.formats?.[0]
  log(
    'POST /v1/analyze',
    res.ok && Array.isArray(json.formats) && json.formats.length > 0,
    `${res.status} title="${json.title}" formats=${json.formats?.length} container=${format?.container} bytes=${format?.approxBytes} label=${format?.label}`,
  )
}

// 4. analyze HEAD-less / octet-stream? (test-videos direct)
{
  const res = await post('/v1/analyze', {
    url: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
  })
  const json = await res.json()
  log('POST /v1/analyze (segundo host)', res.ok && json.formats?.length > 0, `${res.status} ${json.title}`)
}

// 5. download token
let downloadUrl = null
{
  const res = await post('/v1/download', {
    url: SAMPLE,
    mediaId: media?.id,
    formatId: media?.formats?.[0]?.id,
  })
  const json = await res.json()
  downloadUrl = json.url
  log('POST /v1/download', res.ok && typeof json.url === 'string', `${res.status} ${json.url?.slice(0, 80)}`)
}

// 6. file full
if (downloadUrl) {
  const res = await fetch(downloadUrl)
  const buffer = Buffer.from(await res.arrayBuffer())
  log(
    'GET /v1/file (completo)',
    res.ok &&
      buffer.length > 100000 &&
      buffer.subarray(4, 8).toString('ascii') === 'ftyp' &&
      res.headers.get('content-disposition')?.startsWith('attachment'),
    `${res.status} ${buffer.length} bytes type=${res.headers.get('content-type')} disp=${res.headers.get('content-disposition')}`,
  )

  // 7. range
  const rangeRes = await fetch(downloadUrl, { headers: { Range: 'bytes=0-1023' } })
  const rangeBuffer = Buffer.from(await rangeRes.arrayBuffer())
  log(
    'GET /v1/file (Range 0-1023)',
    rangeRes.status === 206 && rangeBuffer.length === 1024,
    `${rangeRes.status} ${rangeBuffer.length} bytes content-range=${rangeRes.headers.get('content-range')}`,
  )
}

// 8. invalid/malicious inputs
{
  const cases = [
    ['URL privada (metadata)', 'http://169.254.169.254/latest/meta-data/', [400, 403]],
    ['localhost', 'http://localhost:8787/health', [400, 403]],
    ['host no permitido', 'https://example.com/video.mp4', [403]],
    ['esquema no permitido', 'file:///C:/Windows/win.ini', [400]],
    ['no es URL', 'no-es-una-url', [400]],
    ['credenciales en URL', 'https://user:pass@samplelib.com/mp4/sample-5s.mp4', [400]],
  ]

  for (const [name, url, expected] of cases) {
    const res = await post('/v1/analyze', { url })
    const json = await res.json().catch(() => ({}))
    log(
      `rechaza ${name}`,
      expected.includes(res.status),
      `${res.status} ${json.error?.code}`,
    )
  }
}

// 9. tipo no soportado (HTML público en un host permitido)
{
  const res = await post('/v1/analyze', { url: 'https://samplelib.com/' })
  log('rechaza contenido no multimedia', res.status === 415, `${res.status}`)
}

// 10. token manipulado
{
  const res = await fetch(`${BASE}/v1/file?t=abc.def`)
  log('rechaza token inválido', res.status === 400, `${res.status}`)
}

// 11. CORS origen no permitido
{
  const res = await post('/v1/analyze', { url: SAMPLE }, { Origin: 'https://evil.example' })
  log('bloquea origen no permitido', res.status === 403, `${res.status}`)
}

// 12. body demasiado grande
{
  const res = await post('/v1/analyze', { url: 'x'.repeat(20000) })
  log('limita body grande', res.status === 413, `${res.status}`)
}

// 13. JSON malformado
{
  const res = await fetch(`${BASE}/v1/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: '{ "url": ',
  })
  log('rechaza JSON malformado', res.status === 400, `${res.status}`)
}

// 14. token caducado (firma válida, exp en el pasado) — se construye con el secreto del .env
{
  const { createHmac } = await import('node:crypto')
  const { readFileSync } = await import('node:fs')
  const secret = readFileSync('.env', 'utf8').match(/^DOWNLOAD_SECRET=(.+)$/m)?.[1]?.trim()
  if (secret) {
    const payload = { u: SAMPLE, f: 'sample-5s.mp4', e: Math.floor(Date.now() / 1000) - 60 }
    const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
    const sig = createHmac('sha256', secret).update(data).digest('base64url')
    const res = await fetch(`${BASE}/v1/file?t=${encodeURIComponent(`${data}.${sig}`)}`)
    log('rechaza token caducado', res.status === 410, `${res.status}`)
  }
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} pruebas correctas`)
if (failed.length) {
  console.log('Fallos:', failed.map((f) => f.name).join(', '))
  process.exitCode = 1
}
