import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen, BriefcaseBusiness, CalendarDays, CheckCircle2, ChevronDown, ChevronLeft,
  ChevronRight, ExternalLink, Moon, Pencil, Plus, Search, Sun, UsersRound, X,
} from 'lucide-react'
import { companyAssets, locationEntries, loadSheet, makeId, sheetKey, statuses, validUrl, type SheetRow, type Status } from './sheet'
import { categories, type Category } from './catalog'
import './styles.css'

const pageSize = 20
const themeKey = 'jobtrack-sheet-theme'
const submitted = (status: Status) => ['Applied', 'Interviewing', 'Offer', 'Rejected'].includes(status)
const assetsByName = new Map(Object.entries(companyAssets).map(([name, asset]) => [name.toLowerCase(), asset]))
const locationsByName = new Map(locationEntries.map(entry => [entry.name.toLowerCase(), entry]))
const assetFor = (name: string) => assetsByName.get(name.trim().toLowerCase()) || locationsByName.get(name.trim().toLowerCase())
const locationNamesFor = (name: string) => locationsByName.get(name.trim().toLowerCase())
function CompanyLogo({ name, customLogo }: { name: string; customLogo?: string }) {
  const logo = customLogo || assetFor(name)?.logo
  const [failed, setFailed] = useState(false)
  return <span className="company-logo" aria-hidden="true">
    {logo && !failed ? <img src={logo} alt="" loading="lazy" onError={() => setFailed(true)} /> : <span>{name.slice(0, 2).toUpperCase()}</span>}
  </span>
}

