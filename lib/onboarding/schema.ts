import {
  DOMAIN_SHARE_NOTE, FIND_GBP_LINK, FIND_LICENSE, GET_COI, LSA_CHECKS, FIND_GBP_OWNER, FIND_REGISTRAR, GBP_ADD_MANAGER, GBP_NEW_OWNER, GBP_VIDEO, REGISTRARS, registrarInviteGuide,
} from './guides'
import { KICKBORD_ACCESS_EMAIL } from './services'
import type { Answers, Ctx, Field, Option, Step } from './types'

const o = (...pairs: [string, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }))
const YES_NO = o(['yes', 'Yes'], ['no', 'No'])
const YES_NO_UNSURE = o(['yes', 'Yes'], ['no', 'No'], ['not_sure', 'Not sure'])

export const DAYS = [
  ['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'],
  ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday'],
] as const

export function defaultHours() {
  const h: Record<string, { open: string; close: string; closed: boolean }> = {}
  for (const [k] of DAYS) {
    const weekend = k === 'sat' || k === 'sun'
    h[k] = weekend ? { open: '', close: '', closed: true } : { open: '08:00', close: '17:00', closed: false }
  }
  return h
}

export const DEMO_FEEDBACK = {
  keep: 'keep_as_is',
  tweaks: 'keep_with_changes',
  redo: 'start_over',
} as const

export const RECEPTIONIST_DEMO_NUMBER = '+18052237906'

const is = (id: string, ...vals: string[]) => (a: Answers) => vals.includes(a[id])

/** The client already has a Google profile (set on the intake, or answered by the client on older links). */
const hasProfile = (a: Answers, ctx: Ctx) => (ctx.gbpMode ? ctx.gbpMode === 'existing' : a.has_gbp === 'yes')
const newProfile = (a: Answers, ctx: Ctx) => (ctx.gbpMode ? ctx.gbpMode === 'new' : a.has_gbp === 'no' || a.has_gbp === 'not_sure')

/** We need a contact for whoever manages their domain. */
const needsWebContact = (a: Answers) =>
  a.has_domain === 'not_sure' ||
  (a.has_domain === 'yes' && (a.domain_registrar === 'not_sure' || a.domain_access === 'someone_else' || a.domain_access === 'not_sure'))

