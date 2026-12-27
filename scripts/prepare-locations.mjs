// Build a local, source-linked location catalog from public directory pages.
import { createServer } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const cities = ['gurugram', 'noida', 'delhi', 'vadodara']
const cityNames = { gurugram: 'Gurugram', noida: 'Noida', delhi: 'Delhi', vadodara: 'Vadodara' }
const sectors = {
  technology: 'Technology', 'industrial-automotive': 'Industrial & automotive',
  'professional-services': 'Professional services', bfsi: 'Banking & finance',
  energy: 'Energy', construction: 'Construction & real estate', 'consumer-products': 'Consumer products',
  'chemicals-materials': 'Chemicals & materials', 'telecom-media': 'Telecom & media',
  healthcare: 'Healthcare', logistics: 'Logistics', retail: 'Retail',
}
const decode = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#x27;|&apos;/g, "'")
  .replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/\s+/g, ' ').trim()
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
async function get(url) {
  return fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'JobTrack-Catalog/1.0' } })
}
const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' })
let catalog
try { ({ catalog } = await vite.ssrLoadModule('/src/catalog.ts')) } finally { await vite.close() }
const assets = JSON.parse(await readFile('src/companyAssets.json', 'utf8'))
const known = new Map(catalog.map(c => [norm(c.name), c]))
const aliases = {
  'Tata Consultancy Services': 'TCS', 'HCL Technologies': 'HCLTech',
  'HCL Technologies Limited': 'HCLTech', 'Walmart': 'Walmart Global Tech',
  'Amazon Web Services': 'Amazon', 'EY GDS': 'EY',
  'JPMorgan Chase & Co': 'JPMorgan Chase', 'JPMorgan Chase & Co.': 'JPMorgan Chase',
  'Bank of America Corporation': 'Bank of America', 'Oracle Corporation': 'Oracle',
  'Microsoft Corporation': 'Microsoft', 'Qualcomm Incorporated': 'Qualcomm',
  'Cognizant Technology Solutions': 'Cognizant', 'SAP SE': 'SAP',
}
const aliasMap = new Map(Object.entries(aliases).map(([a, b]) => [norm(a), b]))
function canonical(name) {
  const alias = aliasMap.get(norm(name))
  if (alias) return known.get(norm(alias))?.name || alias
  const exact = known.get(norm(name))
  if (exact) return exact.name
  const stripped = name.replace(/\s+(India|Inc\.?|Corporation|Limited|Ltd\.?|Private Limited|Pvt\.? Ltd\.?)$/i, '').trim()
  return known.get(norm(stripped))?.name || stripped
}
function categoryFor(sector) {
  if (/bank|financial|bfsi|capital/i.test(sector)) return 'Banking & finance'
  if (/technology|telecom|software/i.test(sector)) return 'MNC / GCC'
  return 'Other sectors'
}
const index = new Map()
const sectorEntries = Object.entries(sectors)
for (const city of cities) {
  const paths = [`/gcc-companies-in-${city}`, ...sectorEntries.map(([s]) => `/${s}-gcc-companies-in-${city}`)]
  for (const path of paths) {
    try {
      const response = await get('https://gccexplorer.com' + path)
      if (!response.ok) continue
      const html = await response.text()
      const sectorSlug = path.slice(1).split('-gcc-companies-in-')[0]
      for (const match of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const row = match[1]
        const link = row.match(/<a\b[^>]*href="(\/gcc\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i)
        if (!link) continue
        const slug = link[1].split('/').pop()
        const name = decode(link[2])
        const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m => decode(m[1]))
        const sector = sectors[sectorSlug] || cells[2] || 'Other'
        const image = row.match(/<img\b[^>]*src="(\/img\/logo\/[^"]+)"/i)?.[1]
        const item = index.get(slug) || { slug, name, image, locations: [], sector }
        if (!item.locations.includes(cityNames[city])) item.locations.push(cityNames[city])
        index.set(slug, item)
      }
    } catch { /* A directory page may be unavailable. */ }
  }
}
await mkdir('public/logos', { recursive: true })
const result = new Map()
function add(item) {
  const key = norm(item.name)
  const existing = result.get(key)
  if (existing) {
    for (const location of item.locations) if (!existing.locations.includes(location)) existing.locations.push(location)
    Object.assign(existing.sources, item.sources)
    if (!existing.logo && item.logo) existing.logo = item.logo
    return
  }
  result.set(key, item)
}
let next = 0
const records = [...index.values()]
async function worker() {
  while (next < records.length) {
    const item = records[next++]
    const source = 'https://gccexplorer.com/gcc/' + item.slug
    let name = canonical(item.name), url = '', logo = ''
    try {
      const response = await get(source)
      if (response.ok) {
        const html = await response.text()
        const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1] || ''
        const where = description.match(/\bruns?\s+(?:a\s+)?(?:Global Capability Center \(GCC\)|GCC|center|centre)\s+in\s+(.+?),\s*India/i)?.[1] ||
          description.match(/\b(?:GCC|centre|center)\s+in\s+(.+?),\s*India/i)?.[1] || ''
        const places = where.split(/,\s*|\s+and\s+/i).map(p => p.trim().replace(/^(?:the city of )/i, ''))
        const cityAliases = new Map([['gurgaon', 'Gurugram'], ['gurugram', 'Gurugram'], ['noida', 'Noida'], ['delhi', 'Delhi'], ['vadodara', 'Vadodara']])
        item.locations = [...new Set(places.map(p => cityAliases.get(p.toLowerCase())).filter(Boolean))]
        for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
          const label = decode(match[2])
          if (!/\bwebsite\b/i.test(label)) continue
          try {
            const candidate = new URL(match[1].replace(/&amp;/g, '&'), source)
            if (['http:', 'https:'].includes(candidate.protocol) && candidate.hostname !== 'gccexplorer.com') {
              url = candidate.href.replace(/^http:/, 'https:')
              break
            }
          } catch {}
        }
      }
    } catch {}
    if (!item.locations.length) continue
    const existing = known.get(norm(name))
    if (existing) { name = existing.name; url = assets[name]?.url || existing.url; logo = assets[name]?.logo || '' }
    if (!url) {
      // Keep the source available even if the directory has no official website.
      url = source
    }
    if (!logo && item.image) {
      try {
        const response = await get('https://gccexplorer.com' + item.image)
        const bytes = Buffer.from(await response.arrayBuffer())
        if (response.ok && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
          logo = '/logos/location-' + norm(name) + '.png'
          await writeFile('public' + logo, bytes)
        }
      } catch {}
    }
    add({ name, url, logo, category: existing?.category || categoryFor(item.sector),
      sector: item.sector, locations: item.locations,
      sources: Object.fromEntries(item.locations.map(city => [city, source])),
      kind: existing ? (assets[name]?.kind || 'career') : url === source ? 'source' : 'website' })
  }
}
console.log('Processing', records.length, 'directory records')
await Promise.all(Array.from({ length: 10 }, worker))
// Publicly reported Alembic City tenants and local technology employers.
const alembicPost = 'https://in.linkedin.com/showcase/alembic-city/'
const manual = [
  ['Ascendion', 'https://ascendion.com/careers/', 'Alembic City', 'Technology', 'https://ascendion.com/who-we-are/locations/'],
  ['Bechtel Corporation', 'https://jobs.bechtel.com/', 'Alembic City', 'Construction & real estate', alembicPost],
  ['HEERU India', 'https://in.linkedin.com/company/heerugroup', 'Alembic City', 'Industrial & automotive', alembicPost],
  ['Air Products', 'https://careers.airproducts.com/', 'Alembic City', 'Chemicals & materials', 'https://www.barandbench.com/amp/story/law-firms/dealstreet/elp-assists-air-products-india-in-acquiring-office-space-in-vadodara'],
  ['PMC Commerce & Technology Services', 'https://alembiccity.com/pmc-signs-lease-at-alembic-city-a-milestone-in-our-commercial-journey/', 'Alembic City', 'Professional services', 'https://alembiccity.com/pmc-signs-lease-at-alembic-city-a-milestone-in-our-commercial-journey/'],
  ['Alembic Real Estate', 'https://www.alembicrealestate.com/contact-us', 'Alembic City', 'Construction & real estate', 'https://www.alembicrealestate.com/contact-us'],
  ['Rishabh Software', 'https://www.rishabhsoft.com/careers', 'Vadodara', 'Technology', 'https://www.rishabhsoft.com/about-us'],
  ['MaMo TechnoLabs', 'https://mamotechnolabs.com/careers', 'Vadodara', 'Technology', 'https://mamotechnolabs.com/careers'],
  ['Megh Technologies', 'https://www.meghtechnologies.com/careers/', 'Vadodara', 'Technology', 'https://www.meghtechnologies.com/careers/'],
]
const noidaSource = 'https://tronologic.com/blog/best-it-companies-in-noida/'
for (const [name, domain] of [
  ['Tronologic', 'tronologic.com'], ['Appinventiv', 'appinventiv.com'], ['TechAhead', 'techaheadcorp.com'],
  ['Algoworks', 'algoworks.com'], ['InnovationM', 'innovationm.com'], ['Webkul', 'webkul.com'],
  ['Mobiloitte', 'mobiloitte.com'], ['Successive Digital', 'successive.tech'], ['TO THE NEW', 'tothenew.com'],
  ['R Systems', 'rsystems.com'], ['Infogain', 'infogain.com'],
]) manual.push([name, 'https://' + domain, 'Noida', 'Technology', noidaSource])
const delhiSource = 'https://www.innov8.work/blog/?p=2430'
for (const [name, url] of [
  ['RailTel', 'https://www.railtel.in/'], ['BUSY Infotech', 'https://busy.in/'],
  ['Koenig Solutions', 'https://www.koenig-solutions.com/'],
  ['Newgen Software', 'https://newgensoft.com/careers/'], ['MapmyIndia', 'https://www.mapmyindia.com/careers'],
]) manual.push([name, url, 'Delhi', 'Technology', delhiSource])
for (const [rawName, rawUrl, city, sector, source] of manual) {
  const name = canonical(rawName), existing = known.get(norm(name)), asset = assets[name]
  const locations = city === 'Alembic City' ? ['Alembic City', 'Vadodara'] : [city]
  const sources = Object.fromEntries(locations.map(c => [c, source]))
  add({ name, url: asset?.url || existing?.url || rawUrl, logo: asset?.logo || '',
    category: existing?.category || (sector === 'Technology' ? 'IT services' : 'Other sectors'),
    sector, locations, sources, kind: asset?.kind || (/careers|jobs/i.test(rawUrl) ? 'career' : 'website') })
}
await writeFile('src/locationCompanies.json', JSON.stringify([...result.values()].sort((a, b) => a.name.localeCompare(b.name)), null, 2) + '\n')
console.log('Prepared', result.size, 'location-linked companies')
