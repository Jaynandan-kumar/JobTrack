import { readFile, writeFile } from 'node:fs/promises'

// Only use images explicitly named as company logos in the article infobox.
const articles = {
  'Info Edge': 'Info_Edge', 'Global Payments': 'Global_Payments',
  BP: 'BP', Synopsys: 'Synopsys', 'State Bank of India': 'State_Bank_of_India',
  'Federal Bank': 'Federal_Bank', Cyient: 'Cyient', EPAM: 'EPAM_Systems',
  'Rebel Foods': 'Rebel_Foods', 'Infra.Market': 'Infra.Market', Zetwerk: 'Zetwerk',
  PharmEasy: 'PharmEasy', 'Ola Electric': 'Ola_Electric', LTIMindtree: 'LTIMindtree',
  'Urban Company': 'Urban_Company', OfBusiness: 'OfBusiness', Furlenco: 'Furlenco',
}
const file = 'src/companyAssets.json'
const assets = JSON.parse(await readFile(file, 'utf8'))
const entries = Object.entries(articles)
let next = 0
async function worker() {
while (next < entries.length) {
  const [name, article] = entries[next++]
  if (!assets[name] || assets[name].logo) continue
  try {
    const page = await fetch('https://en.wikipedia.org/wiki/' + article, { signal: AbortSignal.timeout(10000) })
    if (!page.ok) continue
    const html = await page.text()
    const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0])
    const image = images.find(tag => /resource="[^"]*File:[^"]*(?:logo|wordmark)[^"]*"/i.test(tag)) ||
      images.find(tag => /resource="[^"]*File:[^"]+\.svg"/i.test(tag) && /State_Bank_of_India\.svg/i.test(tag))
    const src = image?.match(/\ssrc="([^"]+)"/i)?.[1]
    if (!src) continue
    let url = new URL(src.replace(/&amp;/g, '&'), page.url)
    if (!url.hostname.endsWith('wikimedia.org')) continue
    const original = url.pathname.match(/^\/wikipedia\/commons\/thumb\/(.+)\/[^/]+$/)
    if (original) url = new URL('https://upload.wikimedia.org/wikipedia/commons/' + original[1])
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
    const bytes = Buffer.from(await response.arrayBuffer())
    if (!response.ok) continue
    const ext = bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png' :
      /<svg[\s>]/i.test(bytes.toString()) && !/<script|<foreignObject|javascript:/i.test(bytes.toString()) ? 'svg' : ''
    if (!ext) continue
    const logo = '/logos/' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.' + ext
    await writeFile('public' + logo, bytes)
    assets[name].logo = logo
    assets[name].logoSource = 'https://en.wikipedia.org/wiki/' + article
  } catch {}
}}
await Promise.all(Array.from({ length: 3 }, worker))
await writeFile(file, JSON.stringify(assets, null, 2) + '\n')
console.log('Logos available:', Object.values(assets).filter(a => a.logo).length, '/', Object.keys(assets).length)
