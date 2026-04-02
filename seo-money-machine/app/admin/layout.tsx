import { createClient } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// Admin navigation items
const navItems = [
  { href: '/admin', label: 'לוח בקרה', icon: '📊' },
  { href: '/admin/posts', label: 'פוסטים', icon: '📝' },
  { href: '/admin/media', label: 'מדיה', icon: '📸' },
  { href: '/admin/analytics', label: 'אנליטיקס', icon: '📈' },
  { href: '/admin/backlinks', label: 'באקלינקים', icon: '🔗' },
  { href: '/admin/leads', label: 'לידים', icon: '👥' },
  { href: '/admin/settings', label: 'הגדרות', icon: '⚙️' },
]

async function checkAdminAuth() {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  // Check if user is admin
  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (!user || !['admin', 'editor'].includes(user.role)) {
    redirect('/')
  }

  return session
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await checkAdminAuth()

  return (
    <div className="min-h-screen bg-gray-100" dir="rtl">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg min-h-screen">
          <div className="p-6 border-b">
            <h1 className="text-xl font-bold text-gray-800">מערכת ניהול</h1>
            <p className="text-sm text-gray-500">SEO Money Machine</p>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="absolute bottom-0 w-64 p-4 border-t">
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <span>←</span>
              <span>חזרה לאתר</span>
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
