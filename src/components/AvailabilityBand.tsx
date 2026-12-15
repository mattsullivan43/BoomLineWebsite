import { List, ListItem } from 'konsta/react'
import { Apple, Globe, Smartphone } from 'lucide-react'

const destinations = [
  { title: 'App Store', subtitle: 'Download on the', icon: Apple, href: 'https://apps.apple.com/us/app/boomline/id6764630978', label: 'Download Boomline on the App Store' },
  { title: 'Get the Android app', subtitle: 'Send us your email and we’ll set you up on Android.', icon: Smartphone, href: 'mailto:support@boomline.app?subject=Android%20access%20request', label: 'Get the Android app' },
  { title: 'boomline.app', subtitle: 'Use on the web', icon: Globe, href: 'https://boomline.app', label: 'Open Boomline web app' },
]

export default function AvailabilityBand() {
  return (
    <section aria-label="Ways to access Boomline" className="border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 sm:px-8 md:grid-cols-2 md:items-center">
        <h2 className="text-3xl font-semibold tracking-tight">Use Boomline on your device.</h2>
        <List inset strong>
          {destinations.map(({ title, subtitle, icon: Icon, href, label }) => (
            <ListItem key={href} link href={href} linkProps={{ 'aria-label': label, ...(href.startsWith('https:') ? {target: '_blank', rel: 'noopener noreferrer'} : {}) }}
              title={title} header={subtitle} media={<Icon size={22} className="text-[var(--color-yellow)]" />} />
          ))}
        </List>
      </div>
    </section>
  )
}
