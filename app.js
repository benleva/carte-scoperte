import { API, KEY, GIRO } from './config.js?v=15';
import { CARTE, GIOCHI, PERCORSI, TORNASOLE, VOCE, base, esito, extra, prepara, restano, tratto } from './carte.js?v=15';
import { premio, immagine } from './premi.js?v=15';
import { disegno, viso } from './disegni.js?v=15';
import { jolly, tarocco, testiJolly } from './jolly.js?v=15';

const $app = document.getElementById('app'), $avv = document.getElementById('avviso');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get: k => { try { return JSON.parse(localStorage.getItem('gioco.' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('gioco.' + k, JSON.stringify(v)); } catch {} }, del: k => { try { localStorage.removeItem('gioco.' + k); } catch {} } };
const VERSIONE = new URL(import.meta.url).searchParams.get('v') || ''; // lo stesso numero di ?v= in index.html
const PIEDE = `<p class="piede">© 2027 Andrea Pernarcic. Tutti i diritti riservati. <b>v.${VERSIONE}</b></p>`;
const ERR = { adult: 'Il gioco è solo per maggiorenni.', nick: 'Scrivi un soprannome, massimo 16 lettere.', busy: 'Troppe stanze aperte in questo momento. Riprova tra poco.', full: 'In questa stanza ci sono già due persone.', gone: 'Questa stanza non esiste più.' };

let codice = '', token = '', S = null;      // stanza attuale e ultimo stato ricevuto
let firma = '', vista = '';                 // per ridisegnare solo quando cambia qualcosa
let L = {};                                 // bozze locali, non ancora inviate
let coda = Promise.resolve();                // risposte in partenza
let seq = 0, visto = 0, scarto = 0, occupato = false, errori = 0, chiusa = false;

async function rpc(nome, arg) {
  const r = await fetch(`${API}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(arg), signal: AbortSignal.timeout?.(12000) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
let tAvv;
function avviso(t, fisso) { clearTimeout(tAvv); $avv.textContent = t; $avv.classList.toggle('on', !!t); if (t && !fisso) tAvv = setTimeout(() => $avv.classList.remove('on'), 3200); }

// Chiamata di gioco: applica la risposta solo se non ne e' gia' arrivata una piu' recente
async function gioco(nome, arg = {}) {
  const n = ++seq, c = codice;
  const d = await rpc(nome, { p_code: codice, p_token: token, ...arg });
  if (d.error === 'member') { esciQui(); return iscrizione('scenari'); }
  await testi(d, c, token);
  if (c !== codice || n < visto) return;
  visto = n;
  if (d.error === 'gone') { chiusa = true; mem.del('s.' + codice); if (mem.get('ultima') === codice) mem.del('ultima'); S = null; disegna(); return; }
  if (d.error) { avviso('Qualcosa non va. Riprova.'); return; }
  if (S && !S.players[2] && d.players[2]) avviso(`${d.players[2].nick} è qui: si gioca!`);
  scarto = new Date(d.now) - Date.now(); S = prepara(d);
  if (errori) { errori = 0; avviso(''); }
  disegna();
}
// i testi degli scenari per iscritti non sono nei file del sito: arrivano dal database, solo a chi li sta giocando
async function testi(s, c, t) { if (s.deck?.some(k => /^sc/.test(k) && !CARTE[base(k)])) extra(await rpc('game_cards', { p_code: c, p_token: t })); }
async function azione(f) {
  if (occupato) return; occupato = true; $app.classList.add('invio');
  try { await f(); } catch { avviso('Connessione assente. Riprova tra un momento.'); } finally { occupato = false; $app.classList.remove('invio'); }
}
async function aggiorna() {
  if (!token || chiusa || occupato || document.hidden) return;
  try { await gioco('game_state'); } catch { if (++errori === 3) avviso('Connessione assente, riprovo da solo.', true); }
}
(async function giro() { await aggiorna(); setTimeout(giro, GIRO); })();
document.addEventListener('visibilitychange', aggiorna);

const altro = () => 3 - S.me;
const nome = s => S.players[s]?.nick || 'l’altra persona';
const colora = (bg, ink) => { document.body.style.setProperty('--bg', bg); document.body.style.setProperty('--ink', ink); document.querySelector('meta[name=theme-color]').content = bg; };
const testa = n => `<div class="su">${[1, 2].map(s => S.players[s] ? `<div class="gioc" data-s="${s}">${viso(s)}<span>${s === S.me ? 'Tu' : esc(nome(s))}</span></div>` : s === 2 ? `<div class="gioc via">${viso(2, 'boh')}<span>Non è ancora qui</span></div>` : '').join('')}<div class="conta">${n || ''}</div><button class="esci" data-a="esci" aria-label="Esci dal gioco">Esci</button></div>`;
const attesa = t => `<div class="attesa">${viso(altro(), 'boh')}<span>${t}</span></div>`;

function metti(v, html, bg, ink) {
  const nuova = v !== vista, a = document.activeElement, id = a?.id, sel = id && a.selectionStart;
  colora(bg, ink);
  $app.innerHTML = html;
  if (nuova) { $app.firstElementChild.classList.add('entra'); scrollTo(0, 0); vista = v; }
  else if (id && document.getElementById(id)) { const e = document.getElementById(id); e.focus({ preventScroll: true }); try { e.setSelectionRange(sel, sel); } catch {} }
  adatta(); tic();
}
function adatta() {
  const r = document.documentElement; let z = 1; r.style.setProperty('--stringi', z);
  while (!['partite', 'iscritti'].includes(vista) && z > .78 && $app.firstElementChild?.scrollHeight > innerHeight + 1) r.style.setProperty('--stringi', z = +(z - .03).toFixed(2));
}
addEventListener('resize', () => { if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) adatta(); });

// ---------- schermata Home del telefono ----------
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inApp = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
// Su iPhone non si usa il manifest: cosi' l'icona ricorda l'indirizzo esatto, stanza compresa.
if (!iOS) document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="app.webmanifest">');
let installa = null, guidaAperta = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installa = e; if (guidaAperta) guida(); });
addEventListener('appinstalled', () => { installa = null; avviso('Fatto: trovi il gioco sulla schermata Home.'); });
function guida() {
  guidaAperta = true;
  // L'app aperta dalla Home di iPhone non vede i dati di Safari: la chiave della partita passa dall'indirizzo, solo finche' la guida e' aperta.
  const chiave = iOS && token && token !== io()?.t; // la chiave dell'iscrizione non va mai nell'indirizzo
  if (chiave) history.replaceState(null, '', '#' + codice + '~' + token);
  const freccia = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  const passi = iOS ? [`Apri questa pagina in Safari e tocca Condividi ${freccia}. Se non lo vedi, tocca prima i tre puntini.`, 'Scorri e scegli «Aggiungi alla schermata Home».', 'Lascia acceso «Apri come app web», se compare, e tocca «Aggiungi».', 'Da ora apri il gioco dalla nuova icona.']
    : ['Apri questa pagina in Chrome e tocca i tre puntini in alto a destra.', 'Scegli «Aggiungi a schermata Home» oppure «Installa app».', 'Conferma, poi apri il gioco dalla nuova icona.'];
  metti('guida', `<section class="carta"><h1>Il gioco a tutto schermo</h1><div class="giu"><p>Con l’icona sulla schermata Home il gioco si apre senza le barre del browser e può avvisarti quando tocca a te.</p></div>
    ${installa ? '' : `<ol class="passi">${passi.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`}<div class="spazio"></div>
    <div class="giu">${chiave ? '<p class="nota">La partita continua nell’icona. Non mandare ad altri il link di questa pagina: è la tua chiave personale.</p>' : ''}${installa ? '<button class="b" data-a="installa">Aggiungi adesso</button>' : ''}<button class="b ${installa ? 'due' : ''}" data-a="chiudiguida">Torna al gioco</button></div></section>`, '#C9E265', '#22131F');
}
const incolla = () => metti('incolla', `<section class="carta"><h1>Incolla qui il link</h1><div class="giu"><p>È quello che ti ha mandato l’altra persona in chat.</p></div><div class="spazio"></div>
  <div class="giu"><input class="campo" id="link" autocomplete="off" autocapitalize="off" aria-label="Link della stanza" placeholder="https://…"><button class="b" data-a="vailink">Entra</button><button class="link" data-a="casa">Torna all’inizio</button></div></section>`, '#8CCBFF', '#22131F');

// ---------- notifiche ----------
// Su iPhone esistono solo nel gioco aperto dalla schermata Home; sul vecchio indirizzo restano spente.
const puoAvvisare = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !location.pathname.startsWith('/gioco');
const suona = k => { const d = JSON.stringify({ code: codice, token, kind: k }); fetch(`${API}/functions/v1/game-push`, { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: d }).catch(() => {}); };
const byte = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function iscrivi() {
  const c = codice, t = token;
  await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready;
  const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: byte(await rpc('game_push_key', {})) });
  const j = s.toJSON(), d = await rpc('game_push_sub', { p_code: c, p_token: t, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
  if (d.ok) mem.set('n.' + c, 1);
}
const avvisamiB = () => puoAvvisare() && Notification.permission === 'default' ? '<button class="link" data-a="avvisami">Avvisami quando tocca a me</button>' : '';
let tentata = '';
function rinnova() { // permesso gia' dato: vale anche per le stanze nuove
  if (!puoAvvisare() || Notification.permission !== 'granted' || tentata === codice) return;
  tentata = codice; iscrivi().catch(() => {});
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const c = e.data?.code; if (/^[a-z0-9]{12}$/.test(c) && c !== codice) location.hash = c; });
document.addEventListener('visibilitychange', () => { if (document.hidden && token && S) fetch(`${API}/rest/v1/rpc/game_away`, { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: codice, p_token: token }) }).catch(() => {}); });

// ---------- aggiornamenti ----------
// Come in Ubi: il telefono puo' tenere in memoria la versione vecchia. All'avvio, quando si torna sul gioco e ogni 10 minuti
// si legge index.html senza memoria; se c'e' un numero piu' alto compare la barra «Aggiorna».
let barra = 0;
async function controlla() {
  if (!VERSIONE || document.hidden) return;
  try {
    const v = +(/app\.js\?v=(\d+)/.exec(await (await fetch(`index.html?nocache=${Date.now()}`, { cache: 'no-store' })).text()) || [])[1];
    if (!(v > +VERSIONE) || v <= barra) return;
    barra = v; document.getElementById('nuova')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div id="nuova" role="status"><span>È uscita una nuova versione</span><button class="ora">Aggiorna</button><button class="poi" aria-label="Più tardi">✕</button></div>`);
    const b = document.getElementById('nuova');
    b.querySelector('.poi').onclick = () => b.remove();
    b.querySelector('.ora').onclick = async () => {
      b.querySelector('.ora').textContent = 'Un momento…';
      await fetch(location.pathname, { cache: 'reload', signal: AbortSignal.timeout?.(5000) }).catch(() => {});
      location.replace(`${location.pathname}?v=${v}${codice ? '#' + codice : ''}`);
    };
  } catch { /* senza rete: si riprova dopo */ }
}
document.addEventListener('visibilitychange', controlla); setInterval(controlla, 600000); setTimeout(controlla, 1500);

