import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'אודות | מכונת הכסף של SEO',
  description: 'למדו עוד על הצוות והחזון שלנו.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header />
      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">אודותינו</h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-8">
            אנחנו צוות של מקדמי אתרים, כותבים ומפתחים שמשתף ידע מקצועי בעברית.
            המטרה שלנו היא לעזור לעסקים ולאנשים פרטיים להגיע לתוצאות מעולות בגוגל.
          </p>
          <p className="text-lg text-gray-600 leading-relaxed">
            באמצעות AI וכלים מתקדמים, אנחנו יוצרים תוכן איכותי שמדורג גבוה
            ומושך תנועה אורגנית.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
