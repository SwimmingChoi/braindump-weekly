// Public calendar relay for 브레인덤프 위클리.
// Browsers can't download iCloud / Google / Outlook calendar files directly, so the app asks this Worker to.
// It only passes calendar files through: nothing is stored or logged, and there is no password.
//
//   GET /?url=<webcal:// or https:// link to an .ics calendar>
//
// Guard rails, so it can't be used as a general-purpose proxy:
//   - only requests from the app's own address (ALLOW_ORIGIN) are answered
//   - only https links to public host names, and only responses that are iCalendar files
//   - responses larger than MAX_BYTES are refused
//
// Settings (Worker → Settings → Variables): ALLOW_ORIGIN — the address the app is served from.

const MAX_BYTES = 5 * 1024 * 1024;
const DEFAULT_ORIGIN = 'https://swimmingchoi.github.io';

export default {
  async fetch(request, env) {
    const allow = env.ALLOW_ORIGIN || DEFAULT_ORIGIN;
    const cors = { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Vary': 'Origin' };
    const reply = (body, status = 200, type = 'text/plain; charset=utf-8') =>
      new Response(body, { status, headers: { ...cors, 'Content-Type': type, 'Cache-Control': 'no-store' } });

    if (request.headers.get('Origin') !== allow) return reply('this relay only serves the braindump weekly app', 403);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return reply('GET only', 405);

    let target;
    try { target = new URL(new URL(request.url).searchParams.get('url').replace(/^webcal:/i, 'https:')); }
    catch { return reply('missing or invalid ?url=', 400); }
    const host = target.hostname;
    if (target.protocol !== 'https:' || !host.includes('.') || /^[\d.]+$|^\[|localhost$|\.local$|\.internal$/i.test(host)) {
      return reply('only https calendar links are relayed', 403);
    }

    let upstream;
    try { upstream = await fetch(target.toString(), { headers: { 'User-Agent': 'braindump-weekly-relay' }, redirect: 'follow' }); }
    catch { return reply('could not reach the calendar', 502); }
    if (!upstream.ok) return reply(`calendar server answered ${upstream.status}`, upstream.status === 404 ? 404 : 502);
    if (+(upstream.headers.get('Content-Length') || 0) > MAX_BYTES) return reply('calendar file is too large', 413);

    const text = await upstream.text();
    if (text.length > MAX_BYTES) return reply('calendar file is too large', 413);
    if (!/^\s*BEGIN:VCALENDAR/.test(text.slice(0, 1000))) return reply('not a calendar file', 422);
    return reply(text, 200, 'text/calendar; charset=utf-8');
  },
};
