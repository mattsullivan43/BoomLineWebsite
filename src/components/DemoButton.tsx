import { Button } from 'konsta/react'
import type { MouseEvent, ReactNode } from 'react'
import { useDemo } from '../contexts/DemoContext'
import { isPlainClick } from '../isPlainClick'

// "Book a demo" as a real link. Crawlers and visitors without JavaScript get
// the /demo page; with JavaScript a click opens the booking modal in place.
// Same Konsta Button and "booking-action" class as the other booking buttons,
// so it looks identical.
export default function DemoButton({ children = 'Book a demo' }: { children?: ReactNode }) {
  const { open: openDemo } = useDemo()
  return (
    <Button
      href="/demo"
      inline
      rounded
      className="booking-action"
      onClick={(e: MouseEvent) => {
        if (!isPlainClick(e)) return
        e.preventDefault()
        openDemo()
      }}
    >
      {children}
    </Button>
  )
}
