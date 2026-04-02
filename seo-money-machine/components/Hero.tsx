import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Sparkles, TrendingUp, Users } from 'lucide-react'

interface HeroProps {
  title?: string
  subtitle?: string
  description?: string
  primaryCta?: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
  showStats?: boolean
}

const defaultStats = [
  { label: 'מאמרים שנכתבו', value: '200+' },
  { label: 'קוראים פעילים', value: '5,000+' },
  { label: 'שנות ניסיון', value: '8+' },
]

export function Hero({
  title = 'קידום אתרים שמביא תוצאות אמיתיות',
  subtitle = 'בלוג SEO מוביל בישראל',
  description = 'טיפים מקצועיים, מדריכים מעמיקים וכלים מתקדמים שיעזרו לכם להגיע לעמוד הראשון בגוגל ולהגדיל את התנועה האורגנית לאתר שלכם.',
  primaryCta = { label: 'קרא את המדריכים', href: '/guides' },
  secondaryCta = { label: 'צור קשר', href: '/contact' },
  showStats = true,
}: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-secondary-50 via-white to-primary-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-200 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-accent-200 rounded-full blur-3xl" />
      </div>

      <div className="container-custom relative">
        <div className="py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="text-center lg:text-right space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                <Sparkles className="h-4 w-4" />
                <span>{subtitle}</span>
              </div>

              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold text-secondary-900 leading-tight">
                {title}
              </h1>

              <p className="text-lg lg:text-xl text-secondary-600 max-w-2xl mx-auto lg:mx-0">
                {description}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <Link
                  href={primaryCta.href}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl"
                >
                  {primaryCta.label}
                  <ArrowLeft className="h-5 w-5" />
                </Link>
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-secondary-700 font-semibold rounded-xl border-2 border-secondary-200 hover:border-primary-300 hover:text-primary-600 transition-all"
                >
                  {secondaryCta.label}
                </Link>
              </div>

              {showStats && (
                <div className="flex flex-wrap justify-center lg:justify-start gap-8 pt-8 border-t border-secondary-200 mt-8">
                  {defaultStats.map((stat) => (
                    <div key={stat.label} className="text-center">
                      <div className="text-3xl font-bold text-primary-600">{stat.value}</div>
                      <div className="text-sm text-secondary-500">{stat.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Image/Visual */}
            <div className="relative hidden lg:block">
              <div className="relative z-10">
                <div className="relative bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl p-8 shadow-2xl">
                  {/* Mock Dashboard UI */}
                  <div className="bg-white rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-4 pb-4 border-b border-secondary-100">
                      <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-secondary-900">גידול בתנועה</div>
                        <div className="text-sm text-green-600 font-medium">+127% החודש</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                        <span className="text-sm text-secondary-600">דירוג ממוצע</span>
                        <span className="font-bold text-secondary-900">#3.2</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                        <span className="text-sm text-secondary-600">בקליקים יומיים</span>
                        <span className="font-bold text-secondary-900">1,234</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                        <span className="text-sm text-secondary-600">שיעור המרה</span>
                        <span className="font-bold text-green-600">4.8%</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-secondary-100">
                      <div className="flex items-center gap-2 text-sm text-secondary-500">
                        <Users className="h-4 w-4" />
                        <span>+47 קוראים חדשים השבוע</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-4 -left-4 bg-white rounded-xl shadow-lg p-4 animate-pulse-slow">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="font-bold text-green-600">SEO עובד!</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
