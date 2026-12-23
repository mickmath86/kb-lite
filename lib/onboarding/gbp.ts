'use client'
// Google Business Profile categories and their Google service names (US only).
// Source: github.com/jepto/google-business-profile-categories (data/categories.json, refreshed 2026-10-31),
// filtered to categories available in the US. Stored as [id, name, services?][] in public/data/gbp-categories.json.
import { useEffect, useState } from 'react'

type Row = [string, string, string[]?]
export type GbpData = { ready: boolean; names: string[]; services: (category: string) => string[] }

let cache: Promise<Row[]> | null = null
const load = () => (cache ??= fetch('/data/gbp-categories.json').then((r) => (r.ok ? r.json() : [])).catch(() => { cache = null; return [] }))

const EMPTY: GbpData = { ready: false, names: [], services: () => [] }

export function useGbp(): GbpData {
  const [data, setData] = useState<GbpData>(EMPTY)
  useEffect(() => {
    let live = true
    load().then((rows) => {
      if (!live || !rows.length) return
      const map = new Map<string, string[]>()
      for (const [, name, svc] of rows) map.set(name.toLowerCase(), svc ?? [])
      setData({ ready: true, names: rows.map((r: Row) => r[1]), services: (c) => map.get(String(c ?? '').toLowerCase()) ?? [] })
    })
    return () => { live = false }
  }, [])
  return data
}

/** Best matches for a search: names starting with the query first, then names containing it. */
export function searchCategories(names: string[], q: string, limit = 40): string[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const starts: string[] = []
  const words: string[] = []
  const has: string[] = []
  for (const n of names) {
    const l = n.toLowerCase()
    if (l.startsWith(s)) starts.push(n)
    else if (l.includes(` ${s}`)) words.push(n)
    else if (l.includes(s)) has.push(n)
  }
  return [...starts, ...words, ...has].slice(0, limit)
}
