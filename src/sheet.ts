import { builtInCompanies } from './companies'
import { catalog, catalogByName, categories, type Category } from './catalog'
import assetData from './companyAssets.json'
import locationData from './locationCompanies.json'

export const companyAssets = assetData as Record<string, { logo: string; url: string; kind: string }>

export const statuses = ['Not applied', 'Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected'] as const
export type Status = typeof statuses[number]
export type SheetRow = {
  id: string
  company: string
  url: string
  status: Status
  date: string
  notes: string
  category: Category
  logoData?: string
  locations?: string[]
  locationSources?: Record<string, string>
}
export const sheetKey = 'jobtrack-sheet-v3'
const normalize = (s: string) => s.trim().toLowerCase()
type LocationEntry = {
  name: string; url: string; logo: string; category: Category; locations: string[]
  sources: Record<string, string>; kind: string
}
export const locationEntries = locationData as unknown as LocationEntry[]
const locationNames = new Map(locationEntries.map(entry => [normalize(entry.name), entry]))
export const makeId = () => crypto.randomUUID()
export const validUrl = (value: string) => {
  try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:' } catch { return false }
}
function readJson(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null') } catch { return null }
}
function isRow(value: unknown): value is SheetRow {
  if (!value || typeof value !== 'object') return false
  const r = value as Partial<SheetRow>
  return typeof r.id === 'string' && typeof r.company === 'string' && typeof r.url === 'string' &&
    typeof r.status === 'string' && statuses.includes(r.status as Status) &&
    typeof r.date === 'string' && typeof r.notes === 'string' && categories.includes(r.category as Category)
}
export function freshSheet(): SheetRow[] {
  const rows: SheetRow[] = []
  const seen = new Set<string>()
  for (const entry of catalog) {
    const key = normalize(entry.name)
    if (seen.has(key)) continue
    seen.add(key)
    const location = locationNames.get(key)
    rows.push({
      id: makeId(), company: entry.name, url: companyAssets[entry.name]?.url || entry.url,
      category: entry.category, status: 'Not applied', date: '', notes: '',
      ...(location ? { locations: location.locations, locationSources: location.sources } : {}),
    })
  }
  for (const entry of locationEntries) {
    const key = normalize(entry.name)
    if (seen.has(key)) continue
    seen.add(key)
    rows.push({ id: makeId(), company: entry.name, url: entry.url, category: entry.category,
      status: 'Not applied', date: '', notes: '', locations: entry.locations, locationSources: entry.sources })
  }
  return rows
}
type PreviousRow = Omit<SheetRow, 'category'> & { category?: Category }
function expandSheet(previous: PreviousRow[]): SheetRow[] {
  const seen = new Set(previous.map(row => normalize(row.company)))
  const rows: SheetRow[] = previous.map(row => {
    const entry = catalogByName.get(normalize(row.company))
    const asset = entry && companyAssets[entry.name]
    const location = locationNames.get(normalize(row.company))
    return {
      ...row,
      category: row.category && categories.includes(row.category) ? row.category : entry?.category || 'Other sectors',
      url: row.url || location?.url || (entry && asset ? asset.url : ''),
      ...(location ? { locations: location.locations, locationSources: location.sources } : {}),
    }
  })
  // Preserve removals from the original directory while adding the new catalog entries.
  const original = new Set(builtInCompanies.map(c => normalize(c.name)))
  for (const entry of catalog) {
    const key = normalize(entry.name)
    if (seen.has(key) || original.has(key)) continue
    rows.push({ id: makeId(), company: entry.name, url: companyAssets[entry.name]?.url || entry.url,
      category: entry.category, status: 'Not applied', date: '', notes: '' })
    seen.add(key)
  }
  for (const entry of locationEntries) {
    const key = normalize(entry.name)
    if (seen.has(key)) continue
    const company = catalogByName.get(key)
    rows.push({ id: makeId(), company: company?.name || entry.name, url: entry.url, category: entry.category,
      status: 'Not applied', date: '', notes: '', locations: entry.locations, locationSources: entry.sources })
    seen.add(key)
  }
  return rows
}
export function loadSheet(): SheetRow[] {
  const saved = readJson(sheetKey)
  if (Array.isArray(saved) && saved.every(isRow)) return saved
  const previous = readJson('jobtrack-sheet-v1')
  const currentPrevious = readJson('jobtrack-sheet-v2')
  const migrate = Array.isArray(currentPrevious) ? currentPrevious : previous
  if (Array.isArray(migrate) && migrate.every(row => row && typeof row.id === 'string' &&
    typeof row.company === 'string' && typeof row.url === 'string' && statuses.includes(row.status) &&
    typeof row.date === 'string' && typeof row.notes === 'string')) return expandSheet(migrate)

  // Carry forward the previous company directory and any personal applications.
  const directory = readJson('jobtrack-career-links-v1')
  const companies: { name: string; url: string }[] = Array.isArray(directory)
    ? directory.filter(d => d && typeof d.name === 'string' && typeof d.url === 'string')
    : builtInCompanies
  const rows: PreviousRow[] = []
  const byName = new Map<string, PreviousRow>()
  for (const entry of companies) {
    const key = normalize(entry.name)
    if (!key || byName.has(key)) continue
      const row: PreviousRow = { id: makeId(), company: entry.name, url: validUrl(entry.url) ? entry.url : '', status: 'Not applied', date: '', notes: '' }
    rows.push(row); byName.set(key, row)
  }
  const applications = readJson('jobtrack-applications-v1')
  if (Array.isArray(applications)) {
    const used = new Set<string>()
    for (const a of applications) {
      if (!a || typeof a.id !== 'string' || typeof a.company !== 'string') continue
      if (a.id.startsWith('sample-') && a.updated === a.date) continue
      const key = normalize(a.company)
      const existing = byName.get(key)
      const row: PreviousRow = existing && !used.has(key) ? existing :
        { id: makeId(), company: a.company, url: existing?.url || '', status: 'Not applied', date: '', notes: '' }
      if (row !== existing) rows.unshift(row)
      if (!byName.has(key)) byName.set(key, row)
      used.add(key)
      if (statuses.includes(a.status)) row.status = a.status as Status
      if (typeof a.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.date)) row.date = a.date
      const details = [
        typeof a.role === 'string' && a.role ? `Role: ${a.role}` : '',
        typeof a.interviewDate === 'string' && a.interviewDate ? `Interview: ${a.interviewDate}` : '',
      ].filter(Boolean)
      row.notes = details.join('\n')
    }
  }
  const notebooks = readJson('jobtrack-notebook-v1')
  if (Array.isArray(notebooks)) for (const notebook of notebooks) {
    if (!notebook || !Array.isArray(notebook.cells) || !Array.isArray(notebook.cells[0])) continue
    const headers: string[] = notebook.cells[0].map((v: unknown) => typeof v === 'string' ? normalize(v) : '')
    const companyCol = headers.indexOf('company')
    if (companyCol < 0) continue
    const noteCols = ['role', 'notes', 'next step'].map(h => headers.indexOf(h)).filter(i => i >= 0)
    for (const cells of notebook.cells.slice(1)) {
      if (!Array.isArray(cells) || typeof cells[companyCol] !== 'string') continue
      const company = cells[companyCol].trim()
      if (!company) continue
      const key = normalize(company)
      let row = byName.get(key)
      if (!row) {
        row = { id: makeId(), company, url: '', status: 'Not applied', date: '', notes: '' }
        rows.unshift(row); byName.set(key, row)
      }
      const note = noteCols.map(i => typeof cells[i] === 'string' ? cells[i].trim() : '').filter(Boolean).join('\n')
      if (note) row.notes = [row.notes, note].filter(Boolean).join('\n')
    }
  }
  return expandSheet(rows)
}
