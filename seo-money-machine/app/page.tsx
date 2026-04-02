import { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Hero from '@/components/Hero'
import PostCard from '@/components/PostCard'
import { createClient } from '@/lib/supabase'

export const metadata: Metadata = {
  title: 'מכונת הכסף של SEO | בלוג SEO מוביל בישראל',
  description: 'בלוג SEO מוביל בעברית עם מדריכים מקצועיים, כלים לקידום אתרים, וטיפים למקדמי אתרים. למדו איך להגיע לתוצאות מעולות בגוגל.',
}

async function getFeaturedPosts() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(6)
  return posts || []
}

export default async function Home() {
  const posts = await getFeaturedPosts()

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header />

      <main>
        <Hero />

        {/* Featured Posts Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                מאמרים אחרונים
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                תוכן איכותי ללמידה והתפתחות מקצועית בעולם ה-SEO
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                // Fallback content when no posts exist
                <>
                  <PostCard post={{
                    id: '1',
                    title: 'מדריך מקיף לקידום אתרים ב-2025',
                    slug: 'seo-guide-2025',
                    excerpt: 'כל מה שצריך לדעת על SEO בשנה הנוכחית - טרנדים, טכניקות וכלים מובילים.',
                    featured_image: '/images/seo-guide.jpg',
                    published_at: new Date().toISOString(),
                    reading_time_minutes: 12,
                  }} />
                  <PostCard post={{
                    id: '2',
                    title: 'איך לכתוב תוכן שמדורג גבוה בגוגל',
                    slug: 'content-writing-seo',
                    excerpt: 'טכניקות כתיבה מתקדמות שיעזרו לכם ליצור תוכן איכותי שמושך תנועה אורגנית.',
                    featured_image: '/images/content-writing.jpg',
                    published_at: new Date().toISOString(),
                    reading_time_minutes: 8,
                  }} />
                  <PostCard post={{
                    id: '3',
                    title: 'מחקר מילות מפתח בצורה נכונה',
                    slug: 'keyword-research-guide',
                    excerpt: 'למדו איך למצוא מילות מפתח עם נפח חיפוש גבוה ותחרות נמוכה.',
                    featured_image: '/images/keywords.jpg',
                    published_at: new Date().toISOString(),
                    reading_time_minutes: 10,
                  }} />
                </>
              )}
            </div>

            <div className="text-center mt-12">
              <a
                href="/blog"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                כל המאמרים
                <svg className="mr-2 -ml-1 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* Guides Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                מדריכים מקצועיים
              </h2>
              <p className="text-lg text-gray-600">
                תוכן עומק מקיף על נושאים מרכזיים ב-SEO
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  מדריך SEO למתחילים
                </h3>
                <p className="text-gray-600 mb-6">
                  למדו את היסודות של קידום אתרים - מאיפה להתחיל ואיך לבנות אסטרטגיה שעובדת.
                </p>
                <a href="/guides/seo-beginners" className="text-blue-600 font-medium hover:text-blue-800">
                  קראו את המדריך ←
                </a>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  SEO טכני מתקדם
                </h3>
                <p className="text-gray-600 mb-6">
                  סקירה מעמיקה של Core Web Vitals, סכמה, קאנוניקליזציה ועוד.
                </p>
                <a href="/guides/technical-seo" className="text-green-600 font-medium hover:text-green-800">
                  קראו את המדריך ←
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-blue-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              רוצים ללמוד עוד על SEO?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              הצטרפו לניוזלטר שלנו וקבלו טיפים, מדריכים ועדכונים ישירות למייל.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="האימייל שלכם"
                className="flex-1 px-6 py-3 rounded-lg text-right"
                dir="rtl"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
              >
                הרשמה
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
