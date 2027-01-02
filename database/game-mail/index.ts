// Carte scoperte: manda il codice per iscriversi o entrare. Il codice non torna mai al sito, arriva solo per email.
// Gli indirizzi @example.com servono alle prove: Brevo controlla la richiesta ma non spedisce nulla.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Content-Type': 'application/json' };
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const di = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: cors });
  try {
    const { email } = await req.json();
    if (typeof email !== 'string') return di({ error: 'email' });
    const k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/game_member_code`, { method: 'POST', headers: { apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_email: email, p_ip: ip }) });
    if (!r.ok) throw new Error(`codice ${r.status}`);
    const d = await r.json();
    if (d.error) return di({ error: d.error });
    const html = `<!DOCTYPE html><html lang="it"><body style="margin:0;background:#FFC42E;font-family:Arial,Helvetica,sans-serif;color:#22131F"><div style="max-width:440px;margin:0 auto;padding:28px 22px">
<p style="font-size:26px;font-weight:bold;margin:0 0 18px">Carte scoperte</p><div style="background:#fff;border-radius:18px;padding:24px 20px"><p style="font-size:17px;margin:0 0 10px">Il tuo codice per entrare:</p>
<p style="font-size:38px;font-weight:bold;letter-spacing:8px;margin:0 0 14px">${d.code}</p><p style="font-size:15px;line-height:1.5;margin:0">Torna nel gioco e scrivilo lì. Vale 20 minuti. Non darlo a nessuno.</p></div>
<p style="font-size:13px;line-height:1.5;margin:16px 4px 0">Non l’hai chiesto tu? Ignora questa email: senza il codice non succede nulla.</p></div></body></html>`;
    const m = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST',
      headers: { 'api-key': Deno.env.get('BREVO_API_KEY')!, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: Deno.env.get('BREVO_SENDER_EMAIL'), name: 'Carte scoperte' }, to: [{ email: d.email }], subject: `${d.code} è il tuo codice per Carte scoperte`, htmlContent: html,
        textContent: `Il tuo codice per Carte scoperte: ${d.code}\n\nTorna nel gioco e scrivilo lì. Vale 20 minuti. Non darlo a nessuno.\nNon l'hai chiesto tu? Ignora questa email.`,
        ...(d.email.endsWith('@example.com') ? { headers: { 'X-Sib-Sandbox': 'drop' } } : {}) }) });
    if (!m.ok) { console.error('brevo', m.status, (await m.text()).slice(0, 200)); return di({ error: 'mail' }); }
    return di({ ok: true });
  } catch (e) { console.error(String(e)); return di({ error: 'mail' }, 500); }
});