// ---------- ingresso ----------
function home() {
  const n = stanze().length;
  metti('home', `<section class="carta faccia"><h1 class="maxi">Carte<br>scoperte</h1>${disegno('logo')}
    <div class="sopra giu"><p>Un gioco in due, ognuno dal suo telefono: le risposte si scoprono insieme. Per chi si è appena conosciuto, per chi sta insieme e vuole capirsi meglio, anche in un momento difficile, e per due ex, in un modo un po’ strano.</p>
    ${n ? `<button class="b" data-a="${n > 1 ? 'partite' : 'riprendi'}">${n > 1 ? `Le mie partite (${n})` : 'Riprendi la partita'}</button><button class="b due" data-a="nuova">Nuova partita</button>` : '<button class="b" data-a="nuova">Gioca in due</button>'}<div class="fila">${inApp ? '<button class="link" data-a="incolla">Ho ricevuto un link</button>' : '<button class="link" data-a="guida">Metti sulla Home</button>'}<button class="link" data-a="iscrizione">${io() ? `Ciao, ${esc(io().nick)}` : 'Iscriviti o entra'}</button></div>${PIEDE}</div></section>`, '#FFC42E', '#22131F');
}
const modulo = (tit, sotto, bott) => `<section class="carta"><h1>${tit}</h1><div class="giu"><p>${sotto}</p></div><div class="spazio"></div>
  <form class="giu" data-f="entra"><div><label class="et" for="nick">Il tuo soprannome</label><input class="campo" id="nick" maxlength="16" autocomplete="off" placeholder="Non serve il nome vero" value="${esc(L.nick ??= io()?.nick)}"></div>
  <label class="chk"><input type="checkbox" id="adulto" ${(L.adulto ??= !!io()) ? 'checked' : ''}>Ho almeno 18 anni</label>
  <button class="b">${bott}</button>
  <p class="nota">Le risposte sono dichiarate da chi gioca e nessuno le verifica. Le vedete solo voi due. La stanza si cancella da sola 7 giorni dopo l’ultima partita, oppure quando volete voi.</p>${PIEDE}</form></section>`;
const AIUTO = 'Se hai paura dell’altra persona non giocare: chiama il 1522, gratuito, 24 ore su 24.';
const scelta = () => metti('scelta', `<section class="carta"><h1>Voi due…</h1>${disegno('si2')}<div class="sopra giu"><p>Le carte cambiano in base alla vostra storia.</p>${Object.entries(PERCORSI).map(([k, x]) => `<button class="b" data-a="percorso" data-k="${k}">${x.nome}</button>`).join('')}<button class="link" data-a="casa">Torna all’inizio</button></div></section>`, '#FFA8C5', '#22131F');
const nuova = () => metti('nuova', modulo('Come ti chiami qui?', PERCORSI[L.percorso].invito + ' Poi ricevi un link da mandare all’altra persona.' + (L.percorso === 'nuovi' ? '' : `<br><br>${AIUTO}`), 'Crea la stanza'), '#8CCBFF', '#22131F');
const ferma = (tit, t) => metti('ferma', `<section class="carta"><h1>${tit}</h1><div class="giu"><p>${t}</p></div><div class="spazio"></div><div class="giu"><button class="b" data-a="casa">Torna all’inizio</button></div></section>`, '#C3A6FF', '#22131F');

async function apri() {
  guidaAperta = foglio = false;
  if (location.search) { const q = new URLSearchParams(location.search).get('stanza') || ''; history.replaceState(null, '', location.pathname + (location.hash || (/^[a-z0-9]{12}$/.test(q) ? '#' + q : ''))); }
  // arrivo dal vecchio indirizzo ubipin.it/gioco: porta con se' le partite aperte su questo telefono
  if (location.hash.startsWith('#sposta~')) {
    const [, dati, stanza] = location.hash.split('~');
    for (const x of (dati || '').split('.').slice(0, 30)) { const m = /^([a-z0-9]{12})-([a-f0-9]{64})$/.exec(x); if (m && !mem.get('s.' + m[1])) mem.set('s.' + m[1], m[2]); }
    history.replaceState(null, '', location.pathname + (/^[a-z0-9]{12}$/.test(stanza || '') ? '#' + stanza : ''));
  }
  const [cod, chiave] = location.hash.slice(1).split('~');
  codice = cod.replace(/[^a-z0-9]/g, '');
  if (codice && /^[a-f0-9]{64}$/.test(chiave || '')) {
    // apertura dall'icona: salva la chiave e pulisci l'indirizzo. Se nell'app c'e' una partita piu' recente, riprendi quella.
    const u = mem.get('ultima');
    if (!mem.get('viste')?.includes(codice)) { mem.set('viste', [...(mem.get('viste') || []), codice].slice(-20)); mem.set('s.' + codice, chiave); mem.set('ultima', codice); }
    else codice = u && mem.get('s.' + u) ? u : '';
    history.replaceState(null, '', location.pathname + (codice ? '#' + codice : ''));
  }
  S = null; chiusa = false; firma = vista = ''; L = {}; visto = ++seq;
  token = codice ? mem.get('s.' + codice) || '' : '';
  avviso('');
  if (!codice) return home();
  if (token) return azione(() => gioco('game_state'));
  const c = codice;
  try {
    const d = await rpc('game_peek', { p_code: c });
    if (c !== codice || token) return;
    if (d.error) return ferma('La stanza è chiusa', 'È stata cancellata oppure sono passati 7 giorni. Potete crearne una nuova.');
    if (d.full) return ferma('Questo link è già usato', 'Ogni link vale per una sola persona, e in questa stanza siete già in due. Chiedi un link nuovo a chi ti ha invitato.<br><br>Se stavi già giocando tu, riapri il link con lo stesso telefono e lo stesso browser di prima.');
    metti('invito', modulo(`${esc(d.host)} ti invita a giocare`, `<strong>Stanza ${segno()}.</strong> ${PERCORSI[d.kind].invito} Le risposte si scoprono insieme, e a ogni carta puoi scegliere di parlarne a voce.${d.kind === 'nuovi' ? '' : `<br><br>${AIUTO}`}`, 'Entra'), '#8CCBFF', '#22131F');
  } catch { ferma('Connessione assente', 'Controlla la rete e riapri il link.'); }
}
async function entra() {
  const nick = (L.nick || '').trim();
  if (!nick) return avviso(ERR.nick);
  if (!L.adulto) return avviso('Conferma di avere almeno 18 anni.');
  const era = codice, d = codice ? await rpc('game_join', { p_code: codice, p_nick: nick, p_adult: true }) : await rpc('game_open', { p_nick: nick, p_adult: true, p_kind: L.percorso });
  if (d.error) return avviso(ERR[d.error] || 'Qualcosa non va. Riprova.');
  mem.set('s.' + d.code, d.token); mem.set('ultima', d.code);
  codice = d.code; token = d.token; L = { entrato: !!era };
  if (location.hash.slice(1) !== codice) history.pushState(null, '', '#' + codice);
  await sincronizza();
  await gioco('game_state');
  if (era) suona('entrato');
}

