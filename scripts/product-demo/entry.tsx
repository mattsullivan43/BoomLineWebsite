import './fixtures'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ConfirmDeleteProvider } from '@/components/ConfirmDeleteProvider'
import { applyBrandColor } from '@/lib/brandTheme'
import Sales from '@/pages/Crm'
import WorkOrders from '@/pages/WorkOrders'
import Dispatch from '@/pages/DailyDispatch'
import { runTour } from './tour'

const pane = location.hash.slice(1)
applyBrandColor('#ffb800')
document.documentElement.style.setProperty('--primary-foreground', '195 14% 8%')
document.documentElement.style.setProperty('--cta-foreground', '195 14% 8%')
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
})
createRoot(document.getElementById('root')!).render(
  <MemoryRouter
    initialEntries={[
      pane === 'sales'
        ? '/crm'
        : pane === 'workorders'
        ? '/workorders'
        : '/daynotes',
    ]}
  >
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <ConfirmDeleteProvider>
          {pane === 'sales' ? (
            <Sales />
          ) : pane === 'workorders' ? (
            <WorkOrders />
          ) : (
            <Dispatch />
          )}
        </ConfirmDeleteProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </MemoryRouter>
)
runTour(pane)
