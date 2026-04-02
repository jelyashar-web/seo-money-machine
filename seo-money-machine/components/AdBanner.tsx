import { cn } from '@/lib/utils'

interface AdBannerProps {
  slot: string
  format?: 'horizontal' | 'vertical' | 'square'
  className?: string
}

const dimensions = {
  horizontal: { width: 728, height: 90 },
  vertical: { width: 160, height: 600 },
  square: { width: 300, height: 250 },
}

export function AdBanner({ slot, format = 'horizontal', className }: AdBannerProps) {
  const { width, height } = dimensions[format]

  return (
    <div
      className={cn(
        'bg-secondary-100 border-2 border-dashed border-secondary-300 rounded-lg flex flex-col items-center justify-center overflow-hidden',
        format === 'horizontal' && 'w-full max-w-3xl mx-auto',
        format === 'square' && 'w-full max-w-sm mx-auto',
        format === 'vertical' && 'h-full max-h-screen',
        className
      )}
      style={format === 'vertical' ? { width: 160, minHeight: 600 } : { aspectRatio: `${width}/${height}` }}
    >
      <div className="text-center p-4">
        <p className="text-secondary-500 text-sm font-medium">מיקום פרסומת</p>
        <p className="text-secondary-400 text-xs mt-1">{width} × {height}</p>
        <p className="text-secondary-400 text-xs">{slot}</p>
      </div>
    </div>
  )
}

// Preset ad slots for common positions
export function AdHeader() {
  return (
    <div className="w-full py-4">
      <AdBanner slot="header-ad" format="horizontal" />
    </div>
  )
}

export function AdSidebar() {
  return (
    <div className="sticky top-24">
      <AdBanner slot="sidebar-ad" format="vertical" />
    </div>
  )
}

export function AdInContent() {
  return (
    <div className="my-8">
      <AdBanner slot="in-content-ad" format="square" />
    </div>
  )
}

export function AdBetweenPosts() {
  return (
    <div className="my-6">
      <AdBanner slot="between-posts-ad" format="horizontal" />
    </div>
  )
}

export function AdFooter() {
  return (
    <div className="w-full py-4 mt-8">
      <AdBanner slot="footer-ad" format="horizontal" />
    </div>
  )
}
