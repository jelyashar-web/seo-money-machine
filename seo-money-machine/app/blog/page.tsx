import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PostCard from '@/components/PostCard';
import { createClient } from '@/lib/supabase';

export const metadata: Metadata = {
  title: 'בלוג SEO | כל המאמרים',
  description: 'מאמרים מקיפים על קידום אתרים, SEO טכני, כתיבת תוכן ומחקר מילות מפתח בעברית.',
};

async function getPosts(page: number = 1) {
  const perPage = 12;
  const supabase = createClient();
  const { data: posts, count } = await supabase
    .from('posts')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  return { posts: posts || [], totalPages: Math.ceil((count || 0) / perPage) };
}

interface BlogPageProps {
  searchParams: { page?: string };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const page = parseInt(searchParams.page || '1');
  const { posts, totalPages } = await getPosts(page);

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header />
      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">הבלוג</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              מאמרים מקיפים על קידום אתרים, SEO טכני וכתיבת תוכן
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.length > 0 ? (
              posts.map((post) => <PostCard key={post.id} post={post} />)
            ) : (
              <p className="text-center text-gray-500 col-span-3">לא נמצאו מאמרים</p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center mt-12 gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/blog?page=${p}`}
                  className={`px-4 py-2 rounded ${
                    p === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {p}
                </a>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