// ---------- iscrizione ----------
// Facoltativa. Si entra con un codice mandato per email; su questo telefono resta solo una chiave.
const PRIVACY = '2027-01-02'; // data dell'informativa in privacy.html
let EXTRA = false, foglio = false, R = {}; // EXTRA: gli scenari per iscritti sono attivi
function io() { const x = mem.get('io'); return x?.t ? x : null; }
const INFO = '<a href="privacy.html" target="_blank" rel="noopener">informativa sulla privacy</a>';
const ERRI = { email: 'Controlla l’indirizzo email.', wait: 'Ti abbiamo appena mandato un codice. Aspetta un minuto.', busy: 'Troppe richieste adesso. Riprova più tardi.', mail: 'Non riusciamo a mandare l’email. Riprova tra poco.',
  code: 'Il codice non è giusto. Controlla l’ultima email.', expired: 'Questo codice non vale più. Chiedine uno nuovo.', nick: ERR.nick, adult: 'Ci si può iscrivere solo da 18 anni in su.', privacy: 'Qualcosa non va. Riapri il gioco.' };
const pagina = (v, tit, sotto, giu, f, bg = '#C3A6FF') => { foglio = true; metti(v, `<section class="carta"><h1>${tit}</h1><div class="giu">${sotto}</div><div class="spazio"></div><${f ? `form novalidate data-f="${f}"` : 'div'} class="giu">${giu}</${f ? 'form' : 'div'}></section>`, bg, '#22131F'); };
function iscrizione(perche) {
  if (R.perche !== perche) R = { email: R.email, perche };
  pagina('iscr', 'Iscriviti gratis', `<p>${perche === 'scenari' ? 'Questi scenari sono riservati agli iscritti. Basta la tua email, poi torni subito alla partita.' : 'Basta la tua email, senza password. Chi non si iscrive continua a giocare come sempre.'}</p>
    <ul class="punti"><li>${EXTRA ? '100 scenari in più, da giocare con chi vuoi' : 'Presto 100 scenari in più, riservati agli iscritti'}</li><li>Ritrovi le tue partite aperte su ogni telefono</li><li>Cancelli l’iscrizione quando vuoi, da qui</li></ul>`,
    `<div><label class="et" for="email">La tua email</label><input class="campo" id="email" data-r="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" maxlength="254" value="${esc(R.email)}"></div>
    <button class="b">Mandami il codice</button><p class="nota">Se sei già iscritto entri con la stessa email. L’altra persona non la vede mai. Leggi l’${INFO}.</p><button type="button" class="link" data-a="chiudifoglio">Non adesso</button>`, 'mandaCodice');
}
const codiceV = () => pagina('codice', 'Guarda la tua email', `<p>Abbiamo mandato un codice di 6 cifre a <strong>${esc(R.email)}</strong>. Vale 20 minuti. Se non lo trovi, cercalo nella posta indesiderata.</p>`,
  `<div><label class="et" for="cod">Il codice</label><input class="campo cifre" id="cod" data-r="codice" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(R.codice)}"></div>
  <button class="b">Continua</button><div class="fila"><button type="button" class="link" data-a="nuovocodice">Manda un altro codice</button><button type="button" class="link" data-a="altraemail">Cambia email</button></div><button type="button" class="link" data-a="chiudifoglio">Torna al gioco</button>`, 'verifica');
const datiV = () => pagina('dati', 'Ultimo passo', '<p>L’email è confermata. Scegli come ti vedono gli altri giocatori.</p>',
  `<div><label class="et" for="rnick">Il tuo soprannome</label><input class="campo" id="rnick" data-r="nick" maxlength="16" autocomplete="off" placeholder="Non serve il nome vero" value="${esc(R.nick)}"></div>
  <label class="chk"><input type="checkbox" id="radulto" data-r="adulto" ${R.adulto ? 'checked' : ''}>Ho almeno 18 anni</label>
  <label class="chk"><input type="checkbox" id="rnews" data-r="news" ${R.news ? 'checked' : ''}>Scrivetemi le novità del gioco (facoltativo)</label>
  <button class="b">Completa l’iscrizione</button><p class="nota">Come usiamo i tuoi dati: ${INFO}.</p>`, 'completa');
