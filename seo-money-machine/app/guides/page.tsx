import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'מדריכים מקצועיים | SEO',
  description: 'מדריכי עומק מקיפים בנושאי SEO טכני, תוכן וקידום אתרים.',
};

const guides = [
  {
    id: '1',
    title: 'מדריך SEO למתחילים',
    slug: 'seo-beginners',
    description: 'כל מה שצריך לדעת כדי להתחיל עם קידום אתרים.',
    icon: '📚',
    color: 'bg-blue-50 border-blue-200',
  },
  {
    id: '2',
    title: 'SEO טכני מתקדם',
    slug: 'technical-seo',
    description: 'Core Web Vitals, סכמה, קאנוניקליזציה ועוד.',
    icon: '⚙️',
    color: 'bg-green-50 border-green-200',
  },
  {
    id: '3',
    title: 'מחקר מילות מפתח',
    slug: 'keyword-research',
    description: 'איך למצוא מילות מפתח רווחיות עם תחרות נמוכה.',
    icon: '🔍',
    color: 'bg-purple-50 border-purple-200',
  },
];

export default function GuidesPage() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header />
      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">מדריכים מקצועיים</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              תוכן עומק מקיף שילמד אתכם כל מה שצריך לדעת על SEO
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {guides.map((guide) => (
              <a
                key={guide.id}
                href={`/guides/${guide.slug}`}
                className={`block p-8 rounded-2xl border-2 ${guide.color} hover:shadow-lg transition-shadow`}
              >
                <div className="text-4xl mb-4">{guide.icon}</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{guide.title}</h2>
                <p className="text-gray-600">{guide.description}</p>
              </a>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
