'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function NewPostPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const useAI = searchParams.get('ai') === 'true'

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form states
  const [title, setTitle] = useState('')
  const [keywords, setKeywords] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [status, setStatus] = useState('draft')

  // AI generation states
  const [aiTitle, setAiTitle] = useState('')
  const [aiKeywords, setAiKeywords] = useState('')
  const [aiTone, setAiTone] = useState('educational')
  const [generating, setGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState<any>(null)

  async function handleAIGenerate(e: React.FormEvent) {
    e.preventDefault()
    setGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: aiTitle,
          keywords: aiKeywords.split(',').map((k) => k.trim()),
          tone: aiTone,
          wordCount: 1000
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to generate')
      }

      const data = await response.json()
      setGeneratedContent(data.data)

      // Fill form with generated content
      setTitle(data.data.title)
      setContent(data.data.content)
      setExcerpt(data.data.metaDescription)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/cms/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          excerpt,
          status,
          slug: title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u0590-\u05fe-]/g, '')
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save')
      }

      router.push('/admin/posts')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/posts" className="text-gray-600 hover:text-gray-900">
          ← חזרה
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          {useAI ? '✨ יצירת תוכן עם AI' : '📝 פוסט חדש'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Generation Panel */}
        {useAI && (
          <div className="lg:col-span-3 bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
            <h2 className="text-lg font-bold text-purple-900 mb-4">הגדרות יצירת AI</h2>
            <form onSubmit={handleAIGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-purple-900 mb-1">נושא</label>
                <input
                  type="text"
                  value={aiTitle}
                  onChange={(e) => setAiTitle(e.target.value)}
                  placeholder="לדוג׳: מדריך SEO למתחילים"
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-purple-900 mb-1">מילות מפתח (מופרדות בפסיקים)</label>
                <input
                  type="text"
                  value={aiKeywords}
                  onChange={(e) => setAiKeywords(e.target.value)}
                  placeholder="SEO, קידום אתרים, מדריך"
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div className="md:col-span-1"
003e
                <label className="block text-sm font-medium text-purple-900 mb-1">טון</label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="educational">חינוכי</option>
                  <option value="professional">מקצועי</option>
                  <option value="casual">שיחתי</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={generating}
                  className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {generating ? '🤔 יוצר תוכן...' : '✨ צור תוכן עם AI'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Main Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">כותרת</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">תוכן (Markdown)</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={15}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">תקציר (Meta Description)</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
                maxLength={160}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="תקציר קצר שיופיע בתוצאות חיפוש..."
              />
              <p className="text-sm text-gray-500 mt-1">{excerpt.length}/160 תווים</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">סטטוס</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">טיוטה</option>
                <option value="review">בבדיקה</option>
                <option value="published">פרסם מיד</option>
              </select>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'שומר...' : 'שמור פוסט'}
              </button>
              <Link
                href="/admin/posts"
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
              >
                בטל
              </Link>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <div className="space-y-6"
003e
          {/* SEO Preview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-gray-900 mb-4">תצוגה מקדימה בחיפוש</h3>
            <div className="border rounded p-4">
              <p className="text-blue-600 text-lg hover:underline cursor-pointer truncate">
                {title || 'כותרת הפוסט'}
              </p>
              <p className="text-green-700 text-sm">
                seomoneymachine.co.il › blog › {title.toLowerCase().replace(/\s+/g, '-') || 'slug'}
              </p>
              <p className="text-gray-600 text-sm mt-1">
                {excerpt || 'תקציר שיוצג בתוצאות החיפוש...'}
              </p>
            </div>
          </div>

          {/* AI Info */}
          {generatedContent && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-bold text-green-900 mb-4">✅ תוכן נוצר בהצלחה</h3>
              <div className="space-y-2 text-sm text-green-800">
                <p><strong>מילים:</strong> {generatedContent.readingTime * 200} בערך</p>
                <p><strong>זמן קריאה:</strong> {generatedContent.readingTime} דקות</p>
                <p><strong>שאלות תשובות:</strong> {generatedContent.faq?.length || 0}</p>
                <p><strong>מודל:</strong> {generatedContent.modelUsed || 'kimi-k2.5'}</p>
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="font-bold text-yellow-900 mb-2">💡 טיפים</h3>
            <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
              <li>השתמש בכותרת H1 אחת בלבד</li>
              <li>הוסף תקציר עד 160 תווים</li>
              <li>כלול מילות מפתח בטבעיות</li>
              <li>הוסף קישורים פנימיים</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
