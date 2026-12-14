import { useEffect, useRef, useState } from 'react'
import SHEET_CONFIG from './sheetConfig.js'
import SNAPSHOT from './snapshot.js'
import LOCAL_PROJECTS from './localProjects.js'
import { buildCerts, buildProjects, buildSettings, parseCsv, rowsToObjects } from './parse.js'

const CACHE_KEY = 'pf-data-v1'

function readCache() {
  try {
    const s = window.localStorage.getItem(CACHE_KEY)
    if (!s) return null
    const o = JSON.parse(s)
    if (o && o.projects && o.projects.length) return o
  } catch (e) { /* ignore */ }
  return null
}

function writeCache(projects, settings, certs) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ projects, settings, certs, t: Date.now() }))
  } catch (e) { /* ignore */ }
}

function fetchCsv(url) {
  if (!url) return Promise.reject(new Error('no url'))
  const ctl = 'AbortController' in window ? new AbortController() : null
  const timer = setTimeout(() => { if (ctl) ctl.abort() }, 15000)
  return fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
    .then((r) => {
      clearTimeout(timer)
      if (!r.ok) throw new Error('HTTP ' + r.status)
      return r.text()
    })
    .then((t) => {
      if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('not csv')
      return t
    }, (e) => { clearTimeout(timer); throw e })
}

/* المشاريع المحلية بتتضاف في الآخر، وبنسيبها بره لو نفس المشروع بقى موجود في الشيت. */
function withLocal(list) {
  const base = list || []
  const titles = new Set(base.map((p) => (p.t && p.t.en ? p.t.en.toLowerCase() : '')))
  const extra = (LOCAL_PROJECTS || []).filter((p) => !titles.has((p.t && p.t.en ? p.t.en : '').toLowerCase()))
  return extra.length ? base.concat(extra) : base
}

function initial() {
  const cache = readCache()
  return {
    projects: withLocal((cache && cache.projects) || SNAPSHOT.projects || []),
    settings: (cache && cache.settings) || SNAPSHOT.settings || {},
    certs: (cache && cache.certs) || SNAPSHOT.certs || [],
    sheetOk: null, // null = لسه مش معروف، true = الشيت اتقرأ، false = بنعرض النسخة المحفوظة
  }
}

/**
 * نفس مسار البيانات القديم:
 * 3 تابات CSV من الشيت المنشور، ولو فشلت أي واحدة بنكمل بالكاش
 * المحلي أو بالنسخة المحفوظة في snapshot.js، وبنظهر تنبيه (إلا في DEMO_MODE).
 */
export default function useSiteData() {
  const [data, setData] = useState(initial)
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true

    const CFG = SHEET_CONFIG || {}
    if (CFG.DEMO_MODE) {
      setData((d) => ({ ...d, sheetOk: true }))
      return
    }
    if (!CFG.projectsCsv && !CFG.settingsCsv && !CFG.certsCsv) {
      setData((d) => ({ ...d, sheetOk: false }))
      return
    }

    let bad = false
    const guard = (p, fb) => p.then(null, () => { bad = true; return fb })

    const cache = readCache()
    const fbP = (cache && cache.projects) || SNAPSHOT.projects || []
    const fbS = (cache && cache.settings) || SNAPSHOT.settings || {}
    const fbC = (cache && cache.certs) || SNAPSHOT.certs || []

    const pProj = CFG.projectsCsv
      ? fetchCsv(CFG.projectsCsv).then((t) => {
        const b = buildProjects(rowsToObjects(parseCsv(t)))
        if (!b.length) throw new Error('no projects')
        return b
      })
      : Promise.reject(new Error('off'))

    const pSet = CFG.settingsCsv
      ? fetchCsv(CFG.settingsCsv).then((t) => {
        const s = buildSettings(rowsToObjects(parseCsv(t)))
        if (Object.keys(s).length < 3) throw new Error('no settings')
        return s
      })
      : Promise.reject(new Error('off'))

    const pCert = CFG.certsCsv
      ? fetchCsv(CFG.certsCsv).then((t) => {
        const c = buildCerts(rowsToObjects(parseCsv(t)))
        if (!c.length) throw new Error('no certs')
        return c
      })
      : Promise.reject(new Error('off'))

    Promise.all([guard(pProj, fbP), guard(pSet, fbS), guard(pCert, fbC)]).then((res) => {
      if (!bad) writeCache(res[0], res[1], res[2])
      setData({ projects: withLocal(res[0]), settings: res[1], certs: res[2], sheetOk: !bad })
    })
  }, [])

  return data
}
