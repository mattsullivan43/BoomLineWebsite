import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

type DemoCtx = {
  open: () => void
}

// Every "Book a demo" goes to the /demo page: details first, then a time.
const Ctx = createContext<DemoCtx>({ open: () => {} })

// eslint-disable-next-line react-refresh/only-export-components
export function useDemo() {
  return useContext(Ctx)
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const value = useMemo(() => ({ open: () => navigate('/demo') }), [navigate])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
