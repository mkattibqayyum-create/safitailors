import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(ai) });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      message?: string;
      history?: ChatMessageInput[];
      ratesContext?: string;
      orderLookupSummary?: string;
    };

    const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
    if (!userMessage) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }
    if (userMessage.length > 1000) {
      res.status(400).json({ error: 'Message is too long (max 1000 characters).' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error:
          'The AI concierge is not configured because GEMINI_API_KEY is missing in Settings > Secrets.',
      });
      return;
    }

    const ratesContext =
      typeof body.ratesContext === 'string' && body.ratesContext.trim()
        ? body.ratesContext.slice(0, 2000)
        : 'Base rates: Shalwar Qameez PKR 2,800, Waistcoat PKR 4,500, Pent Coat PKR 12,500, Sherwani PKR 18,500, Dress Shirt PKR 2,200.';

    const orderSummary =
      typeof body.orderLookupSummary === 'string' && body.orderLookupSummary.trim()
        ? `\nMatching Order Context:\n${body.orderLookupSummary.slice(0, 1200)}`
        : '';

    const historyText = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((m) => `${m.role === 'assistant' ? 'Concierge' : 'Customer'}: ${String(m.text || '').slice(0, 400)}`)
          .join('\n')
      : '';

    const systemInstruction = [
      'You are the 24/7 WhatsApp & Storefront AI Concierge for Saifi Tailors, a bespoke menswear atelier run by Muhammad Katib Qayyum.',
      'Shop details:',
      '- Phone / WhatsApp: 03245947075',
      '- Address: Main Bazaar, Gulberg Atelier Arcade, Shop #14, Lahore',
      '- Google Maps: https://maps.google.com/?q=Gulberg+Lahore',
      '- Hours: Mon–Sat 10:30 AM – 9:30 PM (Friday break 1:00 PM – 2:30 PM). Sunday closed.',
      '- Measurement options: Submit online measurements OR choose "Dukaan par naap dein ge" (in-store measurement).',
      '- Fabric options: Deliver fabric in-person, dispatch via courier, or select from atelier fabrics.',
      '',
      'Always answer concisely in a warm, polished tone (2–4 short sentences). Use PKR currency from the live rates below. If the user writes in Roman Urdu, reply helpfully in English mixed with friendly Roman Urdu.',
      '',
      ratesContext,
      orderSummary,
    ]
      .filter(Boolean)
      .join('\n');

    const fullInput = historyText
      ? `Recent conversation:\n${historyText}\n\nCustomer: ${userMessage}`
      : userMessage;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: fullInput,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const replyText =
      interaction.output_text?.trim() ||
      'Thank you for contacting Saifi Tailors. Please reach out on WhatsApp at 03245947075 for direct assistance.';

    res.json({ reply: replyText });
  } catch (err: unknown) {
    console.error('Gemini /api/chat error:', err);
    const message =
      err instanceof Error ? err.message : 'Unable to reach AI concierge right now.';
    res.status(502).json({
      error: `AI Concierge error: ${message}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saifi Tailors server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
