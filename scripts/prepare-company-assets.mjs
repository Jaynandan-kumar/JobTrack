// Refresh the locally bundled logos and public career links.
// Run with node scripts/prepare-company-assets.mjs when updating the catalog.
import { createServer } from 'vite'
import * as icons from 'simple-icons'
import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { logoDomains, careerUrls } from './company-overrides.mjs'

const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const iconMap = new Map(Object.values(icons).filter(i => i && typeof i === 'object' && i.title && i.path).map(i => [normalize(i.title), i]))
const aliases = {
  tcs: 'tata consultancy services', hcltech: 'hcl technologies', phonepe: 'phonepe',
  jpmorganchase: 'jpmorgan chase', airbnb: 'airbnb', walmartglobaltech: 'walmart',
  amazonwebservices: 'amazon web services', cashfreepayments: 'cashfree',
  digitinsurance: 'digit insurance', jupiter: 'jupiter', m2pfintech: 'm2p',
  kotsakmahindrabank: 'kotak mahindra bank', sbi: 'state bank of india',
  physicswallah: 'physics wallah', flipkart: 'flipkart',
}
await mkdir('public/logos', { recursive: true })
const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' })
let catalog
try { ({ catalog } = await vite.ssrLoadModule('/src/catalog.ts')) } finally { await vite.close() }

async function get(url, timeout = 8000) {
  return fetch(url, { signal: AbortSignal.timeout(timeout), redirect: 'follow', headers: { 'User-Agent': 'JobTrack-Catalog/1.0' } })
}
function careerAnchor(html, base) {
  const candidates = []
  for (const match of html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = match[1].replace(/&amp;/g, '&')
    const label = match[2].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
    if (!href || href.startsWith('#') || !/career|jobs|join (our|the )?team|work (with|at) us|open positions/i.test(label)) continue
    try {
      const url = new URL(href, base)
      if (!['https:', 'http:'].includes(url.protocol) || /linkedin|facebook|twitter|instagram|youtube/i.test(url.hostname)) continue
      candidates.push({ url: url.href, score: /^(careers|jobs|career|careers at .+)$/i.test(label) ? 2 : 1 })
    } catch { /* Ignore non-URL links. */ }
  }
  return candidates.sort((a, b) => b.score - a.score)[0]?.url
}
const assets = {}
let index = 0
async function worker() {
  while (index < catalog.length) {
    const item = catalog[index++]
    const key = normalize(item.name)
    const slug = key || createHash('sha256').update(item.name).digest('hex').slice(0, 12)
    const original = new URL(item.url)
    const home = original.origin + '/'
    let url = item.url
    let kind = /career|jobs|workday|positions/i.test(original.href) ? 'career' : 'website'
    try {
      if (!/^(careers|jobs|search\.jobs)\./i.test(original.hostname)) {
        const response = await get(home)
        if (response.ok && (response.headers.get('content-type') || '').includes('text/html')) {
          const found = careerAnchor(await response.text(), response.url)
          if (found) { url = found; kind = 'career' }
          else if (!/career|jobs|positions/i.test(original.href)) { url = response.url; kind = 'website' }
        }
      }
    } catch { /* Keep the existing public URL if the website is unavailable. */ }
    let logo = ''
    const icon = iconMap.get(key) || iconMap.get(normalize(aliases[key] || ''))
    if (icon) {
      logo = `/logos/${slug}.svg`
      await writeFile('public' + logo, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#${icon.hex}" d="${icon.path}"/></svg>`)
    } else {
      try {
        const response = await get('https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(logoDomains[item.name] || original.hostname))
        const bytes = Buffer.from(await response.arrayBuffer())
        if (response.ok && (response.headers.get('content-type') || '').includes('image/png') && bytes.length > 100) {
          logo = `/logos/${slug}.png`
          await writeFile('public' + logo, bytes)
        }
      } catch { /* The UI displays initials when no logo is available. */ }
    }
    if (careerUrls[item.name]) { url = careerUrls[item.name]; kind = 'career' }
    assets[item.name] = { logo, url, kind }
  }
}
await Promise.all(Array.from({ length: 10 }, worker))
await writeFile('src/companyAssets.json', JSON.stringify(assets, null, 2) + '\n')
console.log(`Prepared ${Object.keys(assets).length} companies.`)
