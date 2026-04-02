-- Hebrew RTL SEO Blog System - Supabase Schema
-- Complete database schema with RLS policies

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- ENUM TYPES
-- ============================================

-- User roles
CREATE TYPE user_role AS ENUM ('admin', 'editor', 'author', 'subscriber');

-- Post status
CREATE TYPE post_status AS ENUM ('draft', 'review', 'scheduled', 'published', 'archived');

-- Backlink status
CREATE TYPE backlink_status AS ENUM ('pending', 'active', 'expired', 'removed');

-- Lead status
CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'qualified', 'converted', 'lost');

-- ============================================
-- TABLES
-- ============================================

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role user_role DEFAULT 'subscriber' NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    website TEXT,
    social_links JSONB DEFAULT '{}',
    preferences JSONB DEFAULT '{}',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Posts table
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    featured_image TEXT,
    status post_status DEFAULT 'draft' NOT NULL,
    published_at TIMESTAMPTZ,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    -- SEO fields
    seo_title TEXT,
    meta_description TEXT,
    meta_keywords TEXT[],
    canonical_url TEXT,
    og_title TEXT,
    og_description TEXT,
    og_image TEXT,
    -- Hebrew RTL support
    is_rtl BOOLEAN DEFAULT true NOT NULL,
    language TEXT DEFAULT 'he' NOT NULL,
    -- Analytics
    view_count INTEGER DEFAULT 0,
    word_count INTEGER,
    reading_time_minutes INTEGER,
    -- Organization
    category_id UUID,
    tags TEXT[],
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Categories table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    seo_title TEXT,
    meta_description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Post-Category relationship
ALTER TABLE posts ADD CONSTRAINT fk_category
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Keywords table
CREATE TABLE keywords (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    keyword TEXT NOT NULL,
    keyword_hebrew TEXT,
    search_volume INTEGER,
    difficulty INTEGER CHECK (difficulty >= 0 AND difficulty <= 100),
    cpc DECIMAL(10,2),
    current_position INTEGER,
    target_url TEXT,
    target_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Traffic logs table
CREATE TABLE traffic_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    page_path TEXT,
    page_views INTEGER DEFAULT 0 NOT NULL,
    unique_visitors INTEGER DEFAULT 0 NOT NULL,
    bounce_rate DECIMAL(5,2),
    avg_session_duration INTEGER, -- in seconds
    date DATE NOT NULL,
    source TEXT, -- organic, direct, referral, social
    medium TEXT,
    campaign TEXT,
    country TEXT,
    device_type TEXT, -- mobile, desktop, tablet
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(post_id, date, source, medium)
);

-- Revenue logs table
CREATE TABLE revenue_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
    source TEXT NOT NULL, -- adsense, affiliate, sponsored, etc.
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'ILS' NOT NULL,
    clicks INTEGER DEFAULT 0,
    impressions INTEGER DEFAULT 0,
    ctr DECIMAL(5,4),
    rpm DECIMAL(10,2),
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Backlinks table
CREATE TABLE backlinks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT NOT NULL,
    domain TEXT NOT NULL,
    anchor_text TEXT,
    anchor_text_hebrew TEXT,
    target_post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    target_url TEXT NOT NULL,
    status backlink_status DEFAULT 'pending' NOT NULL,
    -- Metrics
    domain_authority INTEGER CHECK (domain_authority >= 0 AND domain_authority <= 100),
    page_authority INTEGER CHECK (page_authority >= 0 AND page_authority <= 100),
    is_dofollow BOOLEAN DEFAULT true,
    is_sponsored BOOLEAN DEFAULT false,
    -- Marketplace fields
    is_for_sale BOOLEAN DEFAULT false,
    price DECIMAL(10,2),
    buyer_email TEXT,
    purchased_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    -- Tracking
    first_discovered_at TIMESTAMPTZ,
    last_checked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Leads table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    source TEXT NOT NULL, -- contact_form, newsletter, backlink_inquiry, etc.
    message TEXT,
    ip_address INET,
    user_agent TEXT,
    -- Status tracking
    status lead_status DEFAULT 'new' NOT NULL,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    converted_at TIMESTAMPTZ,
    conversion_value DECIMAL(10,2),
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Post revisions (version control)
CREATE TABLE post_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    seo_title TEXT,
    meta_description TEXT,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Media/Assets table
