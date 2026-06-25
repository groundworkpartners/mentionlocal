const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});
const clean = (value, max) => String(value || '').trim().slice(0, max);

async function sendLeadNotification(env, lead) {
  if (!env.RESEND_API_KEY || !env.LEAD_NOTIFICATION_TO || !env.LEAD_NOTIFICATION_FROM) return;

  const text = [
    'A new free visibility check was submitted.',
    '',
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Website: ${lead.website}`,
    `Business type: ${lead.businessType}`,
    `Message: ${lead.message || 'No message provided'}`,
    '',
    'The full record is also stored in Cloudflare D1.'
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: env.LEAD_NOTIFICATION_FROM,
      to: [env.LEAD_NOTIFICATION_TO],
      reply_to: lead.email,
      subject: `New Mention Local enquiry — ${new URL(lead.website).hostname}`,
      text
    })
  });

  if (!response.ok) throw new Error(`Notification email failed with status ${response.status}`);
}

export async function onRequestPost(context) {
  let body;
  try { body = await context.request.json(); }
  catch { return json({ error: 'Invalid request.' }, 400); }

  if (clean(body.companyFax, 100)) return json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const website = clean(body.website, 500);
  const businessType = clean(body.businessType, 100);
  const message = clean(body.message, 1000);
  const consent = body.consent === 'on' || body.consent === true || body.consent === 'true';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let parsedUrl;
  try { parsedUrl = new URL(website); }
  catch { return json({ error: 'Enter a valid website address.' }, 400); }

  if (!name || !emailPattern.test(email) || !businessType || !consent || !['http:', 'https:'].includes(parsedUrl.protocol)) {
    return json({ error: 'Please complete the required fields.' }, 400);
  }
  if (!context.env.LEADS_DB) return json({ error: 'Lead storage is not configured.' }, 503);

  try {
    await context.env.LEADS_DB.prepare(`
      INSERT INTO leads (name, email, website, business_type, message, source, status)
      VALUES (?, ?, ?, ?, ?, ?, 'new')
    `).bind(name, email, parsedUrl.toString(), businessType, message, 'mentionlocal.com').run();

    const notification = sendLeadNotification(context.env, {
      name,
      email,
      website: parsedUrl.toString(),
      businessType,
      message
    }).catch((error) => console.error('Lead notification failed:', error.message));

    if (context.waitUntil) context.waitUntil(notification);
    else await notification;

    return json({ ok: true }, 201);
  } catch { return json({ error: 'Unable to save the request.' }, 500); }
}

export function onRequestGet() { return json({ error: 'Method not allowed.' }, 405); }
