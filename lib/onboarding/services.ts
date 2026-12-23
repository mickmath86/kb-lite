// Services Kickbord is providing for a client. Set by the Kickbord team in the portal intake
// (or, for older links, the CRM field `contact.services` passed as ?services=...).
//
// Current plans (December 2026):
//   Kickbord Grow   = Google Business Profile management
//   Kickbord Expand = Grow + website management, maintenance, and hosting
//   AI receptionist = add-on, usually with Expand
//   Google Local Services Ads = free stand-alone add-on
// Older slugs (launch, website_rebuild, keep_site, reputation, custom) still parse so old links keep working.

export type ServiceSlug =
  | 'launch'
  | 'grow'
  | 'expand'
  | 'website_rebuild'
  | 'keep_site'
  | 'reputation'
  | 'ai_receptionist'
  | 'lsa'
  | 'custom'

const LABELS: Record<string, ServiceSlug> = {
  'kickbord launch': 'launch',
  launch: 'launch',
  'kickbord grow': 'grow',
  grow: 'grow',
  'kickbord expand': 'expand',
  expand: 'expand',
  'website rebuild': 'website_rebuild',
  website_rebuild: 'website_rebuild',
  'keeping current site': 'keep_site',
  'keep current site': 'keep_site',
  keep_site: 'keep_site',
  'reputation management': 'reputation',
  reputation: 'reputation',
  'ai fall back receptionist': 'ai_receptionist',
  'ai fallback receptionist': 'ai_receptionist',
  'ai receptionist': 'ai_receptionist',
  ai_receptionist: 'ai_receptionist',
  'local services ads': 'lsa',
  'google local services ads': 'lsa',
  lsa: 'lsa',
  custom: 'custom',
}

export const SERVICE_NAMES: Record<ServiceSlug, string> = {
  launch: 'Kickbord Launch',
  grow: 'Kickbord Grow',
  expand: 'Kickbord Expand',
  website_rebuild: 'Website rebuild',
  keep_site: 'Keeping your current site',
  reputation: 'Reputation management',
  ai_receptionist: 'AI receptionist',
  lsa: 'Google Local Services Ads',
  custom: 'Custom plan',
}

/** Parse the raw query value (comma, semicolon, or pipe separated; labels or slugs). Unknown values are dropped. */
export function parseServices(raw: unknown): ServiceSlug[] {
  const parts = (Array.isArray(raw) ? raw : [raw])
    .filter((v): v is string => typeof v === 'string')
    .flatMap((v) => v.split(/[,;|]/))
    .map((v) => v.replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase())
    .filter(Boolean)
  const out: ServiceSlug[] = []
  for (const p of parts) {
    const slug = LABELS[p]
    if (slug && !out.includes(slug)) out.push(slug)
  }
  return out
}

export type Mods = {
  /** No services, or Custom: ask every section. */
  all: boolean
  /** 'rebuild' = we build the site; 'keep' = we keep theirs and add the chat widget; 'ask' = let them tell us. */
  site: 'rebuild' | 'keep' | 'ask' | null
  /** Google Business Profile management (Grow and Expand). Also drives the review and Google setup steps. */
  reputation: boolean
  receptionist: boolean
  lsa: boolean
  services: ServiceSlug[]
}

export function resolveMods(services: ServiceSlug[]): Mods {
  if (services.length === 0 || services.includes('custom')) {
    return { all: true, site: 'ask', reputation: true, receptionist: true, lsa: true, services }
  }
  const has = (s: ServiceSlug) => services.includes(s)
  const legacyBundle = has('launch')
  const rebuild = has('expand') || legacyBundle || has('website_rebuild')
  return {
    all: false,
    site: has('keep_site') ? 'keep' : rebuild ? 'rebuild' : null,
    reputation: has('grow') || has('expand') || legacyBundle || has('reputation'),
    receptionist: has('ai_receptionist') || legacyBundle,
    lsa: has('lsa'),
    services,
  }
}

/** The email clients invite to their accounts. */
export const KICKBORD_ACCESS_EMAIL = 'mike@kickbord.com'