async function mandaCodice() {
  const e = (R.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(e)) return avviso(ERRI.email);
  const r = await fetch(`${API}/functions/v1/game-mail`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e }), signal: AbortSignal.timeout?.(20000) });
  const d = await r.json();
  if (d.error && !(d.error === 'wait' && vista === 'iscr')) return avviso(ERRI[d.error] || ERRI.mail);
  Object.assign(R, { email: e, codice: '' }); mem.set('codice', { e, t: Date.now(), p: R.perche });
  if (vista === 'codice') avviso('Nuovo codice mandato. Vale solo l’ultimo.'); codiceV();
}
const entraIo = x => rpc('game_member_enter', { p_email: R.email, p_code: (R.codice || '').replace(/\D/g, ''), p_nick: null, p_adult: null, p_news: null, p_privacy: null, ...x });
async function verifica() {
  if (!/^\d{6}$/.test((R.codice || '').replace(/\s/g, ''))) return avviso('Il codice ha 6 cifre.');
  const d = await entraIo();
  if (d.nuovo) { R.nick ||= (S?.players[S.me]?.nick || ''); return datiV(); }
  return dentro(d, 'Eccoti di nuovo.');
}
async function completa() {
  const n = (R.nick || '').trim();
  if (!n) return avviso(ERRI.nick);
  if (!R.adulto) return avviso('Conferma di avere almeno 18 anni.');
  return dentro(await entraIo({ p_nick: n, p_adult: true, p_news: !!R.news, p_privacy: PRIVACY }), 'Iscrizione fatta. Buon gioco!');
}
async function dentro(d, t) {
  if (d.error) { avviso(ERRI[d.error] || 'Qualcosa non va. Riprova.'); if (d.error === 'expired') codiceV(); return; }
  mem.set('io', { t: d.token, nick: R.nick || '' }); mem.del('codice');
  const stavo = codice; R = {};
  await sincronizza();
  if (stavo) chiudifoglio(); else account();
  avviso(t);
}
// collega all'iscrizione le partite di questo telefono e recupera quelle giocate altrove
async function sincronizza() {
  const x = io(); if (!x) return;
  try {
    const d = await rpc('game_member_sync', { p_member: x.t, p_rooms: stanze().slice(-60).map(c => [c, mem.get('s.' + c)]) });
    if (d.error) return d.error === 'session' ? esciQui() : undefined;
    const { rooms, ...dati } = d; mem.set('io', { t: x.t, ...dati });
    for (const c of rooms) if (!mem.get('s.' + c)) mem.set('s.' + c, x.t);
  } catch { /* si riprova la prossima volta */ }
}
function esciQui() { const t = io()?.t; mem.del('io'); if (t) for (const c of stanze()) if (mem.get('s.' + c) === t) mem.del('s.' + c); }
const scaduta = () => { esciQui(); iscrizione(); avviso('Entra di nuovo con la tua email.'); };
function chiudifoglio() { foglio = false; mem.del('codice'); firma = ''; vista = ''; S || chiusa ? disegna() : apri(); }
function account() {
  const x = io(); R = {};
  pagina('account', `Ciao, ${esc(x.nick)}`, `<p>La tua email è <strong>${esc(x.email)}</strong>. L’altra persona non la vede mai.</p><p>${EXTRA ? 'Hai 100 scenari in più: li trovi a fine partita, toccando «Giochiamo ancora?». Serve che sia iscritta anche l’altra persona.' : 'Stiamo preparando 100 scenari riservati agli iscritti: li troverai a fine partita, in «Giochiamo ancora?».'}</p>
    <label class="chk"><input type="checkbox" data-a="novita" ${x.news ? 'checked' : ''}>Scrivetemi le novità del gioco</label>`,
    `${x.admin ? '<button class="b due" data-a="iscritti">Vedi gli iscritti</button>' : ''}<button class="b" data-a="chiudifoglio">Torna al gioco</button><div class="fila"><button class="link" data-a="escidaqui">Esci</button><button class="link" data-a="cancellami">Cancella iscrizione</button></div><p class="nota">Leggi l’${INFO}.</p>`);
}
async function iscritti() { // solo per chi gestisce il gioco
  const d = await rpc('game_member_list', { p_member: io().t });
  if (d.error) return avviso('Questa pagina è riservata.');
  R.novita = d.filter(x => x.news).map(x => x.email);
  pagina('iscritti', `Iscritti: ${d.length}`, `<p>${R.novita.length} vogliono le novità: solo a loro puoi scrivere.</p>${d.map(x => `<div class="r iscritto"><b>${esc(x.nick)}</b><i>${esc(x.email)}<br>${new Date(x.at).toLocaleDateString('it-IT')}${x.news ? ', vuole le novità' : ''}</i></div>`).join('')}`,
    `${R.novita.length ? '<button class="b" data-a="copiaemail">Copia le email di chi vuole le novità</button>' : ''}<button class="link" data-a="iscrizione">Indietro</button>`);
}

// ---------- le mie partite ----------
// Le stanze giocate da questo telefono: le chiavi stanno solo qui.
function stanze() { try { return Object.keys(localStorage).filter(k => /^gioco\.s\.[a-z0-9]{12}$/.test(k)).map(k => k.slice(8)); } catch { return []; } }
function turno(s) { // [ordine, testo]
  const k = s.deck[s.step], io = s.me, lui = s.players[3 - io], n = lui ? esc(lui.nick) : 'l’altra persona', d = s.deals[k];
  if (k === 'fine') return s.again?.n ? s.again.by === io ? [2, `Aspetti la risposta di ${n}`] : [0, `${n} ti propone un’altra partita`] : [3, 'Partita finita'];
  const fatto = k === 't' ? TORNASOLE.every(c => s.done[c]?.includes(io)) : k === 'esito' || s.done[k]?.includes(io);
  if (!fatto) return [0, 'Tocca a te'];
  if (!lui) return [1, 'Deve ancora aprire il tuo link'];
  if (k === 't' || (k !== 'esito' && s.done[k].length < 2)) return [2, `Aspetti ${n}`];
  if (d && !d.ok && d.by === io) return [2, `Aspetti la conferma di ${n}`];
  return [0, d && !d.ok ? `${n} propone un accordo` : 'Risposte scoperte: tocca a te'];
}
const elenco = righe => metti('partite', `<section class="carta"><h1>Le mie partite</h1><div class="giu"><p>${io() ? 'Le ritrovi su ogni telefono da cui entri con la tua email.' : 'Le vedi solo tu, su questo telefono.'}</p>${righe}</div><div class="spazio"></div>
  <div class="giu"><button class="b" data-a="nuova">Nuova partita</button><button class="link" data-a="casa">Torna all’inizio</button>${PIEDE}</div></section>`, '#9BE3B4', '#22131F');
async function partite() {
  if (vista !== 'partite') { elenco('<p>Un momento…</p>'); await sincronizza(); }
  const r = await Promise.all(stanze().map(async c => { try { const s = await rpc('game_state', { p_code: c, p_token: mem.get('s.' + c) }); await testi(s, c, mem.get('s.' + c)); return [c, s.deck ? prepara(s) : s]; } catch { return [c, null]; } }));
  if (vista !== 'partite') return;
  for (const [c, s] of r) if (s?.error === 'gone') mem.del('s.' + c);
  const vive = r.filter(([, s]) => !s?.error).map(([c, s]) => [c, s, s ? turno(s) : [4, 'Connessione assente']]).sort((a, b) => a[2][0] - b[2][0]);
  const html = vive.map(([c, s, t]) => { const k = s?.deck[s.step], q = !s || k === 'fine' ? '' : ', carta ' + numero(k === 't' ? TORNASOLE.find(x => !s.done[x]?.includes(s.me)) || 't6' : CARTE[k] ? k : 't6', s);
    return `<button class="r partita${t[0] ? '' : ' mia'}" data-a="va" data-c="${c}">${viso(s ? 3 - s.me : 2, s?.players[3 - s.me] ? 'ok' : 'boh')}<b>${s?.players[3 - s.me] ? esc(s.players[3 - s.me].nick) : 'Stanza ' + segno(c)}</b><i><strong>${t[1]}</strong><br>${s ? PERCORSI[s.kind].nome : ''}${q}</i></button>`; }).join('');
  elenco(html || '<p>Nessuna partita aperta.</p>');
}
setInterval(() => { if (vista === 'partite' && !document.hidden) partite(); }, 6000);

// ---------- partita ----------
function disegna() {
  if (guidaAperta || foglio) return;
  if (chiusa) return ferma('La stanza è chiusa', 'È stata cancellata oppure sono passati 7 giorni. Le risposte non ci sono più.');
  const { now, expires_at, players, ...resto } = S;
  const f = JSON.stringify([resto, Object.keys(players), L.pos, L.aperta, L.cambia, L.via, L.entrato && !L.via && S.players[1].online, L.riassunto, L.ancora, L.esce]);
  if (f === firma) return tic();
  firma = f;
  rinnova();
  const k = S.deck[S.step];
  if (k === 'fine') L.esce = false; else L.ancora = L.riassunto = false;
  if (L.esce) return esce();
  if (L.entrato && !L.via && !S.players[1].online) return entrato();
  if (!S.players[2] && !L.via && !Object.keys(S.done).length) return stanza();
  if (k === 't') return tornasole();
  if (k === 'esito') return semaforo();
  if (k === 'fine') return fine();
  carta(k);
}
const numero = (k, s = S) => { const t = tratto(s).flatMap(x => x === 't' ? TORNASOLE : CARTE[x] && !jolly(x) ? [x] : []); return jolly(k) ? 'jolly' : `${t.indexOf(k) + 1} di ${t.length}`; };
// Il codice sta dopo «?» e non dopo «#»: alcune chat tagliano la parte dopo «#» e allora tutti i link sembrerebbero uguali.
const linkStanza = () => location.origin + location.pathname + '?stanza=' + codice;
const segno = (c = codice) => c.slice(-4).toUpperCase(); // nome breve della stanza, lo vedono tutti e due

