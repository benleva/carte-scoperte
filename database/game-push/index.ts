// Carte scoperte: avvisa l'altra persona che tocca a lei. Nel messaggio c'e' solo il soprannome, mai una risposta.
import webpush from 'npm:web-push@3.6.7';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Content-Type': 'application/json' };
const TESTI: Record<string, (n: string) => string> = {
  entrato: (n) => `${n} è nella stanza: si gioca!`,
  tocca: (n) => `${n} ha risposto: tocca a te.`,
  scoperte: (n) => `Tu e ${n} avete risposto: scoprite le carte.`,
  accordo: (n) => `${n} ti ha fatto una proposta.`,
  conferma: (n) => `${n} ha confermato.`,
  ancora: (n) => `${n} ti propone un’altra partita. Decidi tu.`,
  si: (n) => `${n} ha detto di sì: si gioca!`,
};
const HOST = /^https:\/\/([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const rpc = async (nome: string, arg: unknown) => {
  const k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' }, body: JSON.stringify(arg) });
  if (!r.ok) throw new Error(`${nome} ${r.status}`);
  const t = await r.text(); return t.trim() ? JSON.parse(t) : null;
};
// Le chiavi nascono qui alla prima chiamata e restano nel database, in una tabella non raggiungibile da fuori.
async function chiavi() {
  const c = await rpc('game_push_keys', { p_pub: null, p_priv: null });
  if (c?.pub) return c;
  const n = webpush.generateVAPIDKeys();
  return await rpc('game_push_keys', { p_pub: n.publicKey, p_priv: { k: n.privateKey } });
}
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const di = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: cors });
  try {
    const { code, token, kind } = await req.json();
    const k = await chiavi();
    if (kind === 'prepara') return di({ ok: true });
    if (typeof code !== 'string' || typeof token !== 'string' || !Object.hasOwn(TESTI, kind)) return di({ error: 'richiesta' }, 400);
    const d = await rpc('game_push_target', { p_code: code, p_token: token });
    if (!d || !HOST.test(d.endpoint)) return di({ sent: false });
    const m = webpush.generateRequestDetails({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify({ body: TESTI[kind](d.nick), code }),
      { vapidDetails: { subject: 'https://cartescoperte.online', publicKey: k.pub, privateKey: k.priv.k }, TTL: 86400, urgency: 'high' });
    const r = await fetch(m.endpoint, { method: 'POST', headers: m.headers as HeadersInit, body: m.body, redirect: 'manual' });
    if (r.status === 404 || r.status === 410) await rpc('game_push_drop', { p_endpoint: d.endpoint });
    return di({ sent: r.ok, status: r.status });
  } catch (e) { console.error(String(e)); return di({ error: 'errore' }, 500); }
});
