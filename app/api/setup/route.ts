// POST /api/setup — connects the bot to this deployment using the BOT_TOKEN stored on Vercel:
// sets the webhook (/api/bot), the "☕ Order" menu button and the /start command.
// Safe to call repeatedly: it can only point the bot at this same app.
import { tgApi, webhookSecret } from '@/lib/server/telegram';

export async function POST(req: Request) {
  const token = process.env.BOT_TOKEN;
  if (!token) return Response.json({ error: 'BOT_TOKEN is not set on the server' }, { status: 503 });

  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const base = process.env.WEBAPP_URL || (host ? `https://${host}/` : new URL('/', req.url).toString());
  const appUrl = base.endsWith('/') ? base : base + '/';

  try {
    await tgApi(token, 'setWebhook', {
      url: appUrl + 'api/bot',
      secret_token: webhookSecret(token),
      allowed_updates: ['message', 'callback_query'],
      drop_pending_updates: true,
    });
    await tgApi(token, 'setChatMenuButton', { menu_button: { type: 'web_app', text: '☕ Order', web_app: { url: appUrl } } });
    await tgApi(token, 'setMyCommands', { commands: [{ command: 'start', description: 'Open Kafe Mekong' }] });
    const me = await tgApi<{ username: string }>(token, 'getMe', {});
    const info = await tgApi<{ url: string; last_error_message?: string }>(token, 'getWebhookInfo', {});
    return Response.json({ ok: true, bot: '@' + me.username, app: appUrl, webhook: info.url, lastError: info.last_error_message ?? null });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