function stanza() {
  metti('stanza', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">Ora manda il link</h1>${disegno('home')}
    <div class="sopra giu"><p><strong>Stanza ${segno()}.</strong> Questo link vale per una sola persona: lo apre dal suo telefono e tocca «Entra». Per giocare con qualcun altro crea una nuova partita, con un altro link.</p>
    <p class="indir">${esc(location.host + location.pathname)}?stanza=${codice.slice(0, -4)}<b>${codice.slice(-4)}</b></p>
    <button class="b" data-a="manda">Manda il link</button><div class="due-b"><button class="b due" data-a="copia">Copia il link</button><button class="b due" style="flex:1" data-a="via">Inizia a rispondere</button></div>${avvisamiB() || (inApp ? '' : '<button class="link" data-a="guida">Metti il gioco sulla schermata Home</button>')}</div></section>`, '#8CCBFF', '#22131F');
}
// quando manca ancora il secondo giocatore, ogni schermata d'attesa offre di nuovo il link
const rimanda = () => (S.players[2] ? avvisaB('tocca') : '<button class="b" data-a="manda">Manda di nuovo il link</button>') + avvisamiB();
// avviso nella chat dei due: il gioco prepara il messaggio, lo manda chi gioca
const AVVISI = { tocca: 'Ho risposto, ora tocca a te!', entrato: 'Sono nella stanza, si gioca!', accordo: 'Ti ho fatto una proposta: guarda se ti va bene.', ancora: 'Ti va un’altra partita a Carte scoperte? Decidi tu: la trovi nella nostra stanza.' };
const avvisaB = k => `<button class="b due" data-a="avvisa" data-k="${k}">Avvisa ${esc(nome(altro()))} in chat</button>`;
const entrato = () => metti('entrato', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">Sei nella stanza</h1>${disegno('home')}<div class="sopra giu"><p>${esc(nome(altro()))} adesso non è sul gioco. Manda un messaggio nella vostra chat, e intanto inizia a rispondere.</p>
    <button class="b" data-a="via">Inizia a rispondere</button>${avvisaB('entrato')}</div></section>`, '#8CCBFF', '#22131F');

function scelte(k) {
  const c = CARTE[k], b = L[k] ||= { o: [], v: false, n: '' };
  return `<div class="ops ${c.o.length > 5 || k === 't6' ? 'coppie' : ''}">${c.o.map((t, i) => `<button class="op" data-a="op" data-i="${i}" aria-pressed="${b.o.includes(i)}">${esc(t)}</button>`).join('')}</div>
    <button class="op voce" data-a="voce" aria-pressed="${b.v}">${VOCE}</button>`;
}
const pronta = k => L[k] && (L[k].v || L[k].o.length);

function tornasole() {
  const fatte = TORNASOLE.filter(c => S.done[c]?.includes(S.me)), sue = TORNASOLE.filter(c => S.done[c]?.includes(altro())).length;
  L.pos ??= fatte.length;
  if (L.pos >= 6) return metti('t-attesa', `<section class="carta faccia">${testa()}<h1 style="margin-top:1.4rem">Hai finito la cartina tornasole</h1>${disegno('t2')}
    <div class="sopra giu">${attesa(S.players[altro()] ? `${esc(nome(altro()))} è a ${sue} di 6. Le risposte si scoprono insieme.` : 'L’altra persona non è ancora entrata. Il gioco continua quando apre il tuo link.')}<p>Puoi chiudere e tornare più tardi dallo stesso link.</p>${rimanda()}<button class="b due" data-a="indietro">Rivedi le tue risposte</button>${inApp ? '' : '<button class="link" data-a="guida">Metti il gioco sulla schermata Home</button>'}</div></section>`, CARTE.t2.bg, CARTE.t2.ink);
  const k = TORNASOLE[L.pos], c = CARTE[k], mia = S.answers[k]?.[S.me];
  if (mia && !L[k]) L[k] = { o: [...(mia.o || [])], v: !!mia.v, n: '' };
  metti(k, `<section class="carta">${testa(numero(k))}${disegno(k)}<div class="sopra"><p class="tema">${c.tema}${c.max > 1 ? `, scegline fino a ${c.max}` : ''}</p><h1>${c.q}</h1>
    <div class="giu">${scelte(k)}
    <div class="due-b">${L.pos ? '<button class="b due" data-a="indietro">Indietro</button>' : ''}<button class="b" id="invia" data-a="rispondi" data-k="${k}" ${pronta(k) ? '' : 'disabled'}>Avanti</button></div></div></div></section>`, c.bg, c.ink);
}

const COL = { verde: ['#1FA463', 'In comune'], giallo: ['#FFC42E', 'Da parlarne'], rosso: ['#F0392B', 'Da chiarire subito'] };
const calcola = () => esito(S.answers, [nome(1), nome(2)]);
function semaforo() {
  const e = calcola();
  metti('esito', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">La vostra cartina tornasole</h1><div class="sem">${['rosso', 'giallo', 'verde'].map(c => {
    const r = e.filter(x => x.col === c);
    return r.length ? `<div><h2><span class="luce" style="background:${COL[c][0]}"></span>${COL[c][1]}</h2><ul>${r.map(x => `<li>${esc(x.testo)}</li>`).join('')}</ul></div>` : '';
  }).join('')}</div><div class="spazio"></div><div class="giu"><p class="nota">Le risposte sono dichiarate da chi gioca. Non è un voto: è un elenco di cose di cui parlare.</p><button class="b" data-a="avanti">Avanti per entrambi</button></div></section>`, '#FFE3EC', '#22131F');
}

function risposta(k, s) {
  const a = S.answers[k]?.[s] || {};
  if (jolly(k)) return `<div class="r">${viso(s)}<small>${s === S.me ? 'Tu' : esc(nome(s))}</small><b>${a.v ? VOCE : a.n ? esc(a.n) : 'Passo'}</b></div>`;
  return `<div class="r">${viso(s)}<small>${s === S.me ? 'Tu' : esc(nome(s))}</small><b>${a.v ? VOCE : (a.o || []).map(i => esc(CARTE[k].o[i])).join(', ')}</b>${a.n ? `<i>${esc(a.n)}</i>` : ''}</div>`;
}
// la jolly: un tarocco da guardare e una risposta libera. Si puo' sempre passare.
function cartaJolly(k) {
  const c = CARTE[k], t = testiJolly(S.kind), chi = S.done[k] || [], io = chi.includes(S.me), b = L[k] ||= { o: [], v: false, n: '' };
  const tit = `<p class="tema">Carta jolly: ${c.tema}</p><h1>${t.q}</h1>`;
  if (chi.length === 2) return metti(k + 's', `<section class="carta">${testa('Jolly')}${tarocco(k)}<div class="sopra">${tit}<div class="giu"><div class="ris">${risposta(k, 1)}${risposta(k, 2)}</div><p>${t.dopo}</p><button class="b" data-a="avanti">Avanti per entrambi</button></div></div></section>`, c.bg, c.ink);
  if (io) return metti(k + 'a', `<section class="carta faccia">${testa('Jolly')}${tarocco(k)}<div class="sopra">${tit}<div class="giu">${attesa(S.players[altro()] ? `Fatto. Manca ${esc(nome(altro()))}, poi si scopre insieme.` : 'Fatto. Il gioco continua quando l’altra persona apre il tuo link.')}${rimanda()}</div></div></section>`, c.bg, c.ink);
  if (L.aperta !== k) return metti(k, `<section class="carta faccia jolly">${testa('Jolly')}${tarocco(k)}<div class="sopra">${tit}<div class="giu"><p>${chi.length ? `${esc(nome(altro()))} ha già guardato questa carta, tocca a te.` : t.sotto}</p><button class="b" data-a="apri">Rispondi</button></div></div></section>`, c.bg, c.ink);
  metti(k + 'r', `<section class="carta">${testa('Jolly')}${tarocco(k)}<div class="sopra">${tit}<div class="giu"><textarea class="campo" id="nota" rows="2" maxlength="140" aria-label="${t.q}" placeholder="${t.sotto}">${esc(b.n)}</textarea>
    <button class="b" id="invia" data-a="rispondi" data-k="${k}" ${b.n.trim() ? '' : 'disabled'}>Rispondi in segreto</button><div class="due-b"><button class="b due" data-a="passo" data-k="${k}">Passo</button><button class="b due" style="flex:1" data-a="passo" data-k="${k}" data-v="1">Ne parlo a voce</button></div></div></div></section>`, c.bg, c.ink);
}
function carta(k) {
  if (jolly(k)) return cartaJolly(k);
  const c = CARTE[k], chi = S.done[k] || [], io = chi.includes(S.me), tutti = chi.length === 2, lunga = c.q.length > 60 ? 'lunga' : '';
  const tit = `<p class="tema">${c.tema}</p><h1 class="${lunga}">${c.q}</h1>`;
  if (!tutti && !io && L.aperta !== k) return metti(k, `<section class="carta faccia">${testa(numero(k))}${disegno(c.dis || k)}<div class="sopra">${tit}
    <div class="giu">${chi.length ? `<p>${esc(nome(altro()))} ha risposto, tocca a te.</p>` : ''}<button class="b" data-a="apri">Rispondi</button></div></div></section>`, c.bg, c.ink);
  if (!tutti && !io) return metti(k + 'r', `<section class="carta">${testa(numero(k))}<div style="margin-top:1.4rem">${tit}</div><div class="spazio"></div><div>
    <div class="giu">${scelte(k)}<input class="campo" id="nota" maxlength="140" autocomplete="off" aria-label="Aggiungi una parola" placeholder="${CARTE[k].nota || 'Aggiungi una parola, se vuoi'}" value="${esc(L[k].n)}">
    <button class="b" id="invia" data-a="rispondi" data-k="${k}" ${pronta(k) ? '' : 'disabled'}>Rispondi in segreto</button></div></div></section>`, c.bg, c.ink);
  if (!tutti) return metti(k + 'a', `<section class="carta faccia">${testa(numero(k))}${disegno(c.dis || k)}<div class="sopra">${tit}
    <div class="giu">${attesa(S.players[altro()] ? `Hai risposto. Manca ${esc(nome(altro()))}, poi le risposte si scoprono insieme.` : 'Hai risposto. Il gioco continua quando l’altra persona apre il tuo link.')}${rimanda()}</div></div></section>`, c.bg, c.ink);

  const patto = k[0] === 'q' ? `<p>${c.dopo}</p><button class="b" data-a="avanti">Avanti per entrambi</button>` : accordo(k);
  metti(k + 's', `<section class="carta">${testa(numero(k))}<div style="margin-top:1.4rem">${tit}</div><div class="spazio"></div><div class="giu"><div class="ris">${risposta(k, 1)}${risposta(k, 2)}</div>${patto}</div></section>`, c.bg, c.ink);
}

function accordo(k) {
  const c = CARTE[k], d = S.deals[k], lui = esc(nome(altro()));
  const scambio = c.scambio ? `<p><strong>${c.scambio.replace('{lui}', lui)}</strong>, e viceversa.</p>` : '';
  const sopra = `<div class="riga">${k[0] === 'm' ? '' : '<div class="tempo" id="tempo">3:00</div>'}<p>${c.dopo}</p></div>${scambio}`;
  const no = c.no || (k === 'm1' ? 'Per ora non ci vediamo' : 'Non siamo d’accordo, e va bene così');
  const testo = d && (d.kind === 'no' ? `${no}.` : d.body);
  if (d?.ok) return `<div class="patto"><strong>${d.kind === 'ok' ? 'Accordo fatto' : 'Lo avete deciso insieme'}</strong><q>${esc(testo)}</q></div><button class="b" data-a="avanti">Avanti per entrambi</button>`;
  if (d && d.by !== S.me && L.cambia !== k) return `${sopra}<div class="patto"><strong>${lui} propone</strong><q>${esc(testo)}</q><button class="b" data-a="conferma">Confermo</button><button class="b due" data-a="cambia">Propongo altro</button></div>`;
  if (d && d.by === S.me && L.cambia !== k) return `${sopra}<div class="patto"><strong>Hai proposto</strong><q>${esc(testo)}</q>${attesa(`Vale quando conferma anche ${lui}.`)}${avvisaB('accordo')}<button class="link" data-a="cambia">Cambia la proposta</button></div>`;
  const campi = k === 'm1' ? `<input class="campo" id="dove" maxlength="70" autocomplete="off" aria-label="Dove" placeholder="Dove? Un posto pubblico" value="${esc(L.dove)}">
      <input class="campo" id="quando" maxlength="50" autocomplete="off" aria-label="Quando" placeholder="Quando? Es. sabato alle 17" value="${esc(L.quando)}">
      <div><span class="et">Chi offre?</span><div class="ops coppie">${[nome(1), nome(2), 'Si divide'].map((t, i) => `<button class="op" data-a="offre" data-i="${i}" aria-pressed="${L.offre === i}">${esc(t)}</button>`).join('')}</div></div>`
    : `<textarea class="campo" id="testo" rows="2" maxlength="200" aria-label="Il vostro accordo" placeholder="${c.es}">${esc(L['x' + k])}</textarea>`;
  return `${sopra}${campi}<button class="b" data-a="proponi">Proponi l’accordo</button><button class="link" data-a="no">${no}</button>`;
}

// il premio: una carta intera, uguale per entrambi, con una domanda per continuare la chat
let foto = null, fotoDi = '';
function finale() {
  const x = premio(S, codice);
  if (fotoDi !== x.k) { fotoDi = x.k; foto = null; immagine(x, disegno(x.k)).then(b => { if (fotoDi === x.k) foto = new File([b], `carte-scoperte-${x.k}.png`, { type: 'image/png' }); }).catch(() => {}); }
  metti('premio', `<section class="carta premio">${testa()}${disegno(x.k)}<div class="sopra"><p class="tema">Il vostro premio</p><h1>${x.nome}</h1><div class="giu"><p>${x.testo}</p>
    <div class="patto"><strong>Una domanda per stasera</strong><q>${x.domanda}</q><button class="b" data-a="domanda">Manda in chat</button></div>
    <div class="due-b"><button class="b due" data-a="foto">Condividi il premio</button><button class="b due" style="flex:1" data-a="riassunto">Accordi</button></div>${ancoraB()}${io() ? '' : `<button class="link" data-a="iscrizione">${EXTRA ? 'Iscriviti gratis: 100 scenari in più' : 'Iscriviti gratis e ritrova le tue partite'}</button>`}</div></div></section>`, x.bg, x.ink);
}
// un'altra partita: uno propone, l'altro dice si' o no. Nessuno va avanti per forza.
function ancoraB() {
  const p = S.again || {}, lui = esc(nome(altro()));
  if (p.n && p.by === S.me) return `${attesa(`Hai proposto «${GIOCHI[p.n].nome}». Si gioca solo se ${lui} dice di sì.`)}${avvisaB('ancora')}<button class="link" data-a="ritira">Ritira la proposta</button>`;
  if (p.n) return `<button class="b" data-a="ancora">${lui} propone un’altra partita</button>`;
  return `${p.no === altro() ? `<p class="nota">${lui} per ora si ferma qui. Potete riprovare un’altra volta.</p>` : p.stop === altro() ? `<p class="nota">${lui} ha preferito fermarsi prima della fine.</p>` : ''}<button class="b" data-a="ancora">Giochiamo ancora?</button>`;
}
function ancora() {
  const p = S.again || {}, lui = esc(nome(altro()));
  if (p.n && p.by === S.me) { L.ancora = false; return finale(); }
  if (p.n) return metti('proposta', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">${lui} vuole giocare ancora</h1>${disegno('home')}<div class="sopra giu"><div class="patto"><strong>${GIOCHI[p.n].nome}, 6 carte</strong><q>${GIOCHI[p.n].sotto}</q></div><p>Decidi tu. Si gioca solo se vi va a tutti e due, e potete fermarvi quando volete.${p.n === 5 && !io() ? ' Questa partita è per gli iscritti: l’iscrizione è gratuita e richiede un minuto.' : ''}</p>
    <button class="b" data-a="accetta">${p.n === 5 && !io() ? 'Mi iscrivo e gioco' : 'Sì, giochiamo'}</button><button class="b due" data-a="rifiuta">Per ora no</button><button class="link" data-a="chiudiancora">Torna al premio</button></div></section>`, '#FFC42E', '#22131F');
  metti('ancora', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">Un’altra partita?</h1>${disegno('home')}<div class="sopra giu"><p>Scegli quale proporre a ${lui}. Si gioca solo se vi va a tutti e due, nella stessa stanza, e potete fermarvi quando volete.</p>
    ${restano(S).map(n => `<button class="r gioco" data-a="proponigioco" data-n="${n}"><b>${GIOCHI[n].nome}</b><i>${GIOCHI[n].sotto}</i></button>`).join('')}${EXTRA ? `<button class="r gioco" data-a="proponigioco" data-n="5"><b>${GIOCHI[5].nome}</b><i>${GIOCHI[5].sotto}${io() ? '' : ' Per giocarla serve l’iscrizione, gratuita.'}</i></button>` : ''}<button class="link" data-a="chiudiancora">No, per ora basta così</button></div></section>`, '#FFC42E', '#22131F');
}
const esce = () => metti('esce', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">Vuoi fermarti?</h1><div class="giu"><p>Va bene in qualsiasi momento, senza spiegazioni.</p></div><div class="spazio"></div><div class="giu">
    <button class="b" data-a="casa">Continuo più tardi</button><p class="nota">La partita resta com’è: la ritrovi nella pagina iniziale o riaprendo il link.</p>
    <button class="b due" data-a="ferma">Chiudo qui la partita</button><p class="nota">Finisce per tutti e due. Le risposte non ancora scoperte restano segrete.</p><button class="link" data-a="resto">Torno a giocare</button></div></section>`, '#FFE3EC', '#22131F');
