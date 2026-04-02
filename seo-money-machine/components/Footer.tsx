import Link from 'next/link'
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Youtube, Instagram, ArrowUp } from 'lucide-react'

const footerLinks = {
  services: [
    { label: 'בלוג SEO', href: '/blog' },
    { label: 'מדריכים מקצועיים', href: '/guides' },
    { label: 'כלים לקידום', href: '/tools' },
    { label: 'שירותי פרסום', href: '/advertise' },
  ],
  company: [
    { label: 'אודות', href: '/about' },
    { label: 'צור קשר', href: '/contact' },
    { label: 'מדיניות פרטיות', href: '/privacy' },
    { label: 'תנאי שימוש', href: '/terms' },
  ],
  resources: [
    { label: 'SEO Basics', href: '/guides/seo-basics' },
    { label: 'Local SEO', href: '/guides/local-seo' },
    { label: 'Link Building', href: '/guides/link-building' },
    { label: 'Content Strategy', href: '/guides/content-strategy' },
  ],
}

const socialLinks = [
  { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
  { label: 'Twitter', href: 'https://twitter.com', icon: Twitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
]

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-secondary-900 text-white">
      <div className="container-custom py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold text-xl">
                S
              </div>
              <span className="text-lg font-bold">מכונת הכסף של SEO</span>
            </div>
            <p className="text-secondary-400 text-sm leading-relaxed">
              הבלוג המוביל בישראל לקידום אתרים, SEO ושיווק דיגיטלי. קבלו טיפים מקצועיים ומדריכים שיעזרו לכם להגיע לתוצאות מעולות בגוגל.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-secondary-400 hover:text-white hover:bg-secondary-800 rounded-lg transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-lg mb-4">שירותים</h3>
            <ul className="space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-secondary-400 hover:text-white transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-bold text-lg mb-4">חברה</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-secondary-400 hover:text-white transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">צור קשר</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-secondary-400 text-sm">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:info@seomoneymachine.co.il" className="hover:text-white transition-colors">
                  info@seomoneymachine.co.il
                </a>
              </li>
              <li className="flex items-center gap-3 text-secondary-400 text-sm">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href="tel:+972501234567" className="hover:text-white transition-colors ltr">
                  050-123-4567
                </a>
              </li>
              <li className="flex items-start gap-3 text-secondary-400 text-sm">
                <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>רחוב הרצל 123, תל אביב</span>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <h4 className="font-medium text-sm mb-2">הירשם לניוזלטר</h4>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="האימייל שלך"
                  className="flex-1 px-3 py-2 bg-secondary-800 border border-secondary-700 rounded-lg text-sm placeholder:text-secondary-500 focus:border-primary-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                >
                  שלח
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-secondary-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-secondary-500 text-sm">
            © {currentYear} מכונת הכסף של SEO. כל הזכויות שמורות.
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 px-4 py-2 text-sm text-secondary-400 hover:text-white hover:bg-secondary-800 rounded-lg transition-colors"
          >
            <span>חזור למעלה</span>
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  )
}
