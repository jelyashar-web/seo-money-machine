import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const whatsappMessageSchema = z.object({
  from: z.string(),
  body: z.string(),
  timestamp: z.string().optional(),
});

/**
 * WhatsApp Webhook Handler
 * Handles incoming messages and auto-replies
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = whatsappMessageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid message format', details: result.error.issues },
        { status: 400 }
      );
    }

    const { from, body: messageBody } = result.data;

    // Determine response based on message content
    const response = generateAutoReply(messageBody);

    // Log lead to database (simplified)
    await logLead({
      phone: from,
      message: messageBody,
      source: 'whatsapp',
      status: 'new',
    });

    return NextResponse.json({
      success: true,
      reply: response,
      phone: from,
    });
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Verify WhatsApp webhook (Meta API requirement)
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'your-verify-token';

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

/**
 * Generate auto-reply based on message content
 */
function generateAutoReply(message: string): string {
  const lowerMessage = message.toLowerCase();

  // Hebrew keywords detection
  const keywords: Record<string, string> = {
    'מחיר': 'תודה על פנייתכם! למידע על מחירים, אנא השאירו את האימייל שלכם ונציג יחזור אליכם בהקדם עם הצעת מחיר מותאמת אישית.',
    'תמיכה': 'אנחנו כאן לעזור! צוות התמיכה שלנו יצור איתכם קשר תוך שעות הקרובות.',
    'שירות': 'אנו מציעים מגוון שירותי SEO מקיפים. האם תרצו לקבל מידע נוסף על שירות ספציפי?',
    'לינק': 'לקבלת מידע על קניית לינקים, אנא בקרו בדף "פרסם אצלנו" באתר או השאירו פרטים ליצירת קשר.',
    'היי': 'שלום! איך אפשר לעזור לכם היום? 😊',
    'שלום': 'שלום וברכה! במה אוכל לסייע?',
  };

  for (const [key, reply] of Object.entries(keywords)) {
    if (lowerMessage.includes(key)) {
      return reply;
    }
  }

  // Default response
  return 'תודה על פנייתכם! קיבלנו את ההודעה שלכם ונציג יצור איתכם קשר בהקדם. לדחיפות, אנא השאירו פרטים נוספים.';
}

/**
 * Log lead to database
 */
async function logLead(leadData: {
  phone: string;
  message: string;
  source: string;
  status: string;
}) {
  // In production, insert to Supabase
  console.log('Lead logged:', leadData);
}
