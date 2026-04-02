---
task: Build Hebrew RTL SEO Blog frontend system
slug: 20260402-rtl-seo-blog-system
effort: comprehensive
phase: build
updated: 2026-04-02T00:03:00Z
progress: 0/85
mode: interactive
started: 2026-04-02T00:00:00Z
updated: 2026-04-02T00:00:00Z
---

## Context

Building a complete Hebrew RTL SEO Blog System frontend using Next.js 15, React 19, TypeScript, and Tailwind CSS. The system must support Hebrew language with proper RTL (right-to-left) text direction, mobile responsive design, and include components for blog posts, navigation, advertising, and lead capture.

### Risks
- RTL layout issues with third-party components
- Hebrew font rendering across browsers
- Mobile responsiveness complexity with RTL
- State management for forms and pagination

## Criteria

### Configuration Files (ISC-1 to ISC-5)
- [ ] ISC-1: next.config.js exists with output: 'standalone' and images config
- [ ] ISC-2: tailwind.config.ts exists with RTL plugin and custom Hebrew fonts
- [ ] ISC-3: tsconfig.json exists with proper Next.js TypeScript settings
- [ ] ISC-4: package.json exists with all required dependencies listed
- [ ] ISC-5: app/globals.css exists with Tailwind imports and RTL utilities

### Layout and Utilities (ISC-6 to ISC-8)
- [ ] ISC-6: app/layout.tsx exists with dir="rtl" and lang="he"
- [ ] ISC-7: lib/utils.ts exists with cn() helper function
- [ ] ISC-8: components/RTLWrapper.tsx exists for RTL context

### Navigation Components (ISC-9 to ISC-11)
- [ ] ISC-9: components/Header.tsx exists with mobile hamburger menu
- [ ] ISC-10: components/Footer.tsx exists with site links and copyright
- [ ] ISC-11: components/WhatsAppButton.tsx exists as floating action button

### Content Components (ISC-12 to ISC-17)
- [ ] ISC-12: components/Hero.tsx exists with CTA and responsive image
- [ ] ISC-13: components/PostCard.tsx exists with thumbnail, title, excerpt
- [ ] ISC-14: components/PostCard.tsx includes reading time estimate
- [ ] ISC-15: components/PostCard.tsx includes category badge
- [ ] ISC-16: components/AdBanner.tsx exists with placeholder slots
- [ ] ISC-17: components/BacklinkCard.tsx exists for marketplace listings

### Form Components (ISC-18 to ISC-20)
- [ ] ISC-18: components/LeadForm.tsx exists with name, email, message fields
- [ ] ISC-19: components/LeadForm.tsx includes form validation
- [ ] ISC-20: components/LeadForm.tsx includes submit loading state

### Page Routes (ISC-21 to ISC-40)
- [ ] ISC-21: app/page.tsx exists with Hero and featured posts
- [ ] ISC-22: app/blog/page.tsx exists with post grid layout
- [ ] ISC-23: app/blog/page.tsx includes pagination component
- [ ] ISC-24: app/blog/[slug]/page.tsx exists for single posts
- [ ] ISC-25: app/blog/[slug]/page.tsx includes MDX rendering
- [ ] ISC-26: app/blog/[slug]/page.tsx includes social share buttons
- [ ] ISC-27: app/guides/page.tsx exists for pillar content index
- [ ] ISC-28: app/guides/[slug]/page.tsx exists for guide detail
- [ ] ISC-29: app/tools/page.tsx exists for SEO tools listing
- [ ] ISC-30: app/about/page.tsx exists with company info
- [ ] ISC-31: app/contact/page.tsx exists with contact form
- [ ] ISC-32: app/advertise/page.tsx exists for backlinks marketplace
- [ ] ISC-33: app/advertise/page.tsx includes pricing tiers
- [ ] ISC-34: All pages include proper metadata exports
- [ ] ISC-35: All pages handle loading states
- [ ] ISC-36: All pages handle error states
- [ ] ISC-37: All pages are mobile responsive
- [ ] ISC-38: All pages support RTL text direction
- [ ] ISC-39: All pages have proper Hebrew text alignment
- [ ] ISC-40: All pages include Header and Footer

### Type Safety (ISC-41 to ISC-45)
- [ ] ISC-41: TypeScript types defined for BlogPost
- [ ] ISC-42: TypeScript types defined for Guide
- [ ] ISC-43: TypeScript types defined for BacklinkListing
- [ ] ISC-44: All components have proper prop types
- [ ] ISC-45: No TypeScript errors in any file

### Styling (ISC-46 to ISC-55)
- [ ] ISC-46: All components use Tailwind classes
- [ ] ISC-47: Custom color palette defined in tailwind.config.ts
- [ ] ISC-48: Hebrew font family configured
- [ ] ISC-49: Mobile breakpoints handled properly
- [ ] ISC-50: Tablet breakpoints handled properly
- [ ] ISC-51: Desktop breakpoints handled properly
- [ ] ISC-52: Hover states defined for interactive elements
- [ ] ISC-53: Focus states defined for accessibility
- [ ] ISC-54: Active states defined for buttons
- [ ] ISC-55: Loading skeletons or spinners present

### SEO Integration (ISC-56 to ISC-60)
- [ ] ISC-56: Metadata exports include title and description
- [ ] ISC-57: Metadata exports include OpenGraph tags
- [ ] ISC-58: Metadata exports include Twitter cards
- [ ] ISC-59: Canonical URLs configured
- [ ] ISC-60: JSON-LD structured data included

### Performance (ISC-61 to ISC-65)
- [ ] ISC-61: Next.js Image component used for all images
- [ ] ISC-62: Images have proper width and height attributes
- [ ] ISC-63: Components use React.lazy where appropriate
- [ ] ISC-64: Static export configuration working
- [ ] ISC-65: Bundle size optimized

### Error Handling (ISC-66 to ISC-70)
- [ ] ISC-66: error.tsx exists for error boundaries
- [ ] ISC-67: loading.tsx exists for loading states
- [ ] ISC-68: not-found.tsx exists for 404 pages
- [ ] ISC-69: Global error.tsx in app root
- [ ] ISC-70: Error messages in Hebrew

### Integration (ISC-71 to ISC-75)
- [ ] ISC-71: WhatsApp button links to correct number
- [ ] ISC-72: AdSense placeholder slots positioned
- [ ] ISC-73: Social share links functional
- [ ] ISC-74: Navigation links work correctly
- [ ] ISC-75: External links open in new tab

### Quality (ISC-76 to ISC-85)
- [ ] ISC-76: No console errors on page load
- [ ] ISC-77: No hydration mismatches
- [ ] ISC-78: All interactive elements accessible
- [ ] ISC-79: Proper ARIA labels on components
- [ ] ISC-80: Color contrast meets WCAG standards
- [ ] ISC-81: Forms have proper labels
- [ ] ISC-82: Buttons have visible focus rings
- [ ] ISC-83: Text remains readable at 200% zoom
- [ ] ISC-84: No horizontal scroll on mobile
- [ ] ISC-85: All files committed and ready

## Decisions

## Verification

