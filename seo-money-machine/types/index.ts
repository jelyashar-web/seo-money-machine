export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  featured_image: string
  category: string
  tags: string[]
  author: Author
  published_at: string
  updated_at: string
  reading_time: number
  meta_title?: string
  meta_description?: string
  status: 'draft' | 'published' | 'archived'
}

export interface Author {
  id: string
  name: string
  avatar: string
  bio?: string
  role: string
}

export interface Guide {
  id: string
  slug: string
  title: string
  description: string
  content: string
  featured_image: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimated_time: string
  steps: GuideStep[]
  tools: string[]
  published_at: string
  updated_at: string
}

export interface GuideStep {
  number: number
  title: string
  content: string
  image?: string
}

export interface BacklinkListing {
  id: string
  domain: string
  domain_author: number
  price: number
  currency: 'ILS' | 'USD'
  category: string
  description: string
  traffic_estimate: string
  available_spots: number
  total_spots: number
  requirements: string[]
  example_url: string
  status: 'available' | 'reserved' | 'sold'
  created_at: string
}

export interface SEOTool {
  id: string
  name: string
  description: string
  icon: string
  slug: string
  is_featured: boolean
  usage_count: number
}

export interface LeadFormData {
  name: string
  email: string
  phone?: string
  message: string
  source: string
}

export interface NavItem {
  label: string
  href: string
  children?: NavItem[]
}

export interface SocialLink {
  platform: string
  url: string
  icon: string
}

export interface PaginationData {
  current_page: number
  total_pages: number
  total_items: number
  items_per_page: number
}

export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
}

export interface AdSlot {
  id: string
  name: string
  size: string
  position: string
}
