import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'פרסמו אצלנו | רכשו לינקים',
  description: 'רכשו לינקים איכותיים מאתרי SEO מובילים. הגבירו את ה-DR שלכם.',
};

export default function AdvertisePage() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Header />
      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">פרסמו אצלנו</h1>
            <p className="text-lg text-gray-600">
              רכשו לינקים איכותיים וקבלו תנועה וסמכות לעסק שלכם
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <h2 className="text-2xl font-bold mb-4">לינק בסיסי</h2>
              <p className="text-3xl font-bold text-blue-600 mb-4">₪150</p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>✓ לינק DoFollow</li>
                <li>✓ מאמר תמציתי</li>
                <li>✓ תקופת אחריות 6 חודשים</li>
              </ul>
              <button className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                בחר
              </button>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm border-2 border-blue-500">
              <div className="text-center text-sm text-blue-600 font-medium mb-2">מומלץ</div>
              <h2 className="text-2xl font-bold mb-4">לינק פרימיום</h2>
              <p className="text-3xl font-bold text-blue-600 mb-4">₪350</p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>✓ לינק DoFollow</li>
                <li>✓ מאמר מקיף (1000+ מילים)</li>
                <li>✓ תקופת אחריות שנה</li>
                <li>✓ שתי תמונות ייחודיות</li>
              </ul>
              <button className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                בחר
              </button>
            </div>
          </div>

          <form className="bg-white p-8 rounded-xl shadow-sm">
            <h2 className="text-2xl font-bold mb-6">הזמינו עכשיו</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">אתר לקישור</label>
                <input type="url" className="w-full rounded-md border-gray-300" placeholder="https://example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">טקסט קישור</label>
                <input type="text" className="w-full rounded-md border-gray-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">אימייל</label>
                <input type="email" className="w-full rounded-md border-gray-300" />
              </div>
              <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-md hover:bg-green-700">
                שלח הזמנה
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
