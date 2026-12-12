// Sample data for the home page scroll story. Names and sites are made up.

export type CrewRole = 'Operator' | 'Rigger' | 'Oiler' | 'Driver'

export type Crew = {
  id: string
  name: string
  initials: string
  role: CrewRole
}

export const CREW: Record<string, Crew> = {
  dl: { id: 'dl', name: 'Drew Lane', initials: 'DL', role: 'Operator' },
  tr: { id: 'tr', name: 'Taylor Reed', initials: 'TR', role: 'Rigger' },
  mk: { id: 'mk', name: 'Mike Kowalski', initials: 'MK', role: 'Operator' },
  ao: { id: 'ao', name: 'Ana Ortiz', initials: 'AO', role: 'Operator' },
  cb: { id: 'cb', name: 'Chris Bell', initials: 'CB', role: 'Rigger' },
  jb: { id: 'jb', name: 'Jamal Brooks', initials: 'JB', role: 'Driver' },
  sp: { id: 'sp', name: 'Sam Patel', initials: 'SP', role: 'Oiler' },
  jp: { id: 'jp', name: 'Jordan Price', initials: 'JP', role: 'Rigger' },
}

/** Crew nobody has placed yet. Visitors drag these onto jobs. */
export const TRAY: string[] = ['sp', 'jp']

export type StatusTone = 'ok' | 'warn' | 'info'
export type JobStatus = { label: string; tone: StatusTone; kind: 'inspection' | 'ticket' | 'cert' | 'invoice' }

export type ScrapKind = 'sticky' | 'text' | 'call' | 'sheet'

export type Job = {
  id: string
  time: string
  title: string
  site: string
  crane: string
  crew: string[]
  status: JobStatus
  scrap: { kind: ScrapKind; lines: string[]; from?: string }
}

export const JOBS: Job[] = [
  {
    id: 'riverfront',
    time: '7:00 AM',
    title: 'Riverfront steel erection',
    site: '120 River Road',
    crane: '250T all-terrain',
    crew: ['dl', 'tr'],
    status: { label: 'Daily inspection done', tone: 'ok', kind: 'inspection' },
    scrap: { kind: 'sticky', lines: ['RIVERFRONT', '250 · 7am', 'need oiler??'] },
  },
  {
    id: 'westside',
    time: '6:30 AM',
    title: 'Westside rooftop HVAC',
    site: '48 Mercer Ave',
    crane: '90T rough terrain',
    crew: ['mk', 'cb'],
    status: { label: 'Field ticket signed', tone: 'ok', kind: 'ticket' },
    scrap: { kind: 'text', from: 'Dave · Westside GC', lines: ['can u get the 90 out here tmrw 6:30?'] },
  },
  {
    id: 'bridge',
    time: '8:00 AM',
    title: 'Bridge bearing lift',
    site: 'Hwy 9 overpass',
    crane: '160T truck crane',
    crew: ['ao'],
    status: { label: 'Operator card · 6 days', tone: 'warn', kind: 'cert' },
    scrap: { kind: 'call', lines: ['Missed call (3)', 'Bridge job · site super', '6:52 PM'] },
  },
  {
    id: 'northyard',
    time: '10:00 AM',
    title: 'North yard transfer',
    site: 'North yard',
    crane: '30T boom truck',
    crew: ['jb'],
    status: { label: 'Invoice ready', tone: 'info', kind: 'invoice' },
    scrap: { kind: 'sheet', lines: ['N. yard → transfer', '30T boom truck 10:00', "who's driving??"] },
  },
]

/** Loose notes that fall away when the board forms. */
export const DECOR = [
  { id: 'insp', bg: '#efe9dc', fg: '#3a3426', lines: ['ANNUAL INSP.', '90T — due ???'] },
  { id: 'cert', bg: '#f4a7b9', fg: '#4a1422', lines: ["Mike's NCCCO", 'card exp. Fri?'] },
]

export type Beat = { key: string; label: string; start: number; caption: string }

export const BEATS: Beat[] = [
  { key: 'mess', label: 'The mess', start: 0, caption: 'Most crane days start as texts, missed calls and a whiteboard.' },
  { key: 'board', label: 'One board', start: 0.2, caption: 'Boomline turns them into one board: every job, crane and crew.' },
  { key: 'dispatch', label: 'Dispatch', start: 0.42, caption: 'Send the day with one click. Every operator gets the job on their phone.' },
  { key: 'field', label: 'In the field', start: 0.64, caption: 'Inspections, tickets, certifications and invoices stay with the job.' },
  { key: 'yours', label: 'Try it', start: 0.82, caption: 'Your turn. Drag crew onto a job, open a job, send the update.' },
]

/** Scroll thresholds for the story's states. */
export const AT = {
  formed: 0.4, // every card has landed; the board takes clicks
  crew: 0.45, // crew appear on the cards
  sent: 0.54, // the day is sent
  field: 0.66, // job statuses appear
  yours: 0.82,
}

export type Rect = { x: number; y: number; w: number; h: number; r?: number }

export type StoryLayout = {
  kind: 'wide' | 'tall'
  W: number
  H: number
  slots: Rect[]
  scraps: Rect[]
  drift: { x: number; y: number }[]
  decor: Rect[]
  tray: Rect
  header: Rect
  phone: Rect
}

// Wide: the board is 845 wide; the phone sits beside it once the day is sent.
// Board coordinates are relative to the board, which starts shifted right
// (centered) and slides left when the phone arrives.
export const WIDE: StoryLayout = {
  kind: 'wide',
  W: 1180,
  H: 470,
  header: { x: 0, y: 0, w: 845, h: 48 },
  slots: [0, 1, 2, 3].map((i) => ({ x: i * 215, y: 62, w: 200, h: 246 })),
  scraps: [
    { x: -150, y: 40, w: 210, h: 150, r: -7 },
    { x: 170, y: -6, w: 240, h: 118, r: 4 },
    { x: 470, y: 200, w: 220, h: 116, r: -4 },
    { x: 780, y: 70, w: 220, h: 140, r: 6 },
  ],
  drift: [
    { x: -14, y: 10 },
    { x: 10, y: -8 },
    { x: -8, y: 14 },
    { x: 16, y: -6 },
  ],
  decor: [
    { x: 60, y: 250, w: 170, h: 92, r: 9 },
    { x: 560, y: 20, w: 160, h: 96, r: -8 },
  ],
  tray: { x: 0, y: 324, w: 845, h: 64 },
  phone: { x: 920, y: 0, w: 232, h: 470 },
}

export const TALL: StoryLayout = {
  kind: 'tall',
  W: 400,
  H: 560,
  header: { x: 0, y: 0, w: 400, h: 40 },
  slots: [0, 1, 2, 3].map((i) => ({ x: (i % 2) * 206, y: 50 + Math.floor(i / 2) * 206, w: 194, h: 196 })),
  scraps: [
    { x: -6, y: 30, w: 190, h: 136, r: -6 },
    { x: 182, y: 120, w: 210, h: 108, r: 5 },
    { x: 8, y: 262, w: 190, h: 104, r: 4 },
    { x: 196, y: 330, w: 196, h: 132, r: -7 },
  ],
  drift: [
    { x: 6, y: 8 },
    { x: -6, y: -6 },
    { x: 8, y: 10 },
    { x: -8, y: -4 },
  ],
  decor: [
    { x: 196, y: -4, w: 150, h: 86, r: -4 },
    { x: 30, y: 440, w: 150, h: 86, r: 7 },
  ],
  tray: { x: 0, y: 466, w: 400, h: 70 },
  phone: { x: 80, y: 40, w: 240, h: 500 },
}
