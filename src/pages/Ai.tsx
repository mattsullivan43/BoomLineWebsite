import { Button } from 'konsta/react'
import AiSection from '../components/home/AiSection'
import { useDemo } from '../contexts/DemoContext'

export default function Ai() {
  const { open: openDemo } = useDemo()
  return (
    <>
      <AiSection asPage />
      <section className="relative border-t border-white/5 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-6 text-center sm:px-8">
          <h2 className="text-3xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-white sm:text-5xl">
            See it on your own jobs.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-white/60">
            Bring tomorrow’s schedule to a demo. We will run it through Boomline AI with you, start to finish.
          </p>
          <div className="mt-8 flex justify-center">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
              Book a demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