function fine() {
  if (L.ancora) return ancora();
  if (!L.riassunto) return finale();
  const mazzo = tratto(S), P = { ...PERCORSI[S.kind || 'nuovi'] }, G = GIOCHI[base(mazzo.at(-2)).at(-1)];
  if (G) Object.assign(P, { testo: 'Un’altra partita insieme, a carte scoperte.' }, G);
  const rossi = S.deck[0] !== 't' ? 0 : calcola().filter(x => x.col === 'rosso').length, m = S.deals[mazzo.at(-2)];
  const fatti = Object.entries(S.deals).filter(([k, d]) => d.ok && d.kind === 'ok' && mazzo.includes(k)), tot = mazzo.filter(k => /^[sm][a-z]?\d/.test(k)).length, scen = G === GIOCHI[5];
  const si = scen ? fatti.length > 0 : m?.ok && m.kind === 'ok';
  const tipo = !m?.ok ? 'Vi siete fermati prima della fine, e va bene così.' : P.testo ? P.testo : !si ? 'Non tutte le carte finiscono con un appuntamento. Salutatevi con gentilezza: avete giocato a carte scoperte.'
    : rossi === 0 ? 'Nessun punto rosso nella vostra cartina tornasole. Il resto ditevelo di persona.'
    : rossi === 1 ? 'C’è un punto da chiarire nella vostra cartina tornasole. Parlatene prima di vedervi.'
    : `Ci sono ${rossi} punti da chiarire nella vostra cartina tornasole. Parlatene prima di vedervi.`;
  metti('fine', `<section class="carta">${testa()}<h1 style="margin-top:1.4rem">${si ? P.si || 'Ci vediamo!' : P.no || 'Strade diverse, va bene così'}</h1>
    <div class="spazio"></div><div class="giu">${si && !scen ? `<div class="patto"><strong>${P.patto || 'Il vostro appuntamento'}</strong><q>${esc(m.body)}</q></div>` : ''}<p>${tipo}</p><p><strong>${fatti.length === 1 ? 'Avete trovato 1 accordo' : `Avete trovato ${fatti.length} accordi`} su ${tot}.</strong></p>
    ${fatti.filter(([k]) => k[0] !== 'm').map(([k, d]) => `<p>${CARTE[k].tema}: ${esc(d.body)}</p>`).join('')}
    ${P.testo && S.kind !== 'nuovi' ? `<p class="nota">${AIUTO.replace('non giocare: ', '')}</p>` : ''}${si && !P.testo ? '<p class="nota">Per il primo incontro scegliete un posto pubblico, dite a una persona di fiducia dove andate e andateci con i vostri mezzi.</p>' : ''}
    <button class="b" data-a="alpremio">Torna al premio</button><button class="link" data-a="${L.sicuro ? 'cancella' : 'sicuro'}">${L.sicuro ? 'Tocca ancora: si cancella per entrambi' : 'Cancella la stanza e le risposte'}</button></div></section>`, '#FFE3EC', '#22131F');
}

