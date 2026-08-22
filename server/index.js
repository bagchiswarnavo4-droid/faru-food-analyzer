import http from 'node:http'

const port = Number(globalThis.process?.env.PORT || 8787)
const geminiKey = globalThis.process?.env.GEMINI_API_KEY
const allowedOrigin = globalThis.process?.env.FRONTEND_ORIGIN || '*'

const send = (response, status, payload) => {
  response.writeHead(status, { 'Access-Control-Allow-Origin': allowedOrigin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' })
  response.end(JSON.stringify(payload))
}

const parseBody = (request) => new Promise((resolve, reject) => {
  let body = ''
  request.on('data', (chunk) => { body += chunk })
  request.on('end', () => {
    try { resolve(JSON.parse(body)) } catch { reject(new Error('Request body must be valid JSON')) }
  })
  request.on('error', reject)
})

const analyzeMeal = async (request, response) => {
  if (!geminiKey) return send(response, 500, { error: 'GEMINI_API_KEY is not configured on the server.' })
  try {
    const { imageDataUrl, persona } = await parseBody(request)
    if (!imageDataUrl || !imageDataUrl.startsWith('data:image/')) return send(response, 400, { error: 'A meal image is required.' })
    const [, metadata, base64Image] = imageDataUrl.match(/^data:(image\/[^;]+);base64,(.+)$/) || []
    if (!base64Image) return send(response, 400, { error: 'The meal image format is invalid.' })

    const prompt = `Analyze this meal for the ${persona || 'general wellness'} goal persona. Return only JSON with these keys: foodName (string), calories (number), protein (number in grams), healthScore (number from 0 to 100), redFlags (array of short strings), and summary (string). Tailor the health score and red flags to that persona. Be clear that this is an estimate, not medical advice.`
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: metadata, data: base64Image } }] }], generationConfig: { response_mime_type: 'application/json' } }),
    })
    if (!geminiResponse.ok) return send(response, 502, { error: 'Gemini could not analyze this meal.' })
    const result = await geminiResponse.json()
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return send(response, 502, { error: 'Gemini returned an empty analysis.' })
    return send(response, 200, JSON.parse(text))
  } catch (error) {
    return send(response, 500, { error: error.message || 'Meal analysis failed.' })
  }
}

const server = http.createServer((request, response) => {
  if (request.method === 'OPTIONS') return send(response, 204, {})
  if (request.method === 'POST' && request.url === '/api/analyze') return analyzeMeal(request, response)
  return send(response, 404, { error: 'Not found.' })
})

server.listen(port, () => console.log(`Platewise API listening on port ${port}`))
