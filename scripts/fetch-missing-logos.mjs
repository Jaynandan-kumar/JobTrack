import { readFile, writeFile } from 'node:fs/promises'
import { logoDomains } from './company-overrides.mjs'

const file = 'src/companyAssets.json'
const assets = JSON.parse(await readFile(file, 'utf8'))
const missing = Object.entries(logoDomains).filter(([name]) => assets[name] && !assets[name].logo)
let next = 0
async function fetchPublic(url) {
  return fetch(url, { signal: AbortSignal.timeout(7000), redirect: 'follow' })
}
async function worker() {
  while (next < missing.length) {
    const [name, domain] = missing[next++]
    const home = 'https://' + domain + '/'
    const candidates = []
    try {
      const page = await fetchPublic(home)
      if (page.ok && (page.headers.get('content-type') || '').includes('text/html')) {
        const html = await page.text()
        for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
          if (!/rel=["'](?:shortcut )?icon["']/i.test(tag)) continue
          const href = tag.match(/href=["']([^"']+)["']/i)?.[1]
          if (href) { try { candidates.push(new URL(href.replace(/&amp;/g, '&'), page.url).href) } catch {} }
        }
      }
    } catch {}
    candidates.push(home + 'favicon.ico')
    for (const url of candidates.slice(0, 3)) {
      try {
        if (!/^https?:/i.test(url)) continue
        const response = await fetchPublic(url)
        if (!response.ok) continue
        const bytes = Buffer.from(await response.arrayBuffer())
        if (bytes.length < 50 || bytes.length > 1000000) continue
        let ext = ''
        if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') ext = 'png'
        else if (bytes.subarray(0, 4).toString('hex') === '00000100') ext = 'ico'
        else if (/<svg[\s>]/i.test(bytes.toString()) && !/<script|<foreignObject|javascript:/i.test(bytes.toString())) ext = 'svg'
        if (!ext) continue
        const logo = '/logos/' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.' + ext
        await writeFile('public' + logo, bytes)
        assets[name].logo = logo
        break
      } catch {}
    }
  }
}
await Promise.all(Array.from({ length: 8 }, worker))
await writeFile(file, JSON.stringify(assets, null, 2) + '\n')
console.log('Logos available:', Object.values(assets).filter(a => a.logo).length, '/', Object.keys(assets).length)