// conto alla rovescia uguale sui due telefoni + presenza dell'altro
function tic() {
  if (!S) return;
  const k = S.deck[S.step], t = document.getElementById('tempo'), r = S.revealed_at[k];
  if (t && r) { const s = Math.max(0, Math.min(180, Math.ceil((new Date(r).getTime() + 180000 - Date.now() - scarto) / 1000))); t.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Tempo!'; }
  document.querySelectorAll('.gioc').forEach(e => { const on = +e.dataset.s === S.me || S.players[e.dataset.s]?.online; e.classList.toggle('via', !on); e.title = on ? 'Collegato' : 'Non collegato adesso'; });
}
setInterval(tic, 500);

// ---------- tocchi ----------
const segna = k => { document.querySelectorAll('.op[data-a=op]').forEach(e => e.setAttribute('aria-pressed', L[k].o.includes(+e.dataset.i))); document.querySelector('.op.voce').setAttribute('aria-pressed', L[k].v); document.getElementById('invia').disabled = !pronta(k); };
const attuale = () => S.deck[S.step] === 't' ? TORNASOLE[L.pos] : S.deck[S.step];
async function condividi(text, solo) {
  if (navigator.share) try { return await navigator.share(solo ? { text } : { text, url: linkStanza() }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(solo ? text : `${text} ${linkStanza()}`); avviso('Messaggio copiato. Incollalo in chat.'); } catch { copia(); }
}
async function copia() { try { await navigator.clipboard.writeText(linkStanza()); avviso('Link copiato. Incollalo in chat.'); } catch { prompt('Copia questo link:', linkStanza()); } }
const proponi = (kind, body) => { const k = attuale(); return azione(async () => { await gioco('game_deal', { p_card: k, p_kind: kind, p_body: body }); suona('accordo'); L.cambia = null; firma = ''; if (S) disegna(); }); };
const A = {
  iscrizione() { io() ? account() : iscrizione(); }, chiudifoglio,
  altraemail() { mem.del('codice'); iscrizione(R.perche); },
  nuovocodice() { azione(mandaCodice); },
  novita(e) { const on = e.checked; azione(async () => { const d = await rpc('game_member_news', { p_member: io().t, p_on: on }); if (d.error) return scaduta(); mem.set('io', { ...io(), news: on }); avviso(on ? 'Va bene: ti scriveremo le novità.' : 'Fatto: niente novità per email.'); }); },
  escidaqui() { azione(async () => { await rpc('game_member_out', { p_member: io().t }); esciQui(); A.casa(); avviso('Fatto. Le tue partite ti aspettano.'); }); },
  cancellami(e) { if (!R.sicuro) { R.sicuro = true; e.textContent = 'Tocca ancora: cancella la mia iscrizione'; return; } azione(async () => { await rpc('game_member_delete', { p_member: io().t }); esciQui(); R = {}; A.casa(); avviso('Iscrizione cancellata.'); }); },
  iscritti() { azione(iscritti); },
  async copiaemail() { try { await navigator.clipboard.writeText(R.novita.join(', ')); avviso('Indirizzi copiati.'); } catch { prompt('Copia gli indirizzi:', R.novita.join(', ')); } },
  nuova() { L = {}; scelta(); },
  percorso(e) { L.percorso = e.dataset.k; nuova(); },
  riprendi() { location.hash = stanze()[0]; },
  partite, va(e) { location.hash = e.dataset.c; },
  casa() { history.pushState(null, '', location.pathname); apri(); },
  async avvisami() {
    const p = await Notification.requestPermission();
    if (p !== 'granted') { firma = ''; disegna(); return avviso('Avvisi non attivati. Puoi cambiare idea nelle impostazioni del telefono.'); }
    tentata = codice; firma = '';
    try { await iscrivi(); avviso('Fatto: ti avviso quando tocca a te.'); } catch { avviso('Non riesco ad attivare gli avvisi su questo telefono.'); }
    if (S) disegna();
  },
  ancora() { L.ancora = true; disegna(); }, chiudiancora() { L.ancora = false; disegna(); },
  proponigioco(e) { if (+e.dataset.n === 5 && !io()) return iscrizione('scenari'); const da = S.step; azione(async () => { await gioco('game_again', { p_from: da, p_game: +e.dataset.n }); if (S?.again?.by === S?.me) { L.ancora = false; suona('ancora'); } firma = ''; if (S) disegna(); }); },
  accetta() { if (S.again.n === 5 && !io()) return iscrizione('scenari'); const da = S.step; azione(async () => { await gioco('game_reply', { p_from: da, p_game: S.again.n, p_yes: true }); suona('si'); }); },
  rifiuta() { azione(async () => { await gioco('game_reply', { p_from: S.step, p_game: S.again.n, p_yes: false }); L.ancora = false; firma = ''; if (S) disegna(); }); },
  ritira() { azione(() => gioco('game_reply', { p_from: S.step, p_game: S.again.n, p_yes: false })); },
  ferma() { azione(() => gioco('game_stop', { p_from: S.step })); }, resto() { L.esce = false; disegna(); },
  esci() { if (S?.players[2] && S.deck[S.step] !== 'fine') { L.esce = true; disegna(); } else A.casa(); },
  riassunto() { L.riassunto = true; disegna(); }, alpremio() { L.riassunto = L.sicuro = false; disegna(); },
  domanda() { return condividi(`Domanda per stasera: ${premio(S, codice).domanda}`, true); },
  async foto() {
    if (!foto) return avviso('Un momento, sto preparando l’immagine.');
    if (navigator.canShare?.({ files: [foto] })) try { return await navigator.share({ files: [foto] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(foto); a.download = foto.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); avviso('Immagine scaricata.');
  },
  manda() { return condividi(`Giochiamo a Carte scoperte? Questo link è solo per te (stanza ${segno()}): aprilo dal tuo telefono e tocca «Entra».`); },
  avvisa(e) { return condividi(AVVISI[e.dataset.k]); },
  copia, guida, incolla,
  via() { L.via = true; disegna(); },
  chiudiguida() { guidaAperta = false; history.replaceState(null, '', location.pathname + (codice ? '#' + codice : '')); firma = ''; S || chiusa ? disegna() : home(); },
  async installa() { const i = installa; installa = null; await i?.prompt(); guida(); },
  vailink() { const h = /(?:[?&]stanza=|#)([a-z0-9]{12}(?:~[a-f0-9]{64})?)(?![a-z0-9~])/.exec(document.getElementById('link').value)?.[1]; if (!h) return avviso('Questo link non sembra del gioco. Copialo di nuovo dalla chat.'); location.hash = h; },
  op(e) { const k = attuale(), b = L[k], i = +e.dataset.i, m = CARTE[k].max; b.v = false;
    if (b.o.includes(i)) b.o = b.o.filter(x => x !== i); else if (m === 1) b.o = [i]; else if (b.o.length < m) b.o.push(i); else avviso(`Puoi sceglierne fino a ${m}.`); segna(k); },
  voce() { const k = attuale(); L[k].v = !L[k].v; if (L[k].v) L[k].o = []; segna(k); },
  apri() { L.aperta = attuale(); disegna(); },
  indietro() { L.pos = Math.max(0, L.pos - 1); disegna(); },
  rispondi(e) { const k = e.dataset.k, b = L[k], v = { o: b.o }; if (b.v) v.v = true; if (b.n.trim()) v.n = b.n.trim();
    if (k[0] !== 't') return azione(async () => { await gioco('game_answer', { p_card: k, p_value: v }); if (S) suona(S.done[k]?.length === 2 ? 'scoperte' : 'tocca'); });
    // cartina tornasole: la carta dopo appare subito, le risposte partono in fila
    const p = L.pos, mie = L; L.pos = p + 1; disegna();
    coda = coda.then(async () => { for (let i = 0; ; i++) try { await gioco('game_answer', { p_card: k, p_value: v }); if (k === 't6' && S) suona(S.step ? 'scoperte' : 'tocca'); return; } catch { if (i === 2) { if (L === mie && S) { L.pos = Math.min(L.pos, p); disegna(); } return avviso('Connessione assente. Tocca di nuovo Avanti.'); } await new Promise(r => setTimeout(r, 1000)); } }); },
  passo(e) { const b = L[e.dataset.k]; b.n = ''; b.v = !!e.dataset.v; return A.rispondi(e); },
  avanti() { const da = S.step; azione(() => gioco('game_next', { p_from: da })); },
  offre(e) { L.offre = +e.dataset.i; document.querySelectorAll('[data-a=offre]').forEach(x => x.setAttribute('aria-pressed', x === e)); },
  proponi() { const k = attuale();
    if (k === 'm1') { const d = (L.dove || '').trim(), q = (L.quando || '').trim(); if (!d || !q || L.offre == null) return avviso('Scrivi dove e quando, e scegli chi offre.'); return proponi('ok', `${d}, ${q}. ${L.offre === 2 ? 'Si divide.' : `Offre ${nome(L.offre + 1)}.`}`); }
    const t = (L['x' + k] || '').trim(); if (!t) return avviso('Scrivete l’accordo in una frase.'); proponi('ok', t); },
  no() { proponi('no', ''); },
  cambia() { L.cambia = attuale(); disegna(); },
  conferma() { const k = attuale(), d = S.deals[k]; azione(async () => { await gioco('game_confirm', { p_card: k, p_kind: d.kind, p_body: d.body }); suona('conferma'); }); },
  sicuro() { L.sicuro = true; firma = ''; disegna(); },
  cancella() { azione(async () => { await rpc('game_delete', { p_code: codice, p_token: token }); mem.del('s.' + codice); mem.del('ultima'); A.casa(); avviso('Stanza cancellata.'); }); },
};
$app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b); });
$app.addEventListener('input', e => { const t = e.target, k = S && attuale(); if (t.id === 'nick') L.nick = t.value; if (t.id === 'adulto') L.adulto = t.checked; if (t.dataset.r) R[t.dataset.r] = t.type === 'checkbox' ? t.checked : t.value; if (t.id === 'nota') { L[k].n = t.value; if (jolly(k)) document.getElementById('invia').disabled = !t.value.trim(); } if (t.id === 'testo') L['x' + k] = t.value; if (t.id === 'dove') L.dove = t.value; if (t.id === 'quando') L.quando = t.value; });
$app.addEventListener('submit', e => { e.preventDefault(); azione({ entra, mandaCodice, verifica, completa }[e.target.dataset.f]); });
addEventListener('hashchange', () => { if (location.hash.slice(1) !== codice || !S) apri(); }); addEventListener('popstate', () => { if (location.hash.slice(1) !== codice) apri(); });
// Senza https il telefono non permette di condividere ne' di copiare, e avvisa che il sito non e' sicuro: si passa subito a un indirizzo protetto, con le partite aperte.
async function proteggi() {
  const q = new URLSearchParams(location.search).get('stanza') || '', [h, t] = location.hash.slice(1).split('~'), st = [h, q].find(x => /^[a-z0-9]{12}$/.test(x)) || '';
  const k = stanze().map(c => [c, mem.get('s.' + c)]); if (st && t) k.unshift([st, t]);
  const ch = k.filter(x => /^[a-f0-9]{64}$/.test(x[1])).slice(0, 30).map(x => x.join('-')).join('.');
  const pronto = await fetch('https://cartescoperte.online/config.js', { cache: 'no-store', signal: AbortSignal.timeout?.(6000) }).then(r => r.ok, () => false);
  location.replace((pronto ? 'https://cartescoperte.online/' : 'https://ubipin.it/gioco/') + (ch ? `#sposta~${ch}~${st}` : st ? '#' + st : ''));
}
if (location.protocol === 'http:' && location.hostname.endsWith('cartescoperte.online')) proteggi(); else {
  rpc('game_extra', {}).then(d => { EXTRA = !!d.on; firma = ''; if (S) disegna(); }).catch(() => {});
  apri().then(async () => {
    const m = mem.get('codice');
    if (!io() && m && Date.now() - m.t < 1200000) { R = { email: m.e, perche: m.p }; foglio = true; L.ancora = m.p === 'scenari'; return codiceV(); } // era andato a leggere l'email
    if (io()) { await sincronizza(); if (vista === 'home') home(); }
  });
}