const BASE_STEPS: Step[] = [
  {
    id: 'you',
    title: 'Your contact info',
    intro: 'We filled in what we have. Fix anything that is wrong.',
    fields: [
      { id: 'first_name', label: 'First name', type: 'text', required: true, autoComplete: 'given-name', half: true },
      { id: 'last_name', label: 'Last name', type: 'text', required: true, autoComplete: 'family-name', half: true },
      { id: 'mobile', label: 'Mobile number', type: 'tel', required: true, autoComplete: 'tel', half: true, help: 'We text urgent updates here.' },
      { id: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', half: true },
      { id: 'company_name', label: 'Business name customers know you by', type: 'text', required: true, autoComplete: 'organization' },
    ],
  },
  {
    id: 'legal',
    title: 'Legal name and address',
    intro: 'Google checks these against your business records, so please match your business license or tax paperwork.',
    fields: [
      {
        id: 'legal_name', label: 'Legal business name', type: 'text', required: true,
        help: 'Exactly as it appears on your business license or IRS letter, including LLC or Inc.',
        defaultValue: (a) => a.company_name ?? '',
      },
      { id: 'address_street', label: 'Business street address', type: 'text', required: true, autoComplete: 'address-line1' },
      { id: 'address_unit', label: 'Suite or unit (optional)', type: 'text', autoComplete: 'address-line2', half: true },
      { id: 'address_city', label: 'City', type: 'text', required: true, autoComplete: 'address-level2', half: true },
      { id: 'address_state', label: 'State', type: 'text', required: true, autoComplete: 'address-level1', placeholder: 'CA', half: true },
      { id: 'address_zip', label: 'ZIP code', type: 'text', required: true, autoComplete: 'postal-code', half: true },
      {
        id: 'address_note', label: 'Should your address show on Google?', type: 'note',
        body: 'If customers do not come to your location, we recommend hiding your address on Google and setting you up as a service-area business (you go to your customers). Google still requires the address on file, but it will not be shown publicly.',
      },
      {
        id: 'show_address', label: 'Show my address on Google. Customers come to my location (a shop, showroom, or office).', type: 'checkbox',
      },
    ],
  },
  {
    id: 'trade',
    title: 'Your trade and services',
    intro: 'These come straight from Google\'s own list, so your profile matches what customers search for.',
    fields: [
      {
        id: 'trade', label: 'Main business category on Google', type: 'gbp_category', required: true,
        help: 'Start typing your trade, like "plumber" or "roofing", and pick the closest match.',
      },
      {
        id: 'other_trades', label: 'Other categories that fit (optional, up to 4)', type: 'gbp_categories', max: 4,
        help: 'Only add work you actually do. For example, a plumber might add "Water heater installation service".',
      },
      {
        id: 'services', label: 'Which of these services do you offer?', type: 'gbp_services', required: true,
        help: 'Pick everything you do. These are Google\'s service names for your categories.',
        showIf: (a, ctx) => [a.trade, ...(Array.isArray(a.other_trades) ? a.other_trades : [])].some((c) => c && ctx.gbpServices(c).length > 0),
      },
      {
        id: 'top_services', label: 'Which are your most profitable jobs? Pick up to 5.', type: 'pick_from', from: 'services', max: 5, required: true,
        help: 'We focus your Google profile on these, so you get more of the work you want most.',
        showIf: (a) => Array.isArray(a.services) && a.services.length > 0,
      },
    ],
  },
  {
    id: 'areas',
    title: 'Where you work',
    fields: [
      {
        id: 'areas_note', label: 'Start with your 3 most important cities', type: 'note',
        body: 'Google ranks you faster when you focus on a few cities first. Pick the 3 where you most want new customers. We can add more later.',
      },
      {
        id: 'service_cities', label: 'Your top 3 cities', type: 'tags', required: true, max: 3,
        placeholder: 'Type a city and press Enter', help: 'For example: Ventura, Oxnard, Camarillo.',
        defaultValue: (a) => (a.address_city ? [a.address_city] : []),
      },
    ],
  },
  {
    id: 'hours',
    title: 'Business hours',
    intro: 'These show on Google. Check "Closed" for days you do not work.',
    fields: [{ id: 'hours', label: 'Business hours', type: 'hours', required: true }],
  },
  {
    id: 'google',
    title: 'Your Google Business Profile',
    intro: (_a, ctx) =>
      ctx.gbpMode === 'new'
        ? 'We are creating a new Google Business Profile for you. Here is how it works.'
        : 'Your Google Business Profile is the listing on Google Maps and Search. We need manager access to it.',
    showIf: (_a, ctx) => ctx.mods.reputation || ctx.mods.lsa,
    fields: [
      {
        id: 'has_gbp', label: 'Do you have a Google Business Profile?', type: 'radio', required: true, options: YES_NO_UNSURE,
        showIf: (_a, ctx) => ctx.gbpMode === null,
        help: 'Search your business name on Google. If a box with your business, reviews, and a map shows up, you have one.',
      },
      {
        id: 'gbp_url', label: 'Link to your Business Profile', type: 'text', required: true, placeholder: 'https://maps.app.goo.gl/...', guide: FIND_GBP_LINK,
        showIf: (a, ctx) => hasProfile(a, ctx),
      },
      {
        id: 'gbp_owner_email', label: 'Which Google email owns it?', type: 'email', required: true, guide: FIND_GBP_OWNER,
        showIf: (a, ctx) => hasProfile(a, ctx),
      },
      {
        id: 'gbp_invite', label: `Please add ${KICKBORD_ACCESS_EMAIL} as a manager on your profile`, type: 'radio', required: true,
        showIf: (a, ctx) => hasProfile(a, ctx), guide: GBP_ADD_MANAGER,
        help: 'This lets us manage your profile for you. You stay the owner, and we never need your Google password.',
        options: o(['sent', `Done, I invited ${KICKBORD_ACCESS_EMAIL}`], ['kickoff', 'Help me do this on our kickoff call']),
      },
      {
        id: 'gbp_new_note', label: 'We will set it up, you will own it', type: 'note', guide: GBP_NEW_OWNER,
        showIf: (a, ctx) => newProfile(a, ctx),
        body: 'We create your profile under a Kickbord account and fill it out. Then we make you the owner. Google requires the owner to finish the last verification step.',
      },
      {
        id: 'gbp_google_email', label: 'Which Google or Gmail account should own your profile?', type: 'email', required: true,
        showIf: (a, ctx) => newProfile(a, ctx), defaultValue: (a) => a.email ?? '',
        help: 'Use an account you will keep for the life of the business. Google will send the owner invite here.',
      },
      { id: 'gbp_video_note', label: 'Verification', type: 'note', guide: GBP_VIDEO, showIf: (a, ctx) => newProfile(a, ctx), body: 'Google needs to confirm your business is real before your profile goes live.' },
    ],
  },
  {
    id: 'web',
    title: 'Your website',
    intro: (_a, ctx) => (ctx.demo ? 'Here is the demo site we built for you. Tell us what to change, then we will connect your domain.' : 'A few questions so we can build and host your website.'),
    showIf: (_a, ctx) => ctx.mods.site !== null,
    fields: [
      { id: 'demo_preview', label: 'Your demo site', type: 'demo', showIf: (_a, ctx) => ctx.demo },
      {
        id: 'demo_changes', label: 'Anything you would like us to change?', type: 'textarea', showIf: (_a, ctx) => ctx.demo,
        placeholder: 'Wording, photos, colors, services, anything. Leave blank if it looks good.',
      },
      {
        id: 'has_website', label: 'Do you have a website today?', type: 'radio', required: true, options: YES_NO,
        help: (_a, ctx) => (ctx.demo ? 'This is about the website you have today, not the demo.' : undefined),
      },
      { id: 'website_url', label: 'Your current website address', type: 'url', required: true, showIf: is('has_website', 'yes'), placeholder: 'yourcompany.com' },
      {
        id: 'has_domain', label: 'Do you own a domain name?', type: 'radio', required: true, options: YES_NO_UNSURE,
        help: 'A domain is your web address, like yourcompany.com. We need access to it to put your new website live.',
        defaultValue: (a) => (a.has_website === 'yes' ? 'yes' : ''),
      },
      {
        id: 'domain_name', label: 'Domain name', type: 'text', required: true, placeholder: 'yourcompany.com',
        showIf: is('has_domain', 'yes'), defaultValue: (a) => (a.website_url ? String(a.website_url).replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] : ''),
      },
      {
        id: 'domain_registrar', label: 'Where did you buy your domain?', type: 'select', required: true,
        showIf: is('has_domain', 'yes'), options: o(...REGISTRARS), guide: FIND_REGISTRAR,
      },
      {
        id: 'domain_access', label: 'Can you sign in to that account?', type: 'radio', required: true,
        showIf: (a) => a.has_domain === 'yes' && !!a.domain_registrar && a.domain_registrar !== 'not_sure',
        options: o(['me', 'Yes, I can'], ['someone_else', 'Someone else manages it'], ['not_sure', 'Not sure']),
      },
      {
        id: 'domain_invite', label: `Please invite ${KICKBORD_ACCESS_EMAIL} to your domain account`, type: 'radio', required: true,
        showIf: (a) => a.has_domain === 'yes' && a.domain_access === 'me', guide: (a) => registrarInviteGuide(a),
        help: 'We need this to point your domain to your new website.',
        options: o(
          ['sent', `Done, I sent the invite to ${KICKBORD_ACCESS_EMAIL}`],
          ['share_login', 'I would rather share my login'],
          ['kickoff', 'Help me do this on our kickoff call'],
        ),
      },
      { id: 'domain_share_note', label: 'Sharing your login', type: 'note', guide: DOMAIN_SHARE_NOTE, showIf: is('domain_invite', 'share_login'), body: 'Your password is encrypted as soon as you save, and only the Kickbord team can see it.' },
      { id: 'domain_username', label: 'Username or email for your domain account', type: 'text', required: true, half: true, showIf: is('domain_invite', 'share_login'), autoComplete: 'off' },
      { id: 'domain_password', label: 'Password', type: 'secret', required: true, half: true, showIf: is('domain_invite', 'share_login') },
      {
        id: 'web_contact_note', label: 'Who manages your domain?', type: 'note', showIf: needsWebContact,
        body: 'No problem. Give us the name and contact info of whoever set up your domain or website, like a web designer, IT person, or family member. We will reach out to them directly.',
      },
      { id: 'web_contact_name', label: 'Their name', type: 'text', required: true, half: true, showIf: needsWebContact },
      { id: 'web_contact_email', label: 'Their email', type: 'email', required: true, half: true, showIf: needsWebContact },
      { id: 'web_contact_phone', label: 'Their phone', type: 'tel', required: true, half: true, showIf: needsWebContact },
      {
        id: 'domain_help', label: 'Want us to help you pick and buy one?', type: 'radio', required: true, options: YES_NO,
        showIf: is('has_domain', 'no'),
      },
      { id: 'logo', label: 'Your logo (optional)', type: 'file', accept: '.png,.jpg,.jpeg,.webp,.svg,.pdf', maxFiles: 3, help: 'No logo? We will make a clean text version.' },
      { id: 'photos', label: 'Photos of your work, team, or trucks (optional)', type: 'file', accept: '.png,.jpg,.jpeg,.webp,.heic', maxFiles: 20, help: 'Real photos win more customers than stock photos.' },
    ],
  },
  {
    id: 'voice',
    title: 'Your AI receptionist',
    intro: 'Your AI receptionist answers the phone in a friendly, natural voice, takes the caller\'s name, number, and what they need, and sends it to you right away by text and email. It never books jobs or quotes prices for you.',
    showIf: (_a, ctx) => ctx.mods.receptionist,
    fields: [
      { id: 'voice_demo', label: 'Hear it for yourself', type: 'call_demo', body: RECEPTIONIST_DEMO_NUMBER },
      {
        id: 'ai_area_code', label: 'Area code for your new AI phone number', type: 'text', required: true, half: true, placeholder: '805',
        help: 'Usually the same area code as your business phone.',
        defaultValue: (a) => String(a.mobile ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').slice(0, 3),
      },
      {
        id: 'ai_answer_mode', label: 'When should the AI answer?', type: 'radio', required: true,
        options: [
          { value: 'missed_only', label: 'Only calls I miss (recommended)', hint: 'Your phone rings first. If you do not pick up, the AI answers.' },
          { value: 'all_calls', label: 'Every call, right away', hint: 'The AI picks up first, takes the details, and sends them to you.' },
        ],
      },
      { id: 'ai_voice_gender', label: 'Voice', type: 'radio', required: true, half: true, options: o(['female', 'Female'], ['male', 'Male']) },
      { id: 'assistant_name', label: 'Receptionist name', type: 'text', required: true, half: true, placeholder: 'For example: Ava or Max' },
      {
        id: 'ai_tone', label: 'How should it sound? Pick any that fit.', type: 'checkboxes', required: true,
        options: o(['friendly', 'Friendly'], ['professional', 'Professional'], ['calm', 'Calm'], ['upbeat', 'Upbeat'], ['casual', 'Casual'], ['confident', 'Confident']),
      },
    ],
  },
  {
    id: 'lsa',
    title: 'Google Local Services Ads',
    intro: 'These are the ads at the very top of Google with the green "Google Guaranteed" check. Google screens every business before the ads can run, so we need a few documents from you.',
    showIf: (_a, ctx) => ctx.mods.lsa,
    fields: [
      {
        id: 'lsa_note', label: 'What Google checks', type: 'note', guide: LSA_CHECKS,
        body: 'Google checks your license, your insurance, and runs a background check on the owner and anyone who goes to customer homes. You only do this once.',
      },
      {
        id: 'license_required', label: 'Does your trade need a license in your state?', type: 'radio', required: true, options: YES_NO_UNSURE,
        help: 'In California, most contractors need a CSLB license for jobs over $1,000.',
      },
      { id: 'license_number', label: 'License number', type: 'text', required: true, half: true, showIf: is('license_required', 'yes'), placeholder: 'For example: 1012345', guide: FIND_LICENSE },
      { id: 'license_name', label: 'Name on the license', type: 'text', required: true, half: true, showIf: is('license_required', 'yes'), defaultValue: (a) => a.legal_name ?? '' },
      {
        id: 'insurance_coi', label: 'Certificate of insurance (general liability)', type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.webp,.heic', maxFiles: 3, guide: GET_COI,
        help: 'Optional now, but Google will ask for it. A phone photo of the page works.',
      },
      {
        id: 'lsa_field_workers', label: 'Who goes to customer homes?', type: 'textarea', required: true,
        placeholder: 'Name, email\nJohn Smith (owner), john@email.com\nMike Lopez, mike@email.com',
        help: 'List the owner and every person who works at job sites, with their email. Google emails each person a link to a free background check.',
      },
      { id: 'year_started', label: 'Year the business started', type: 'text', required: true, half: true, placeholder: '2015' },
      { id: 'employee_count', label: 'How many people work in the business?', type: 'select', required: true, half: true, options: o(['1', 'Just me'], ['2_5', '2 to 5'], ['6_10', '6 to 10'], ['11_plus', '11 or more']) },
      {
        id: 'lsa_budget', label: 'Weekly ad budget you are comfortable with', type: 'radio', required: true,
        help: 'You only pay Google when a real customer contacts you. You can change or pause this anytime.',
        options: o(['100', 'About $100 a week'], ['200', 'About $200 a week'], ['300_plus', '$300 or more a week'], ['not_sure', 'Not sure, help me decide']),
      },
      { id: 'lsa_lead_phone', label: 'Phone number for ad calls', type: 'tel', required: true, half: true, defaultValue: (a) => a.mobile ?? '', help: 'Usually your business or cell phone.' },
    ],
  },
  {
    id: 'signoff',
    title: 'Last step',
    intro: 'Almost done.',
    fields: [
      { id: 'notes', label: 'Anything else we should know? (optional)', type: 'textarea' },
      {
        id: 'consent_terms', type: 'consent', required: true,
        label: 'I have read the Privacy Policy and agree to the Kickbord service terms. I confirm the information above is accurate.',
      },
      { id: 'signature_name', label: 'Type your full name to sign', type: 'text', required: true },
    ],
  },
]

// Every "Other" choice gets a required follow-up text field so the client can name it.
const OTHER_PROMPTS: Record<string, string> = {
  domain_registrar: 'Where did you buy your domain?',
}

function withOtherFields(steps: Step[]): Step[] {
  return steps.map((step) => ({
    ...step,
    fields: step.fields.flatMap((f) => {
      const prompt = OTHER_PROMPTS[f.id]
      if (!prompt || !f.options?.some((o) => o.value === 'other')) return [f]
      const multi = f.type === 'checkboxes'
      const other: Field = {
        id: `${f.id}_other`,
        label: prompt,
        type: 'text',
        required: true,
        placeholder: 'Type it here',
        showIf: (a, ctx) =>
          (!f.showIf || f.showIf(a, ctx)) && (multi ? Array.isArray(a[f.id]) && a[f.id].includes('other') : a[f.id] === 'other'),
      }
      return [f, other]
    }),
  }))
}

export const STEPS: Step[] = withOtherFields(BASE_STEPS)

export function visibleSteps(a: Answers, ctx: Ctx) {
  return STEPS.filter((s) => !s.showIf || s.showIf(a, ctx))
}
export function visibleFields(step: Step, a: Answers, ctx: Ctx) {
  return step.fields.filter((f) => !f.showIf || f.showIf(a, ctx))
}

// ── validation ────────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && v.length === 0)

export function resolve<T>(v: T | ((a: Answers, ctx: Ctx) => T), a: Answers, ctx: Ctx): T {
  return typeof v === 'function' ? (v as (a: Answers, ctx: Ctx) => T)(a, ctx) : v
}

export function validateStep(step: Step, a: Answers, ctx: Ctx, ein: string, secret = ''): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of visibleFields(step, a, ctx)) {
    if (f.type === 'note' || f.type === 'demo' || f.type === 'call_demo') continue
    const required = !!resolve(f.required ?? false, a, ctx)
    if (f.type === 'secret') {
      if (required && !secret && !ctx.secretOnFile) errors[f.id] = 'Enter your password, or choose another option above.'
      continue
    }
    const v = a[f.id]
    if (f.type === 'ein') {
      const digits = ein.replace(/\D/g, '')
      if (digits.length === 0) {
        if (required && !ctx.einOnFile) errors[f.id] = 'Enter your EIN, or choose "No" or "Not sure" above.'
      } else if (digits.length !== 9) errors[f.id] = 'An EIN has 9 digits.'
      continue
    }
    if (f.type === 'file') {
      if (required && !ctx.files.some((x) => x.field_id === f.id)) errors[f.id] = 'Please upload a file.'
      continue
    }
    if (f.type === 'hours') {
      const h = (v ?? {}) as Record<string, { closed: boolean; open: string; close: string }>
      const open = DAYS.map(([k]) => h[k]).filter((d) => d && !d.closed)
      if (required && open.length === 0) errors[f.id] = 'Choose at least one open day.'
      else if (open.some((d) => !d.open || !d.close || d.open >= d.close)) errors[f.id] = 'Each open day needs an opening time before its closing time.'
      continue
    }
    if (f.type === 'rows') {
      const rows = (Array.isArray(v) ? v : []).filter((r: Record<string, unknown>) =>
        (f.columns ?? []).some((c) => !isEmpty(r?.[c.id]) && c.type !== 'checkbox'),
      )
      if (required && rows.length === 0) {
        errors[f.id] = 'Add at least one row.'
      } else if (rows.some((r: Record<string, unknown>) => (f.columns ?? []).some((c) => c.required && isEmpty(r[c.id])))) {
        errors[f.id] = 'Fill in the required columns, or remove the empty row.'
      } else if (rows.some((r: Record<string, unknown>) => (f.columns ?? []).some((c) => c.type === 'email' && r[c.id] && !EMAIL_RE.test(String(r[c.id]))))) {
        errors[f.id] = 'Check the email addresses.'
      }
      continue
    }
    if (required && isEmpty(v)) {
      errors[f.id] = f.type === 'checkbox' || f.type === 'consent' ? 'Please check this box to continue.' : 'This is required.'
      continue
    }
    if (isEmpty(v)) continue
    if (f.max && Array.isArray(v) && v.length > f.max) errors[f.id] = `Please pick ${f.max} or fewer.`
    if (f.id === 'ai_area_code' && !/^[2-9]\d{2}$/.test(String(v).trim())) errors[f.id] = 'Enter a 3-digit area code, like 805.'
    if (f.type === 'email' && !EMAIL_RE.test(String(v).trim())) errors[f.id] = 'Enter a valid email address.'
    if (f.type === 'tel' && String(v).replace(/\D/g, '').length < 10) errors[f.id] = 'Enter a 10-digit phone number.'
    if (f.type === 'url' && !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(String(v).trim())) errors[f.id] = 'Enter a valid web address.'
    if (f.id === 'signature_name' && String(v).trim().split(/\s+/).length < 2) errors[f.id] = 'Please type your first and last name.'
  }
  return errors
}
