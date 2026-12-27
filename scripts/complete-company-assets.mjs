import { readFile, writeFile } from 'node:fs/promises'
import { logoDomains, careerUrls } from './company-overrides.mjs'

const file = 'src/companyAssets.json'
const assets = JSON.parse(await readFile(file, 'utf8'))
for (const [name, url] of Object.entries(careerUrls)) {
  if (assets[name]) { assets[name].url = url; assets[name].kind = 'career' }
}
let next = 0
const entries = Object.entries(logoDomains)
async function worker() {
  while (next < entries.length) {
    const [name, domain] = entries[next++]
    if (!assets[name] || assets[name].logo) continue
    try {
      const response = await fetch('https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(domain), {
        signal: AbortSignal.timeout(8000),
      })
      const bytes = Buffer.from(await response.arrayBuffer())
      if (response.ok && (response.headers.get('content-type') || '').includes('image/png') && bytes.length > 100) {
        const logo = '/logos/' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.png'
        await writeFile('public' + logo, bytes)
        assets[name].logo = logo
      }
    } catch { /* Leave initials as a fallback. */ }
  }
}
await Promise.all(Array.from({ length: 8 }, worker))
await writeFile(file, JSON.stringify(assets, null, 2) + '\n')
console.log('Logos available:', Object.values(assets).filter(a => a.logo).length, '/', Object.keys(assets).length)