function App() {
  const [rows, setRows] = useState<SheetRow[]>(loadSheet)
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem(themeKey) === 'dark' } catch { return false }
  })
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [location, setLocation] = useState('All locations')
  const [page, setPage] = useState(0)
  const [editor, setEditor] = useState<SheetRow | 'new' | null>(null)
  const [error, setError] = useState('')
  const [logoData, setLogoData] = useState<string | undefined>()
  const [selectedLocations, setSelectedLocations] = useState<string[]>([])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [storageError, setStorageError] = useState(false)
  useEffect(() => {
    try { localStorage.setItem(sheetKey, JSON.stringify(rows)); setStorageError(false) }
    catch { setStorageError(true) }
  }, [rows])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem(themeKey, dark ? 'dark' : 'light') } catch { /* Storage may be disabled. */ }
  }, [dark])
  useEffect(() => {
    if (!editor) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setEditor(null) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [editor])
  const filtered = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    return rows.filter(row => (category === 'All' || row.category === category) &&
      (location === 'All locations' || row.locations?.includes(location)) && terms.every(term =>
      [row.company, row.url, row.category, row.locations?.join(' '), row.status, row.date, row.notes].join(' ').toLowerCase().includes(term)))
      .sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category))
  }, [rows, query, category, location])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const applied = rows.filter(row => submitted(row.status)).length
  const interviews = rows.filter(row => row.status === 'Interviewing').length
  const progress = rows.length ? Math.round(applied / rows.length * 100) : 0
  const update = (id: string, change: Partial<SheetRow>) =>
    setRows(old => old.map(row => row.id === id ? { ...row, ...change } : row))
  const openEditor = (row: SheetRow | 'new') => {
    setError(''); setConfirmDelete(false); setLogoData(row === 'new' ? undefined : row.logoData)
    setSelectedLocations(row === 'new' ? [] : row.locations || [])
    setEditor(row)
  }
  const uploadLogo = async (file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5_000_000) {
      setError('Choose a PNG, JPEG or WebP image under 5 MB.'); return
    }
    try {
      const image = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = 96; canvas.height = 96
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Image unavailable')
      const scale = Math.min(96 / image.width, 96 / image.height)
      const width = image.width * scale, height = image.height * scale
      ctx.drawImage(image, (96 - width) / 2, (96 - height) / 2, width, height)
      image.close()
      setLogoData(canvas.toDataURL('image/png')); setError('')
    } catch { setError('Could not read that image. Try another file.') }
  }
  const save = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const company = String(form.get('company')).trim()
    const url = String(form.get('url')).trim()
    if (!company) { setError('Enter a company name.'); return }
    if (url && !validUrl(url)) { setError('Enter a valid http or https career link.'); return }
    const row: SheetRow = {
      id: editor && editor !== 'new' ? editor.id : makeId(), company, url,
      category: form.get('category') as Category,
      ...(logoData ? { logoData } : {}),
      ...(selectedLocations.length ? { locations: selectedLocations } : {}),
      ...(editing?.locations ? { locations: editing.locations, locationSources: editing.locationSources } : {}),
      status: form.get('status') as Status, date: String(form.get('date')), notes: String(form.get('notes')),
    }
    if (editor === 'new') { setRows(old => [row, ...old]); setQuery(''); setCategory('All'); setPage(0) }
    else update(row.id, row)
    setEditor(null)
  }
  const editing = editor && editor !== 'new' ? editor : undefined
  return <main className="sheet-page">
    <header className="sheet-header">
      <div>
        <div className="title-line"><h1>JobTrack Application Sheet</h1><span className="tag">Personal</span></div>
        <p className="intro">Explore product companies, MNCs, payments companies and startups. Track career links, application statuses, dates and notes in one sheet.</p>
      </div>
      <button className="theme-button" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'} onClick={() => setDark(!dark)}>
        {dark ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </header>
    <section className="summary" aria-label="Application summary">
      {[
        { label: 'Total companies', value: rows.length, icon: BookOpen },
        { label: 'Applications sent', value: applied, icon: CheckCircle2 },
        { label: 'Interviews', value: interviews, icon: UsersRound },
      ].map(({ label, value, icon: Icon }) => <div className="summary-card" key={label}>
        <span className="summary-icon"><Icon size={24} strokeWidth={1.9} /></span>
        <div><span>{label}</span><strong>{value}</strong></div>
      </div>)}
    </section>
    <section className="progress-section" aria-label="Application progress">
      <div className="progress-label"><span>Overall progress</span><strong>{progress}%</strong></div>
      <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Applications sent">
        <div style={{ width: `${progress}%` }} />
      </div>
    </section>
    <section className="sheet-section">
      <div className="sheet-toolbar">
        <div className="sheet-title"><h2>Company sheet</h2><span className="count">{filtered.length}</span></div>
        <div className="toolbar-actions">
          <label className="search-box"><Search size={18} /><input aria-label="Search sheet" placeholder="Search by keyword..." value={query} onChange={e => { setQuery(e.target.value); setPage(0) }} />
            {query && <button aria-label="Clear search" onClick={() => { setQuery(''); setPage(0) }}><X size={15} /></button>}</label>
          <button className="add-button" onClick={() => openEditor('new')}><Plus size={18} /> Add company</button>
        </div>
      </div>
      <div className="category-filters" aria-label="Company categories">
        {(['All', ...categories] as const).map(c => <button key={c} className={category === c ? 'selected' : ''}
          aria-pressed={category === c} onClick={() => { setCategory(c); setPage(0) }}>
          {c === 'All' ? 'All companies' : c}<span>{c === 'All' ? rows.length : rows.filter(r => r.category === c).length}</span>
        </button>)}
      </div>
      <div className="location-filter" aria-label="Company locations">
        <label htmlFor="location-filter">Location</label>
        <select id="location-filter" value={location} onChange={e => { setLocation(e.target.value); setPage(0) }}>
          {['All locations', 'Alembic City', 'Vadodara', 'Gurugram', 'Noida', 'Delhi'].map(city => <option key={city}>{city}</option>)}
        </select>
      </div>
      {storageError && <p className="storage-warning" role="alert">Browser storage is unavailable. Changes may not be saved.</p>}
      <div className="table-wrap">
        <table className="company-table">
          <thead><tr><th>Company name</th><th>Location</th><th>Career link</th><th>Status</th><th>Date</th><th>Notes</th><th><span className="sr-only">Edit</span></th></tr></thead>
          <tbody>{visible.map(row => <tr key={row.id}>
            <td data-label="Company"><div className="company-cell"><CompanyLogo key={row.company + (row.logoData || '')} name={row.company} customLogo={row.logoData} />
              <div><button className="company-name" onClick={() => openEditor(row)}>{row.company}</button><span className="company-category">{row.category}</span></div></div></td>
            <td data-label="Location">{row.locations?.length ? <div className="location-chips">{row.locations.map(city =>
              <span key={city} title={row.locationSources?.[city] ? `Location source: ${row.locationSources[city]}` : city}>{city}</span>)}</div> : <span className="location-empty">—</span>}</td>
            <td data-label="Career link">{row.url && validUrl(row.url)
              ? <a className="apply-link" href={row.url} target="_blank" rel="noopener noreferrer">
                {locationNamesFor(row.company)?.kind === 'source' ? 'Company profile' :
                  (assetFor(row.company)?.url === row.url && assetFor(row.company)?.kind === 'website' ? 'Website' : 'Apply')} <ExternalLink size={14} /></a>
              : <button className="subtle-button" onClick={() => openEditor(row)}>Add link</button>}</td>
            <td data-label="Status"><label className={`status-button status-${row.status.toLowerCase().replace(' ', '-')}`}>
              <span>{row.status}</span><ChevronDown size={14} />
              <select aria-label={`Change status for ${row.company}`} value={row.status} onChange={e => update(row.id, { status: e.target.value as Status })}>
                {statuses.map(status => <option key={status}>{status}</option>)}
              </select>
            </label></td>
            <td data-label="Date"><input className="date-input" type="date" aria-label={`Date for ${row.company}`} value={row.date}
              onChange={e => update(row.id, { date: e.target.value })} /></td>
            <td data-label="Notes"><textarea className="note-input" aria-label={`Notes for ${row.company}`} placeholder="Add notes..." rows={1}
              value={row.notes} onChange={e => update(row.id, { notes: e.target.value })} /></td>
            <td data-label="Edit"><button className="edit-button" aria-label={`Edit ${row.company}`} title="Edit company and link" onClick={() => openEditor(row)}><Pencil size={16} /></button></td>
          </tr>)}</tbody>
        </table>
        {!visible.length && <div className="empty">{query ? 'No companies match your search.' : 'No companies yet. Add a company to begin.'}</div>}
      </div>
      <div className="pagination"><span>{filtered.length ? `${currentPage * pageSize + 1}–${Math.min((currentPage + 1) * pageSize, filtered.length)} of ${filtered.length}` : '0 companies'}</span>
        <div><button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button>
          <span>Page ${currentPage + 1} of ${pageCount}</span>
          <button disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)} aria-label="Next page"><ChevronRight size={17} /></button></div>
      </div>
    </section>
    <p className="sheet-footer"><CalendarDays size={14} /> Changes save automatically in this browser. Apply opens the company link.</p>
    {editor && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setEditor(null) }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <div className="modal-header"><h2 id="editor-title">{editing ? 'Edit company' : 'Add company'}</h2>
          <button className="edit-button" aria-label="Close" onClick={() => setEditor(null)}><X size={19} /></button></div>
        <form onSubmit={save}>
          <label>Company name<input autoFocus name="company" required maxLength={100} defaultValue={editing?.company} placeholder="Company name" /></label>
          <label>Category<select name="category" defaultValue={editing?.category || (category === 'All' ? 'Other sectors' : category)}>
            {categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <fieldset className="location-options"><legend>Locations</legend>{['Alembic City', 'Vadodara', 'Gurugram', 'Noida', 'Delhi'].map(city =>
            <label key={city}><input type="checkbox" checked={selectedLocations.includes(city)} onChange={e =>
              setSelectedLocations(old => e.target.checked ? [...old, city] : old.filter(value => value !== city))} />{city}</label>)}</fieldset>
          <label>Career link<input name="url" type="url" defaultValue={editing?.url} placeholder="https://company.com/careers" /></label>
          <label>Company logo (optional)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void uploadLogo(e.target.files?.[0])} /></label>
          {logoData && <button className="remove-logo" type="button" onClick={() => setLogoData(undefined)}>Remove custom logo</button>}
          <label>Status<select name="status" defaultValue={editing?.status || 'Not applied'}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Date<input type="date" name="date" defaultValue={editing?.date || ''} /></label>
          <label>Notes<textarea name="notes" rows={3} defaultValue={editing?.notes || ''} placeholder="Add notes..." /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            {editing && <button type="button" className="delete-button" onClick={() => {
              if (!confirmDelete) { setConfirmDelete(true); return }
              setRows(old => old.filter(row => row.id !== editing.id)); setEditor(null)
            }}>{confirmDelete ? 'Confirm delete' : 'Delete'}</button>}
            <button className="add-button" type="submit">{editing ? 'Save changes' : <><BriefcaseBusiness size={16} /> Add company</>}</button>
          </div>
        </form>
      </div>
    </div>}
  </main>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
