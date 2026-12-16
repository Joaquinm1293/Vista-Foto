import { createClient } from '@supabase/supabase-js'

export const SITE_TITLE = 'Mi muro'
export const SITE_DESC = 'Fotos y pensamientos sueltos, en orden de llegada.'

const SUPABASE_URL = 'https://hjpwgylfvtzhqiuwrlzq.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_8mM4QW0KOGCgXmXzMacrag_Lc7V-7dl'

export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

export const fmtMonthYear = (iso) => {
  const str = new Date(iso).toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  })
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export const byPos = (a, b) =>
  a.sort_order - b.sort_order || new Date(a.created_at) - new Date(b.created_at)

export function parseHash() {
  const raw = window.location.hash.replace(/^#/, '')
  const params = new URLSearchParams(raw)
  const page = parseInt(params.get('p') || '0', 10)
  return {
    groupId: params.get('g') || null,
    postId: params.get('post') || null,
    page: Number.isFinite(page) && page >= 0 ? page : 0,
  }
}

const BOOK_COLORS = ['#1F6B66', '#7A2E3A', '#2C4A7A', '#7A5C1B', '#4B2E6B', '#2F5D3A']

export const getBookColor = (id) =>
  BOOK_COLORS[
    [...String(id)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % BOOK_COLORS.length
  ]
