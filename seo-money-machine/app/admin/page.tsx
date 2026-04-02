import { createClient } from '@/lib/supabase'
import Link from 'next/link'

// Dashboard stats component
async function getDashboardStats() {
  const supabase = createClient()

  const [
    { count: postsCount },
    { count: publishedCount },
    { count: leadsCount },
    { data: recentPosts },
    { data: trafficData }
  ] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('leads').select('*', { count: 'exact', head: true }),
    supabase.from('posts').select('id, title, status, published_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('traffic_logs').select('page_views').gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
  ])

  const totalViews = trafficData?.reduce((sum, t) => sum + (t.page_views || 0), 0) || 0

  return {
    posts: postsCount || 0,
    published: publishedCount || 0,
    leads: leadsCount || 0,
    views: totalViews,
    recentPosts: recentPosts || []
  }
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats()

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">לוח בקרה</h1>
        <Link
          href="/admin/posts/new"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <span>+</span>
          <span>פוסט חדש</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="סה"כ פוסטים"
          value={stats.posts}
          icon="📝"
          color="bg-blue-500"
        />
        <StatCard
          title="פוסטים פעילים"
          value={stats.published}
          icon="✅"
          color="bg-green-500"
        />
        <StatCard
          title="צפיות החודש"
          value={stats.views.toLocaleString()}
          icon="👁️"
          color="bg-purple-500"
        />
        <StatCard
          title="לידים חדשים"
          value={stats.leads}
          icon="👥"
          color="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Posts */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">פוסטים אחרונים</h2>
          <div className="space-y-3">
            {stats.recentPosts.length > 0 ? (
              stats.recentPosts.map((post: any) => (
                <div key={post.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{post.title}</p>
                    <p className="text-sm text-gray-500">{post.published_at ? new Date(post.published_at).toLocaleDateString('he-IL') : 'טיוטה'}</p>
                  </div>
                  <StatusBadge status={post.status} />
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">אין פוסטים עדיין</p>
            )}
          </div>
          <Link
            href="/admin/posts"
            className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium block"
          >
            צפה בכל הפוסטים ←
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">פעולות מהירות</h2>
          <div className="space-y-3">
            <QuickActionButton
              href="/admin/posts/new"
              icon="✍️"
              title="כתיבת פוסט חדש"
              description="כתוב ידנית או השתמש ב-AI"
            />
            <QuickActionButton
              href="/admin/posts/new?ai=true"
              icon="🤖"
              title="יצירת תוכן עם AI"
              description="הזן נושא וה-AI יכתוב בשבילך"
            />
            <QuickActionButton
              href="/admin/media"
              icon="📸"
              title="העלאת מדיה"
              description="תמונות וקבצים"
            />
            <QuickActionButton
              href="/admin/analytics"
              icon="📊"
              title="צפייה בסטטיסטיקות"
              description="נתוני תנועה והכנסות"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Component: Stat Card
function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`${color} text-white w-12 h-12 rounded-lg flex items-center justify-center text-xl`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

// Component: Status Badge
function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    published: 'bg-green-100 text-green-800',
    draft: 'bg-gray-100 text-gray-800',
    review: 'bg-yellow-100 text-yellow-800',
    scheduled: 'bg-blue-100 text-blue-800'
  }

  const labels: Record<string, string> = {
    published: 'פורסם',
    draft: 'טיוטה',
    review: 'בבדיקה',
    scheduled: 'מתוזמן'
  }

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[status] || colors.draft}`}>
      {labels[status] || status}
    </span>
  )
}

// Component: Quick Action Button
function QuickActionButton({ href, icon, title, description }: { href: string; icon: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
    >
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </Link>
  )
}
