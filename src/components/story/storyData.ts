// Sample data for the home page scroll story. Names and sites are made up.

export type CrewRole = 'Operator' | 'Rigger' | 'Oiler' | 'Truck Driver'

export type Crew = {
  id: string
  name: string
  initials: string
  role: CrewRole
}

export const CREW: Record<string, Crew> = {
  dl: { id: 'dl', name: 'Drew Lane', initials: 'DL', role: 'Operator' },
  mk: { id: 'mk', name: 'Mike Kowalski', initials: 'MK', role: 'Operator' },
  cb: { id: 'cb', name: 'Chris Bell', initials: 'CB', role: 'Rigger' },
  ao: { id: 'ao', name: 'Ana Ortiz', initials: 'AO', role: 'Operator' },
  jb: { id: 'jb', name: 'Jamal Brooks', initials: 'JB', role: 'Truck Driver' },
  sp: { id: 'sp', name: 'Sam Patel', initials: 'SP', role: 'Oiler' },
  jp: { id: 'jp', name: 'Jordan Price', initials: 'JP', role: 'Rigger' },
}

/** Available crew nobody has placed yet. Visitors drag these onto open slots. */
export const TRAY: string[] = ['sp', 'jp']

export type StatusTone = 'ok' | 'warn' | 'info'
export type JobStatus = { label: string; tone: StatusTone; kind: 'inspection' | 'ticket' | 'cert' | 'invoice' }

export type ScrapKind = 'sticky' | 'text' | 'call' | 'sheet'

/** A crew slot on a job. crew null = open ("Assign"). */
export type Slot = { role: CrewRole; crew: string | null }

export type Job = {
  id: string
  time: string
  ampm: 'AM' | 'PM'
  title: string
  site: string
  unit: string
  slots: Slot[]
  status: JobStatus
  scrap: { kind: ScrapKind; lines: string[]; from?: string }
}

export const JOBS: Job[] = [
  {
    id: 'riverfront',
    time: '6:00',
    ampm: 'AM',
    title: 'Riverfront steel erection',
    site: '120 River Road',
    unit: 'Unit 250 · 250T all-terrain',
    slots: [
      { role: 'Operator', crew: 'dl' },
      { role: 'Oiler', crew: null },
    ],
    status: { label: 'Daily inspection done', tone: 'ok', kind: 'inspection' },
    scrap: { kind: 'sticky', lines: ['RIVERFRONT', '250 · 6am', 'need oiler??'] },
  },
  {
    id: 'westside',
    time: '6:30',
    ampm: 'AM',
    title: 'Westside rooftop HVAC',
    site: '48 Mercer Ave',
    unit: 'Unit 90 · 90T rough terrain',
    slots: [
      { role: 'Operator', crew: 'mk' },
      { role: 'Rigger', crew: 'cb' },
    ],
    status: { label: 'Field ticket signed', tone: 'ok', kind: 'ticket' },
    scrap: { kind: 'text', from: 'Dave · Westside GC', lines: ['can u get the 90 out here tmrw 6:30?'] },
  },
  {
    id: 'bridge',
    time: '8:00',
    ampm: 'AM',
    title: 'Bridge bearing lift',
    site: 'Hwy 9 overpass',
    unit: 'Unit 160 · 160T truck crane',
    slots: [
      { role: 'Operator', crew: 'ao' },
      { role: 'Rigger', crew: null },
    ],
    status: { label: 'Operator card · 6 days', tone: 'warn', kind: 'cert' },
    scrap: { kind: 'call', lines: ['Missed call (3)', 'Bridge job · site super', '6:52 PM'] },
  },
  {
    id: 'northyard',
    time: '10:00',
    ampm: 'AM',
    title: 'North yard transfer',
    site: 'North yard',
    unit: 'Unit 30 · 30T boom truck',
    slots: [{ role: 'Truck Driver', crew: 'jb' }],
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
  header: Rect
  summary: Rect
  /** One rect per job row. */
  slots: Rect[]
  scraps: Rect[]
  drift: { x: number; y: number }[]
  decor: Rect[]
  /** Available crew: the panel beside the rows (wide) or the strip under them (tall). */
  tray: Rect
  phone: Rect
}

// Same arrangement as the product's Daily Dispatch: header with the send
// button, the dispatched summary, one row per job, available crew at the side.
export const WIDE: StoryLayout = {
  kind: 'wide',
  W: 1180,
  H: 530,
  header: { x: 0, y: 0, w: 1180, h: 44 },
  summary: { x: 0, y: 54, w: 820, h: 64 },
  slots: [0, 1, 2, 3].map((i) => ({ x: 0, y: 128 + i * 100, w: 820, h: 90 })),
  scraps: [
    { x: 40, y: 150, w: 210, h: 150, r: -7 },
    { x: 330, y: 90, w: 240, h: 118, r: 4 },
    { x: 560, y: 300, w: 220, h: 116, r: -4 },
    { x: 880, y: 170, w: 220, h: 140, r: 6 },
  ],
  drift: [
    { x: -14, y: 10 },
    { x: 10, y: -8 },
    { x: -8, y: 14 },
    { x: 16, y: -6 },
  ],
  decor: [
    { x: 150, y: 360, w: 170, h: 92, r: 9 },
    { x: 660, y: 60, w: 160, h: 96, r: -8 },
  ],
  tray: { x: 840, y: 54, w: 340, h: 464 },
  phone: { x: 892, y: 54, w: 236, h: 464 }, // centered over the crew panel, which hides under it
}

export const TALL: StoryLayout = {
  kind: 'tall',
  W: 400,
  H: 712,
  header: { x: 0, y: 0, w: 400, h: 84 },
  summary: { x: 0, y: 92, w: 400, h: 50 },
  slots: [0, 1, 2, 3].map((i) => ({ x: 0, y: 150 + i * 124, w: 400, h: 116 })),
  scraps: [
    { x: -6, y: 150, w: 190, h: 136, r: -6 },
    { x: 182, y: 240, w: 210, h: 108, r: 5 },
    { x: 8, y: 390, w: 190, h: 104, r: 4 },
    { x: 196, y: 470, w: 196, h: 132, r: -7 },
  ],
  drift: [
    { x: 6, y: 8 },
    { x: -6, y: -6 },
    { x: 8, y: 10 },
    { x: -8, y: -4 },
  ],
  decor: [
    { x: 196, y: 100, w: 150, h: 86, r: -4 },
    { x: 30, y: 580, w: 150, h: 86, r: 7 },
  ],
  tray: { x: 0, y: 646, w: 400, h: 66 },
  phone: { x: 80, y: 100, w: 240, h: 520 },
}