CREATE TABLE media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    url TEXT NOT NULL,
    thumbnail_url TEXT,
    width INTEGER,
    height INTEGER,
    alt_text TEXT,
    uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Post-Media relationship
CREATE TABLE post_media (
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    media_id UUID REFERENCES media(id) ON DELETE CASCADE,
    sort_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    PRIMARY KEY (post_id, media_id)
);

-- SEO audits table
CREATE TABLE seo_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    score INTEGER CHECK (score >= 0 AND score <= 100),
    issues JSONB DEFAULT '[]',
    recommendations JSONB DEFAULT '[]',
    audited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- INDEXES
-- ============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Posts indexes
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_category ON posts(category_id);
CREATE INDEX idx_posts_published_at ON posts(published_at) WHERE status = 'published';
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_posts_tags ON posts USING GIN(tags);

-- Categories indexes
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);

-- Keywords indexes
CREATE INDEX idx_keywords_keyword ON keywords USING gin(to_tsvector('simple', keyword));
CREATE INDEX idx_keywords_target_post ON keywords(target_post_id);
CREATE INDEX idx_keywords_is_active ON keywords(is_active) WHERE is_active = true;
CREATE INDEX idx_keywords_priority ON keywords(priority DESC);

-- Traffic logs indexes
CREATE INDEX idx_traffic_logs_post ON traffic_logs(post_id);
CREATE INDEX idx_traffic_logs_date ON traffic_logs(date);
CREATE INDEX idx_traffic_logs_source ON traffic_logs(source);
CREATE INDEX idx_traffic_logs_composite ON traffic_logs(post_id, date DESC);

-- Revenue logs indexes
CREATE INDEX idx_revenue_logs_post ON revenue_logs(post_id);
CREATE INDEX idx_revenue_logs_date ON revenue_logs(date);
CREATE INDEX idx_revenue_logs_source ON revenue_logs(source);

-- Backlinks indexes
CREATE INDEX idx_backlinks_target_post ON backlinks(target_post_id);
CREATE INDEX idx_backlinks_domain ON backlinks(domain);
CREATE INDEX idx_backlinks_status ON backlinks(status);
CREATE INDEX idx_backlinks_is_for_sale ON backlinks(is_for_sale) WHERE is_for_sale = true;
CREATE INDEX idx_backlinks_url ON backlinks(url);

-- Leads indexes
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_leads_assigned ON leads(assigned_to);

