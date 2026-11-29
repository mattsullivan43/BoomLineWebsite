import { useEffect, useRef } from 'react'

export default function ProductBoardDemo({
  kind,
  playing,
  onInteract,
}: {
  kind: 'sales' | 'dispatch' | 'workorders'
  playing: boolean
  onInteract: () => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const sync = () =>
      frame.current?.contentWindow?.postMessage(
        { type: 'boomline-tour', play: playing },
        '*'
      )
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return
      if (event.data === 'boomline-ready') sync()
      if (event.data === 'boomline-manual') onInteract()
    }
    window.addEventListener('message', receive)
    sync()
    return () => window.removeEventListener('message', receive)
  }, [playing, onInteract])
  return (
    <iframe
      ref={frame}
      loading="lazy"
      sandbox="allow-scripts"
      title={
        kind === 'sales'
          ? 'Boomline Sales walkthrough'
          : kind === 'workorders'
          ? 'Boomline Work Orders walkthrough'
          : 'Boomline Daily Dispatch walkthrough'
      }
      src={'/product-demo/index.html#' + kind}
      className="block h-[min(72svh,38rem)] min-h-72 w-full rounded-lg border border-white/10 bg-[var(--color-bg)]"
    />
  )
}
