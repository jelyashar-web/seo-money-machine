import { createClient } from '@/lib/supabase'
import Link from 'next/link'

async function getPosts(status?: string) {
  const supabase = createClient()
  let query = supabase
    .from('posts')
    .select('id, title, slug, status, published_at, view_count, author_id')
    .order('created_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query
  return data || []
}

export default async function PostsPage({
  searchParams
}: {
  searchParams: { status?: string }
}) {
  const posts = await getPosts(searchParams.status)

  const statusFilters = [
    { value: '', label: 'הכל', count: null },
    { value: 'published', label: 'פורסמו', count: null },
    { value: 'draft', label: 'טיוטות', count: null },
    { value: 'review', label: 'בבדיקה', count: null },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">פוסטים</h1>
          <p className="text-gray-500 mt-1">ניהול תוכן הבלוג</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/posts/new?ai=true"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            ✨ צור עם AI
          </Link>
          <Link
            href="/admin/posts/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"

            📝 פוסט חדש
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <div className="flex">
            {statusFilters.map((filter) => (
              <Link
                key={filter.value}
                href={filter.value ? `/admin/posts?status=${filter.value}` : '/admin/posts'}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  searchParams.status === filter.value || (!searchParams.status && !filter.value)
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {filter.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {posts.length > 0 ? (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">כותרת</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">סטטוס</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">צפיות</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">תאריך</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {posts.map((post: any) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{post.title}</p>
                      <p className="text-sm text-gray-500">/{post.slug}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {post.view_count?.toLocaleString() || 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString('he-IL')
                      : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-blue-600 hover:text-blue-900 text-sm"
                      >
                        ערוך
                      </Link>
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="text-gray-600 hover:text-gray-900 text-sm"
                      >
                        צפה
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">אין פוסטים עדיין</p>
            <Link
              href="/admin/posts/new"
              className="text-blue-600 hover:text-blue-800 font-medium"

              צור את הפוסט הראשון
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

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
    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors[status] || colors.draft}`}>
      {labels[status] || status}
    </span>
  )
}