-- Other indexes
CREATE INDEX idx_post_revisions_post ON post_revisions(post_id);
CREATE INDEX idx_post_revisions_created_at ON post_revisions(created_at DESC);
CREATE INDEX idx_seo_audits_post ON seo_audits(post_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Update updated_at timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_keywords_updated_at BEFORE UPDATE ON keywords
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_backlinks_updated_at BEFORE UPDATE ON backlinks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Calculate reading time function
CREATE OR REPLACE FUNCTION calculate_reading_time(content TEXT)
RETURNS INTEGER AS $$
DECLARE
    word_count INTEGER;
    reading_time INTEGER;
BEGIN
    -- Hebrew average reading speed: ~200 words per minute
    word_count := array_length(regexp_split_to_array(content, '\s+'), 1);
    IF word_count IS NULL THEN
        word_count := 0;
    END IF;
    reading_time := CEIL(word_count::DECIMAL / 200);
    RETURN GREATEST(reading_time, 1);
END;
$$ LANGUAGE plpgsql;

-- Auto-update reading time on post insert/update
CREATE OR REPLACE FUNCTION update_post_reading_time()
RETURNS TRIGGER AS $$
BEGIN
    NEW.reading_time_minutes := calculate_reading_time(NEW.content);
    NEW.word_count := COALESCE(array_length(regexp_split_to_array(NEW.content, '\s+'), 1), 0);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_post_reading_time BEFORE INSERT OR UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_post_reading_time();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE traffic_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE backlinks ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_audits ENABLE ROW LEVEL SECURITY;

-- Helper functions for RLS
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_editor_or_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()
        AND role IN ('admin', 'editor')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_author_or_above()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()
        AND role IN ('admin', 'editor', 'author')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users RLS policies
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    USING (id = auth.uid() OR is_admin());

CREATE POLICY "Admins can manage all users"
    ON users FOR ALL
    USING (is_admin());

-- Posts RLS policies
CREATE POLICY "Public can view published posts"
    ON posts FOR SELECT
    USING (status = 'published');

CREATE POLICY "Authors can view own posts"
    ON posts FOR SELECT
    USING (author_id = auth.uid());

CREATE POLICY "Editors can view all posts"
    ON posts FOR SELECT
    USING (is_editor_or_admin());

CREATE POLICY "Authors can insert own posts"
    ON posts FOR INSERT
    WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can update own posts"
    ON posts FOR UPDATE
    USING (author_id = auth.uid())
    WITH CHECK (author_id = auth.uid());

CREATE POLICY "Editors can update any post"
    ON posts FOR UPDATE
    USING (is_editor_or_admin());

CREATE POLICY "Admins can delete posts"
    ON posts FOR DELETE
    USING (is_admin());

-- Categories RLS policies
CREATE POLICY "Public can view categories"
    ON categories FOR SELECT
    TO PUBLIC
    USING (true);

CREATE POLICY "Editors can manage categories"
    ON categories FOR ALL
    USING (is_editor_or_admin());

-- Keywords RLS policies
CREATE POLICY "Public can view active keywords"
    ON keywords FOR SELECT
    USING (is_active = true);

CREATE POLICY "Editors can manage keywords"
    ON keywords FOR ALL
    USING (is_editor_or_admin());

-- Traffic logs RLS policies
CREATE POLICY "Admins can view traffic logs"
    ON traffic_logs FOR SELECT
    USING (is_admin());

CREATE POLICY "Authors can view own post traffic"
    ON traffic_logs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM posts
            WHERE posts.id = traffic_logs.post_id
            AND posts.author_id = auth.uid()
        )
    );

CREATE POLICY "Admins can manage traffic logs"
    ON traffic_logs FOR ALL
    USING (is_admin());

-- Revenue logs RLS policies
CREATE POLICY "Admins can view revenue logs"
    ON revenue_logs FOR SELECT
    USING (is_admin());

CREATE POLICY "Admins can manage revenue logs"
    ON revenue_logs FOR ALL
    USING (is_admin());

-- Backlinks RLS policies
CREATE POLICY "Public can view active backlinks"
    ON backlinks FOR SELECT
    USING (status = 'active');

CREATE POLICY "Admins can manage backlinks"
    ON backlinks FOR ALL
    USING (is_admin());

-- Leads RLS policies
CREATE POLICY "Admins can view all leads"
    ON leads FOR SELECT
    USING (is_admin());

CREATE POLICY "Assigned users can view leads"
    ON leads FOR SELECT
    USING (assigned_to = auth.uid());

CREATE POLICY "Admins can manage leads"
    ON leads FOR ALL
    USING (is_admin());

-- Post revisions RLS policies
CREATE POLICY "Authors can view own post revisions"
    ON post_revisions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM posts
            WHERE posts.id = post_revisions.post_id
            AND posts.author_id = auth.uid()
        ) OR is_editor_or_admin()
    );

CREATE POLICY "Authors can create revisions"
    ON post_revisions FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM posts
            WHERE posts.id = post_revisions.post_id
            AND posts.author_id = auth.uid()
        ) OR is_editor_or_admin()
    );

-- Media RLS policies
CREATE POLICY "Public can view media"
    ON media FOR SELECT
    TO PUBLIC
    USING (true);

