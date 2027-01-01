// Carte premio: il finale della partita. Ogni partita ne riceve una sola, uguale per entrambi.
import { esito } from './carte.js?v=11';
export const PREMI = {
  sintonia: { nome: 'Cuori in sintonia', bg: '#FFC42E', ink: '#22131F', testo: 'Nessun punto rosso e un incontro fissato. Le due metà combaciano: il resto si scopre di persona.',
    stasera: ['Qual è la prima cosa che hai pensato di me?', 'Cosa ti piacerebbe fare dopo il primo caffè?', 'Cosa devo sapere di te prima di vederci?'] },
  colori: { nome: 'Cuore a due colori', bg: '#8CCBFF', ink: '#22131F', testo: 'Siete diversi, ma vi siete messi d’accordo. Le differenze si incastrano.',
    stasera: ['Qual è la differenza tra noi che ti incuriosisce di più?', 'Cosa vorresti insegnarmi?', 'Cosa vorresti provare insieme a me?'] },
  nodo: { nome: 'Cuore con un nodo', bg: '#0F5B4A', ink: '#FFF3DC', testo: 'Volete vedervi, ma c’è qualcosa da chiarire. I nodi si sciolgono parlando, meglio se prima dell’incontro.',
    stasera: ['Qual è la cosa di me che vuoi capire meglio?', 'Su quale risposta ci siamo sorpresi di più?', 'Cosa ti darebbe tranquillità prima di vederci?'] },
  strade: { nome: 'Due cuori, due strade', bg: '#9BE3B4', ink: '#22131F', testo: 'Per ora nessun incontro. Avete giocato con sincerità, e non è poco.',
    stasera: ['Qual è la risposta di oggi che ti ha colpito di più?', 'Cosa ti porti via da questa partita?', 'C’è una domanda che avresti voluto farmi?'] },
  radici: { nome: 'Cuore con le radici', bg: '#C9E265', ink: '#22131F', testo: 'Avete fatto un patto. Quello che avete costruito insieme tiene.',
    stasera: ['Qual è una cosa che faccio per te e che non mi hai mai detto di notare?', 'Quale altro momento nostro vorresti rivivere?', 'Di cosa vuoi che ci ricordiamo tra dieci anni?'] },
  cantiere: { nome: 'Cuore in cantiere', bg: '#FF9DBB', ink: '#22131F', testo: 'Nessun patto per ora. Ci state lavorando, e un cantiere aperto è meglio di una porta chiusa.',
    stasera: ['Qual è la cosa più piccola che potrei fare domani per te?', 'Quando hai sentito che ti ascoltavo davvero?', 'Da quale pezzo vorresti ricominciare?'] },
  oro: { nome: 'Cuore ricucito d’oro', bg: '#3B1540', ink: '#FFF3DC', testo: 'Avete trovato un finale insieme. La frattura resta, ma riempita d’oro, come i vasi giapponesi riparati.',
    stasera: ['Cosa hai imparato da noi due?', 'Qual è la cosa per cui vorresti ringraziarmi?', 'Che consiglio ci daresti, se fossimo due amici tuoi?'] },
  frattura: { nome: 'Cuore con la frattura', bg: '#C3A6FF', ink: '#22131F', testo: 'Vi fermate qui. La crepa c’è, e va bene così.',
    stasera: ['C’è una cosa che volevi dirmi e non mi hai mai detto?', 'Qual è il ricordo che ti tieni?', 'Cosa ti auguri, da adesso in poi?'] },
};
// Quale premio: conta prima l'ultima carta (incontro, patto o finale), poi la cartina tornasole.
export function premio(s, codice) {
  const ultima = s.deck.at(-2), si = s.deals[ultima]?.kind === 'ok';
  let k;
  if (s.kind === 'insieme') k = si ? 'radici' : 'cantiere';
  else if (s.kind === 'ex') k = si ? 'oro' : 'frattura';
  else {
    const e = esito(s.answers, ['', '']), n = c => e.filter(x => x.col === c).length;
    k = !si ? 'strade' : n('rosso') ? 'nodo' : n('giallo') > n('verde') ? 'colori' : 'sintonia';
  }
  const d = PREMI[k].stasera;
  return { k, ...PREMI[k], domanda: d[parseInt(codice.slice(0, 6), 16) % d.length] };
}
// Immagine 1080x1920 da condividere: solo disegno e nome del premio, mai nomi o risposte.
export async function immagine(p, svg) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1920;
  await document.fonts.load('800 120px Brico');
  g.fillStyle = p.bg; g.fillRect(0, 0, 1080, 1920);
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="950" ').replace('0 0 400 320', '-16 -60 432 380').replace('class="scena"', ''));
  await i.decode(); g.drawImage(i, 0, 300, 1080, 950);
  g.fillStyle = p.ink; g.textAlign = 'center'; if ('fontStretch' in g) g.fontStretch = 'condensed';
  const scrivi = (t, y, px, peso, alt) => { g.font = `${peso} ${px}px Brico, sans-serif`; let r = '', righe = []; for (const w of t.split(' ')) { if (r && g.measureText(r + ' ' + w).width > 920) { righe.push(r); r = w; } else r = r ? r + ' ' + w : w; } righe.push(r); righe.forEach((x, n) => g.fillText(x, 540, y + n * alt)); return y + righe.length * alt; };
  scrivi('Carte scoperte', 230, 76, 800, 80);
  const y = scrivi(p.nome, 1400, 136, 800, 128); scrivi(p.testo, y + 10, 46, 500, 62);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
