import { DISPATCH_FIXTURE_RESPONSES, FIXTURE_DAY } from 'dispatch-fixtures'

// The frame has an opaque origin and its own in-memory storage and API.
for (const key of ['localStorage', 'sessionStorage']) {
  const values = new Map<string, string>()
  Object.defineProperty(window, key, {
    value: {
      getItem: (k: string) => values.get(k) ?? null,
      setItem: (k: string, v: string) => values.set(k, String(v)),
      removeItem: (k: string) => values.delete(k),
      clear: () => values.clear(),
      key: (n: number) => Array.from(values.keys())[n] ?? null,
      get length() {
        return values.size
      },
    },
  })
}
const day = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chicago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())
const data = JSON.parse(
  JSON.stringify(DISPATCH_FIXTURE_RESPONSES)
    .replaceAll(FIXTURE_DAY, day)
    .replaceAll('Fixture A Open Seat No Loads', 'Riverfront steel erection')
    .replaceAll('Fixture B Open Seat With Load', 'Westside rooftop HVAC')
    .replaceAll('Fixture C Shared Trailer', 'North yard equipment transfer')
    .replaceAll(
      'Seeded for the dispatch card screenshots.',
      'Lift and place equipment on site.'
    )
    .replaceAll('1 Fixture Way', '120 River Road')
    .replaceAll('Olive Fixture', 'Olive Lane')
    .replaceAll('Drew Fixture', 'Drew Lane')
    .replaceAll('"Fixture"', '"Lane"')
    .replaceAll('Fixture 2024', 'Fleet 2024')
)
data['/api/Employee'].push({
  ...data['/api/Employee'][0],
  employee_id: 990103,
  first_name: 'Taylor',
  last_name: 'Reed',
})
let nextCrewId = 991000
const stages = ['Lead', 'Contacted', 'Won', 'Lost'].map((name, i) => ({
  salesDealStage_id: i + 1,
  name,
  sort_order: i,
  is_terminal: i > 1,
  terminal_kind: [null, null, 'won', 'lost'][i],
}))
const deals = [
  'Rooftop unit replacement',
  'Precast panel installation',
  'Bridge bearing lift',
  'Cooling tower replacement',
  'Transformer placement',
].map((title, i) => ({
  title,
  salesDeal_id: i + 1,
  stage_id: [1, 2, 2, 3, 1][i],
  customer_name_text: [
    'East Yard Mechanical',
    'Summit Concrete',
    'Riverside Civil',
    'Westside Mechanical',
    'Northline Electric',
  ][i],
  estimated_value: [6800, 12400, 9600, 7400, 8300][i],
  owner_name: i % 2 ? 'Jordan Lane' : 'Alex Morgan',
  owner_employee_id: (i % 2) + 1,
  next_follow_up: day,
  created_at: day + 'T10:00:00Z',
  updated_at: day + 'T10:00:00Z',
}))
const quotes = deals.slice(1, 4).map((d, i) => ({
  quote_id: 83 + i,
  quote_name: d.title,
  customer_Name: d.customer_name_text,
  quote_Date: day,
  quote_type: 'job',
  crane_Size: '150 ton',
  grand_Total: d.estimated_value,
  subtotal: d.estimated_value,
  status: 'Draft',
  est_Hours: 8,
  num_Days: 1,
}))
const workOrders = [
  [
    'Repair outrigger cylinder seal',
    'Oil collecting at the left rear outrigger. Inspect the seal and verify it holds pressure.',
    'high',
    'maintenance',
    'open',
    990201,
  ],
  [
    'Inspect auxiliary winch cable',
    'Inspect the winding and document wear before the next lift.',
    'normal',
    'maintenance',
    'open',
    990202,
  ],
  [
    'Replace cab work light',
    'Replaced the rear work light and checked operation.',
    'normal',
    'shop',
    'completed',
    990203,
  ],
].map(
  ([title, description, priority, work_order_type, status, crane_id], i) => ({
    title,
    description,
    priority,
    work_order_type,
    status,
    crane_id,
    work_order_id: 104 + i,
    assigned_to_employee_id: 990103,
    assigned_to_employee_name_snapshot: 'Taylor Reed',
    created_at: day + 'T08:00:00Z',
    updated_at: day + 'T09:00:00Z',
    due_date: day,
    completed_at: status === 'completed' ? day + 'T09:00:00Z' : null,
  })
)
const downCranes = new Set([990201])
type CrewRow = {
  employee_id: number
  job_id: number
  employee_name_snapshot: string
  date: string
  notification_sent_at: string | null
}
function assignedForDate(date: string | null) {
  const crew: CrewRow[] = data['/api/JobEmployee'].filter(
    (r: CrewRow) => r.date === date
  )
  return [...new Set(crew.map((r) => r.employee_id))].map((employee_id) => {
    const rows = crew.filter((r) => r.employee_id === employee_id)
    const jobs = rows.map((r) => ({
      job_id: r.job_id,
      job_name: data['/api/Job'].find(
        (job: { job_id: number }) => job.job_id === r.job_id
      ).job_Name,
      notification_sent_at: r.notification_sent_at,
    }))
    return {
      employee_id,
      employee_name: rows[0].employee_name_snapshot,
      jobs,
      job_names: jobs.map((j) => j.job_name),
      notification_sent_at: jobs.every((j) => j.notification_sent_at)
        ? jobs[0].notification_sent_at
        : null,
    }
  })
}
const activities = new Map<string, object[]>()
window.fetch = async (input, init = {}) => {
  const url = new URL(
    input instanceof Request ? input.url : String(input),
    location.href
  )
  const path = url.pathname,
    method = init.method ?? 'GET'
  const json = (value: unknown, status = 200) =>
    new Response(JSON.stringify(value), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  if (!path.startsWith('/api/')) return json({}, 404)
  if (method === 'GET') {
    if (path === '/api/Dispatch/assigned-for-date')
      return json(assignedForDate(url.searchParams.get('date')))
    if (path.endsWith('/downtime/summary'))
      return json({
        ongoingCount: Number(downCranes.has(Number(path.split('/').at(-3)))),
      })
    if (path === '/api/WorkOrder/counts')
      return json({
        pending: 2,
        completed_shop: 1,
        completed_maintenance: 0,
        pending_approval: 0,
        all: 3,
      })
    if (path === '/api/WorkOrder') {
      const tab = url.searchParams.get('tab')
      const rows = workOrders.filter(
        (w) =>
          tab === 'all' ||
          (tab === 'pending'
            ? w.status !== 'completed'
            : w.status === 'completed' &&
              tab === 'completed_' + w.work_order_type)
      )
      return json({ data: rows, total: rows.length })
    }
    if (/^\/api\/WorkOrder\/\d+$/.test(path))
      return json(
        workOrders.find(
          (w) => w.work_order_id === Number(path.split('/').pop())
        ) ?? null
      )
    if (path === '/api/Crm/stages') return json(stages)
    if (path === '/api/Crm/board')
      return json({ stages, deals, incomingInquiries: [] })
    if (path.endsWith('/activities')) return json(activities.get(path) ?? [])
    if (path === '/api/Quote') {
      const list =
        (url.searchParams.get('quoteType') ?? 'job') === 'job' ? quotes : []
      return json(
        url.searchParams.has('page') ? { data: list, total: list.length } : list
      )
    }
    if (path === '/api/CrewRole')
      return json(
        ['Operator', 'Oiler', 'Rigger', 'Truck Driver'].map((key, i) => ({
          id: i + 1,
          key,
          label: key,
          behavior: ['operator', 'oiler', 'standard', 'truck_driver'][i],
          isActive: true,
          sortOrder: i,
        }))
      )
    return json(
      data[path + url.search] ??
        data[path] ??
        (url.searchParams.has('page') ? { data: [], total: 0 } : [])
    )
  }
  const body = typeof init.body === 'string' ? JSON.parse(init.body) : {}
  if (method === 'POST' && path === '/api/Dispatch/send') {
    const notified = new Set<number>()
    for (const row of data['/api/JobEmployee'] as CrewRow[]) {
      if (row.date !== body.Date) continue
      if (
        body.Employee_ids?.includes(row.employee_id) ||
        body.Assignments?.some(
          (p: { Employee_id: number; Job_id: number }) =>
            p.Employee_id === row.employee_id && p.Job_id === row.job_id
        )
      ) {
        row.notification_sent_at = new Date().toISOString()
        notified.add(row.employee_id)
      }
    }
    return json({ notifiedEmployees: notified.size, date: body.Date })
  }
  if (
    method === 'PUT' &&
    path.startsWith('/api/WorkOrder/') &&
    typeof body.equipment_operational === 'boolean'
  ) {
    const order = workOrders.find(
      (w) => w.work_order_id === Number(path.split('/').pop())
    )
    if (!order) return json({}, 404)
    if (body.equipment_operational) downCranes.delete(Number(order.crane_id))
    else downCranes.add(Number(order.crane_id))
    return json({ success: true })
  }
  const dayCrew = /^\/api\/JobEmployee\/job\/(\d+)\/date\/([\d-]+)$/.exec(path)
  if (method === 'PUT' && dayCrew && Array.isArray(body.crew)) {
    const jobId = Number(dayCrew[1])
    const date = dayCrew[2]
    const rows = data['/api/JobEmployee']
    const updated = body.crew.map(
      (seat: { employee_id: number; employee_Type: string }) => {
        const person = data['/api/Employee'].find(
          (p: { employee_id: number }) => p.employee_id === seat.employee_id
        )
        return {
          ...rows[0],
          ...seat,
          job_employee_id: ++nextCrewId,
          job_id: jobId,
          date,
          employee_name_snapshot: person
            ? person.first_name + ' ' + person.last_name
            : '',
        }
      }
    )
    data['/api/JobEmployee'] = rows
      .filter(
        (r: { job_id: number; date: string }) =>
          r.job_id !== jobId || r.date !== date
      )
      .concat(updated)
    return json({ message: 'Crew saved' })
  }
  const dealPath = /^\/api\/Crm\/deals\/(\d+)$/.exec(path)
  if (method === 'PUT' && dealPath) {
    const deal = deals.find((d) => d.salesDeal_id === Number(dealPath[1]))
    if (!deal) return json({}, 404)
    Object.assign(deal, body, { updated_at: new Date().toISOString() })
    return json({ success: true })
  }
  if (method === 'POST' && path === '/api/Crm/deals') {
    const id = Math.max(...deals.map((d) => d.salesDeal_id)) + 1
    deals.unshift({
      ...body,
      salesDeal_id: id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    return json({ salesDealId: id })
  }
  if (method === 'POST' && path.endsWith('/activities')) {
    const list = activities.get(path) ?? []
    list.unshift({
      salesDealActivity_id: list.length + 1,
      kind: body.Kind,
      body: body.Body,
      created_at: new Date().toISOString(),
    })
    activities.set(path, list)
    return json({ success: true })
  }
  if (method === 'PUT' && path.endsWith('/stage')) {
    const deal = deals.find(
      (d) => d.salesDeal_id === Number(path.split('/').at(-2))
    )
    if (deal) deal.stage_id = body.Stage_id
    return json({ success: !!deal })
  }
  return json(
    { message: 'This action is unavailable in the website preview.' },
    403
  )
}