CREATE POLICY "Authors can upload media"
    ON media FOR INSERT
    WITH CHECK (is_author_or_above());

CREATE POLICY "Authors can delete own media"
    ON media FOR DELETE
    USING (uploaded_by = auth.uid() OR is_admin());

-- Post media RLS policies
CREATE POLICY "Public can view post media"
    ON post_media FOR SELECT
    TO PUBLIC
    USING (true);

CREATE POLICY "Authors can manage post media"
    ON post_media FOR ALL
    USING (is_author_or_above());

-- SEO audits RLS policies
CREATE POLICY "Admins can view SEO audits"
    ON seo_audits FOR SELECT
    USING (is_admin());

CREATE POLICY "Admins can manage SEO audits"
    ON seo_audits FOR ALL
    USING (is_admin());

-- ============================================
-- VIEWS
-- ============================================

-- Published posts view with author info
CREATE VIEW published_posts AS
SELECT
    p.*,
    u.email as author_email,
    u.full_name as author_name,
    c.name as category_name,
    c.slug as category_slug
FROM posts p
LEFT JOIN users u ON p.author_id = u.id
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.status = 'published';

-- Daily traffic summary view
CREATE VIEW daily_traffic_summary AS
SELECT
    date,
    SUM(page_views) as total_page_views,
    SUM(unique_visitors) as total_unique_visitors,
    AVG(bounce_rate) as avg_bounce_rate,
    source
FROM traffic_logs
GROUP BY date, source
ORDER BY date DESC;

-- Monthly revenue summary view
CREATE VIEW monthly_revenue_summary AS
SELECT
    DATE_TRUNC('month', date) as month,
    source,
    SUM(amount) as total_revenue,
    SUM(clicks) as total_clicks,
    SUM(impressions) as total_impressions,
    AVG(ctr) as avg_ctr
FROM revenue_logs
GROUP BY DATE_TRUNC('month', date), source
ORDER BY month DESC;

-- Post performance view
CREATE VIEW post_performance AS
SELECT
    p.id,
    p.title,
    p.slug,
    p.status,
    p.published_at,
    p.view_count,
    COALESCE(SUM(t.page_views), 0) as tracked_page_views,
    COALESCE(SUM(r.amount), 0) as total_revenue,
    COUNT(DISTINCT b.id) as backlink_count
FROM posts p
LEFT JOIN traffic_logs t ON p.id = t.post_id
LEFT JOIN revenue_logs r ON p.id = r.post_id
LEFT JOIN backlinks b ON p.id = b.target_post_id AND b.status = 'active'
GROUP BY p.id, p.title, p.slug, p.status, p.published_at, p.view_count
ORDER BY p.created_at DESC;

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert default categories
INSERT INTO categories (name, slug, description) VALUES
    ('כללי', 'general', 'פוסטים כלליים'),
    ('SEO', 'seo', 'Search Engine Optimization'),
    ('תוכן', 'content', 'Content Marketing'),
    ('כלים', 'tools', 'SEO Tools and Resources');

-- ============================================
-- GRANTS
-- ============================================

-- Grant access to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant sequence access
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE users IS 'Extended user profiles with roles';
COMMENT ON TABLE posts IS 'Blog posts with full SEO support and RTL';
COMMENT ON TABLE categories IS 'Post categories with hierarchy support';
COMMENT ON TABLE keywords IS 'SEO keywords with metrics tracking';
COMMENT ON TABLE traffic_logs IS 'Daily traffic analytics per post';
COMMENT ON TABLE revenue_logs IS 'Revenue tracking per post and source';
COMMENT ON TABLE backlinks IS 'Backlink inventory and marketplace';
COMMENT ON TABLE leads IS 'Lead capture and management';
COMMENT ON TABLE post_revisions IS 'Version control for post content';
COMMENT ON TABLE media IS 'Media assets storage metadata';
COMMENT ON TABLE seo_audits IS 'SEO audit results and recommendations';
