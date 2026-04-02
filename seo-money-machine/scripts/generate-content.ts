import { generatePost } from '../ai/writer';
import { createClient } from '../lib/supabase';

/**
 * Daily Content Generation Script
 * Run with: npx ts-node scripts/generate-content.ts
 */

const TOPICS = [
  {
    title: 'מדריך קידום אתרים ב-2025',
    keywords: ['SEO', 'קידום אתרים', 'מדריך SEO'],
  },
  {
    title: 'איך לכתוב תוכן שמדורג בגוגל',
    keywords: ['כתיבת תוכן', 'SEO תוכן', 'תוכן לאתר'],
  },
  {
    title: 'Core Web Vitals - מדריך מקיף',
    keywords: ['Core Web Vitals', 'מהירות אתר', 'SEO טכני'],
  },
  {
    title: 'מחקר מילות מפתח בצורה נכונה',
    keywords: ['מילות מפתח', 'מחקר מילות מפתח', 'SEO'],
  },
  {
    title: 'איך לבנות קישורים נכנסים איכותיים',
    keywords: ['קישורים נכנסים', 'בניית קישורים', 'backlinks'],
  },
];

async function generateDailyContent() {
  console.log('🚀 Starting daily content generation...\n');

  // Select random topic
  const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  console.log(`📝 Selected topic: ${topic.title}`);

  try {
    // Generate content using AI
    const post = await generatePost(topic.title, topic.keywords, {
      tone: 'educational',
      wordCount: 1000,
    });

    console.log('\n✅ Content generated successfully!');
    console.log(`📊 Title: ${post.title}`);
    console.log(`🕐 Reading time: ${post.readingTime} minutes`);
    console.log(`🔗 Slug: ${post.slug}`);
    console.log(`❓ FAQ items: ${post.faq.length}`);

    // Save to database
    const supabase = createClient();
    const { data, error } = await supabase
      .from('posts')
      .insert([
        {
          title: post.title,
          slug: post.slug,
          content: post.content,
          excerpt: post.metaDescription,
          seo_title: post.title,
          meta_description: post.metaDescription,
          meta_keywords: post.keywords,
          status: 'draft',
          author_id: process.env.ADMIN_USER_ID || '00000000-0000-0000-0000-000000000000',
        },
      ])
      .select();

    if (error) {
      console.error('\n❌ Database error:', error);
      process.exit(1);
    }

    console.log('\n✅ Post saved to database:', data?.[0]?.id);
    console.log('\n🎉 Daily content generation complete!');

  } catch (error) {
    console.error('\n❌ Generation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  generateDailyContent();
}

export { generateDailyContent };
