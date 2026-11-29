import { useState } from 'react'

const control = 'min-h-11 rounded-md px-3 py-2 text-left text-sm hover:bg-white/10 aria-pressed:bg-white/10 aria-pressed:text-[var(--color-yellow)]'

const orders = [
  { id: 104, title: 'Repair hydraulic leak', asset: 'Crane 12', priority: 'High', issue: 'Fluid visible at the outrigger cylinder seal.', operational: false },
  { id: 105, title: 'Replace cab work light', asset: 'Crane 08', priority: 'Normal', issue: 'Rear cab work light failed during the daily inspection.', operational: true },
]

export function WorkOrdersDemo() {
  const [selected, setSelected] = useState(0)
  const [operational, setOperational] = useState(orders.map(order => order.operational))
  const order = orders[selected]
  return (
    <section aria-label="Work orders preview" className="space-y-4">
      <h3 className="text-xl font-semibold">Work Orders</h3>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="flex flex-col gap-1">
          {orders.map((item,i) => <button key={item.id} className={control} aria-pressed={selected === i} onClick={() => setSelected(i)}><span className="block text-xs text-white/65">#{item.id} · {item.asset}</span>{item.title}</button>)}
        </div>
        <div className="min-w-0 rounded-md border border-white/15 p-4">
          <p className="text-sm text-white/70">#{order.id} · Open · {order.priority}</p>
          <h4 className="mt-1 text-lg font-semibold">{order.title}</h4>
          <p className="text-sm text-white/65">{order.asset}</p>
          <h5 className="mt-4 font-medium">What needs fixing</h5>
          <p className="text-sm text-white/75">{order.issue}</p>
          <label className="mt-3 flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={operational[selected]} onChange={event => setOperational(operational.map((v,i) => i === selected ? event.target.checked : v))} />Crane is still operational</label>
        </div>
      </div>
    </section>
  )
}
