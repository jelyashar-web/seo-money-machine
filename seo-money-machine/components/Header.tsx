'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, ChevronDown, Search, TrendingUp, BookOpen, Wrench, Users, Mail, ShoppingCart } from 'lucide-react'

const navItems = [
  { label: 'בית', href: '/', icon: null },
  { label: 'בלוג', href: '/blog', icon: BookOpen },
  { label: 'מדריכים', href: '/guides', icon: TrendingUp },
  { label: 'כלים', href: '/tools', icon: Wrench },
  { label: 'אודות', href: '/about', icon: Users },
  { label: 'צור קשר', href: '/contact', icon: Mail },
  { label: 'פרסום', href: '/advertise', icon: ShoppingCart },
]

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-secondary-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold text-xl shadow-md group-hover:shadow-lg transition-shadow">
              S
            </div>
            <span className="hidden sm:inline text-lg font-bold text-secondary-900">
              מכונת הכסף של SEO
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2 text-sm font-medium text-secondary-700 hover:text-primary-600 rounded-lg hover:bg-secondary-50 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="hidden sm:flex p-2 text-secondary-600 hover:text-primary-600 rounded-lg hover:bg-secondary-50 transition-colors"
              aria-label="חיפוש"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* CTA Button */}
            <Link
              href="/contact"
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
            >
              התחל עכשיו
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-secondary-600 hover:text-secondary-900 rounded-lg hover:bg-secondary-100 transition-colors"
              aria-label={isMobileMenuOpen ? 'סגור תפריט' : 'פתח תפריט'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-secondary-200 py-4 animate-fade-in">
            <div className="relative max-w-2xl mx-auto">
              <input
                type="search"
                placeholder="חפש מאמרים, מדריכים, כלים..."
                className="w-full px-4 py-3 pr-12 rounded-lg border border-secondary-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none"
                autoFocus
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-400" />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-secondary-200 bg-white animate-slide-up">
          <nav className="container-custom py-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-secondary-700 hover:text-primary-600 hover:bg-secondary-50 rounded-lg transition-colors"
              >
                {item.icon && <item.icon className="h-5 w-5" />}
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="pt-4 border-t border-secondary-200 mt-4">
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex w-full items-center justify-center px-4 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                התחל עכשיו
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
