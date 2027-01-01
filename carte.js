// Elenco delle carte. Per cambiare una domanda basta modificare il testo qui.
// max = quante risposte si possono scegliere. Non cambiare l'ordine delle opzioni a partite in corso.
export const VOCE = 'Preferisco parlarne a voce';
export const CARTE = {
  t1: { tema: 'Cartina tornasole', q: 'Cosa cerchi?', max: 1, bg: '#FFC42E', ink: '#22131F',
    o: ['Una storia seria', 'Conoscersi senza fretta', 'Qualcosa di leggero', 'Amicizia', 'Non lo so ancora'] },
  t2: { tema: 'Cartina tornasole', q: 'La tua situazione oggi?', max: 1, bg: '#0F5B4A', ink: '#FFF3DC',
    o: ['Single', 'Separato/a', 'Divorziato/a', 'Vedovo/a', 'Sposato/a o in coppia', 'Coppia aperta'] },
  t3: { tema: 'Cartina tornasole', q: 'Che persona ti fa stare bene?', max: 3, bg: '#FFA8C5', ink: '#22131F',
    o: ['Ironica', 'Tranquilla', 'Avventurosa', 'Affettuosa', 'Indipendente', 'Ambiziosa', 'Curiosa', 'Paziente'] },
  t4: { tema: 'Cartina tornasole', q: 'Cosa ti piace?', max: 5, bg: '#8CCBFF', ink: '#22131F',
    o: ['Mare', 'Montagna', 'Cucina', 'Sport', 'Libri', 'Musica', 'Animali', 'Viaggi', 'Cinema', 'Stare a casa'] },
  t5: { tema: 'Cartina tornasole', q: 'Cosa proprio non ti va?', max: 3, bg: '#3B1540', ink: '#FFF3DC',
    o: ['Fumo', 'Gelosia', 'Ritardi', 'Bugie', 'Telefono a tavola', 'Disordine', 'Silenzi lunghi', 'Troppa fretta'] },
  t6: { tema: 'Cartina tornasole', q: 'E i figli?', max: 1, bg: '#C3A6FF', ink: '#22131F',
    o: ['Ne ho', 'Ne vorrei', 'Non ne voglio', 'Vediamo'] },

  q1: { tema: 'Ruolo', q: 'Arriva il conto. Cosa ti fa sentire a tuo agio?', max: 1, bg: '#9BE3B4', ink: '#22131F',
    o: ['Si divide', 'Pago io', 'Mi fa piacere se offre l’altra persona', 'Una volta a testa', 'Paga chi ha invitato'],
    dopo: 'Raccontatevi: da dove viene questa abitudine?' },
  q2: { tema: 'Tempo', q: 'La tua domenica perfetta?', max: 1, bg: '#2B4BDB', ink: '#FFF3DC',
    o: ['A letto fino a tardi', 'Fuori, all’aria aperta', 'Pranzo con famiglia o amici', 'Un posto mai visto', 'Nessun programma'],
    dopo: 'Provate a mettere insieme le due domeniche in una sola.' },
  q3: { tema: 'Affetto', q: 'Da cosa capisci che qualcuno tiene a te?', max: 1, bg: '#0B6E7F', ink: '#FFF3DC',
    o: ['Trova il tempo per me', 'Me lo dice', 'Un abbraccio', 'Mi aiuta senza che lo chieda', 'Si ricorda i dettagli'],
    dopo: 'Raccontate l’ultima volta che vi è successo.' },

  s1: { tema: 'Scenario', q: 'Siete in viaggio e avete perso il treno. È colpa di uno dei due. Cosa fai?', max: 1, bg: '#1C2140', ink: '#FFF3DC',
    o: ['Ci rido su', 'Cerco subito un altro treno', 'Dico che mi dà fastidio, poi passa', 'Sto in silenzio per un po’', 'Cambiamo programma e restiamo lì'],
    dopo: 'Avete 3 minuti. Parlatene in chat o al telefono e decidete insieme: cosa fate adesso?',
    es: 'Es. Prendiamo il treno dopo e chi ha sbagliato offre il gelato' },
  s2: { tema: 'Mettiti nei miei panni', q: 'Vivete insieme. Uno lavora fino a tardi, l’altro fa tutto in casa ed è stanco. Cosa proponi?', max: 1, bg: '#C9E265', ink: '#22131F',
    o: ['Si dividono i compiti, scritti', 'Chi torna tardi cucina nel weekend', 'Si paga un aiuto', 'Chi lavora tardi rallenta', 'Se ne parla ogni settimana'],
    scambio: 'Tu difendi la proposta di {lui}',
    dopo: 'Scambiatevi i ruoli per 3 minuti, poi trovate un accordo.',
    es: 'Es. Due sere a testa in cucina, la domenica si riposa' },

  m1: { tema: 'L’incontro', q: 'Vi vedete per la prima volta. Da dove si comincia?', max: 1, bg: '#FF9DBB', ink: '#22131F',
    o: ['Un caffè di 30 minuti', 'Una passeggiata in centro', 'Un gelato o un aperitivo', 'Una mostra o un mercatino', 'Prima una videochiamata'],
    dopo: 'Questo è lo scenario vero. Scegliete un posto pubblico e mettetevi d’accordo.' },

  // ---- Stiamo insieme ----
  qi1: { tema: "Un bel ricordo", q: "Quale momento insieme rivivresti domani?", max: 1, bg: '#FFC42E', ink: '#22131F',
    o: ["Uno dei primi appuntamenti", "Un viaggio", "Una serata qualunque", "Una festa", "Un momento difficile superato"],
    dopo: "Raccontatelo a turno. Cosa ricorda l’altra persona che tu avevi dimenticato?", nota: "Quale? Scrivilo in due parole" },
  qi2: { tema: "Andata storta", q: "Pensa a una cosa fatta insieme che è andata male. Oggi che effetto ti fa?", max: 1, bg: '#3B1540', ink: '#FFF3DC',
    o: ["Ormai ci rido", "Ci ha unito", "Mi pesa ancora", "Non ne abbiamo mai parlato davvero", "Avrei voluto più aiuto"],
    dopo: "Uno racconta per un minuto, l’altro ascolta senza interrompere. Poi scambiatevi.", nota: "Quale? Scrivilo in due parole" },
  qi3: { tema: "Emozioni", q: "Quando ci siamo sentiti più vicini?", max: 1, bg: '#1C2140', ink: '#FFF3DC',
    o: ["Quando ridevamo", "Quando uno dei due stava male", "Lontano da casa", "In silenzio, senza fare niente", "Prendendo una decisione importante"],
    dopo: "Cosa servirebbe per sentirvi così anche questa settimana?", nota: "Ti ricordi un giorno preciso?" },
  si1: { tema: "Scenario", q: "Avete un giorno libero per rifare una cosa che vi è riuscita bene. Cosa scegli?", max: 1, bg: '#8CCBFF', ink: '#22131F',
    o: ["La nostra gita migliore", "Una cena cucinata insieme", "Una serata con gli amici", "Il posto dove ci siamo conosciuti", "Un giorno senza telefono"],
    dopo: "Avete 3 minuti per scegliere una cosa sola: quale, e quando la rifate?", es: "Es. Domenica torniamo al lago, senza telefoni" },
  si2: { tema: "Mettiti nei miei panni", q: "Torna la discussione che ripetete sempre. Di cosa hai bisogno?", max: 1, bg: '#FFA8C5', ink: '#22131F',
    o: ["Che mi ascolti fino in fondo", "Che mi dica cosa prova", "Una pausa, poi ne riparliamo", "Delle scuse", "Una soluzione pratica"],
    dopo: "Scambiatevi i ruoli per 3 minuti, poi decidete cosa fare la prossima volta.", es: "Es. Dieci minuti di pausa, poi parla chi ha ascoltato", scambio: "Tu spieghi di cosa ha bisogno {lui}" },
  mi1: { tema: "Il patto", q: "Una cosa piccola per noi, questa settimana. Da dove si comincia?", max: 1, bg: '#9BE3B4', ink: '#22131F',
    o: ["Una sera solo per noi", "Un grazie detto ad alta voce", "Un compito in meno per te", "Una passeggiata", "Riparlare di una cosa in sospeso"],
    dopo: "Scrivete il vostro patto: una cosa piccola che ognuno farà davvero.", es: "Es. Giovedì sera a cena fuori, e cucino io sabato", no: "Per ora nessun patto, ne riparliamo" },

  // ---- Ci siamo lasciati ----
  qe1: { tema: "Un bel ricordo", q: "Di noi due, cosa salveresti?", max: 1, bg: '#C9E265', ink: '#22131F',
    o: ["Un viaggio", "Le risate", "Un momento difficile affrontato insieme", "Un posto o una canzone", "Quello che ho imparato"],
    dopo: "Raccontatelo a turno, senza aggiungere «però».", nota: "Quale? Scrivilo in due parole" },
  qe2: { tema: "Andata storta", q: "Cosa è andato storto, secondo te?", max: 1, bg: '#0F5B4A', ink: '#FFF3DC',
    o: ["Ci siamo ascoltati poco", "Volevamo cose diverse", "Era il momento sbagliato", "Abbiamo smesso di impegnarci", "Non l’ho ancora capito"],
    dopo: "Un minuto a testa, senza interrompere. Nessuno deve avere ragione.", nota: "Un momento in cui l’hai capito" },
  qe3: { tema: "Un po’ strano", q: "Se la nostra storia fosse un film, di che genere sarebbe?", max: 1, bg: '#3B1540', ink: '#FFF3DC',
    o: ["Commedia", "Drammatico", "Avventura", "Fantascienza", "Cortometraggio"],
    dopo: "Raccontatevi la scena migliore e quella da tagliare.", nota: "E il titolo?" },
  se1: { tema: "Scenario", q: "Vi ritrovate per caso alla stessa festa. Cosa fai?", max: 1, bg: '#2B4BDB', ink: '#FFF3DC',
    o: ["Vengo a salutarti", "Saluto da lontano", "Ti offro da bere", "Cambio stanza", "Faccio finta di niente, poi ti scrivo"],
    dopo: "Avete 3 minuti. Decidete insieme cosa fare se succede davvero.", es: "Es. Ci salutiamo sempre, due parole e via" },
  se2: { tema: "Mettiti nei miei panni", q: "Un amico comune chiede perché è finita. Cosa racconti?", max: 1, bg: '#FFC42E', ink: '#22131F',
    o: ["La verità, in breve", "Che eravamo diversi", "Che ci vogliamo ancora bene", "Una battuta", "Che preferisco non parlarne"],
    dopo: "Scambiatevi i ruoli per 3 minuti, poi trovate una frase che vada bene a entrambi.", es: "Es. È stata una bella storia ed è finita", scambio: "Tu racconti la versione di {lui}" },
  me1: { tema: "Il finale", q: "Come vi salutate, dopo questa partita?", max: 1, bg: '#C3A6FF', ink: '#22131F',
    o: ["Ci salutiamo bene e basta", "Ci sentiamo ogni tanto", "Da amici", "Con un caffè", "Mi serve tempo"],
    dopo: "Nessun finale è migliore degli altri. Trovatene uno che vada bene a entrambi, oppure fermatevi qui.", es: "Es. Ci facciamo gli auguri e ci vogliamo bene", no: "Per ora ci fermiamo qui" },
};
export const PERCORSI = {
  nuovi: { nome: 'Ci siamo appena conosciuti', invito: 'Dodici carte per chi si è appena conosciuto. L’ultima è il primo incontro.' },
  insieme: { nome: 'Stiamo insieme', invito: 'Sei carte per chi sta insieme: i momenti belli, quelli andati storti e un patto per questa settimana.', si: 'Patto fatto', no: 'Ne riparlate con calma', patto: 'Il vostro patto',
    testo: 'Il gioco aiuta a parlarsi. Se la crisi è seria, un terapeuta di coppia può aiutarvi più di un mazzo di carte.' },
  ex: { nome: 'Ci siamo lasciati', invito: 'Sei carte per due ex: cosa salvare, cosa è andato storto e come salutarsi. In un modo un po’ strano.', si: 'Il vostro finale', no: 'Ci si ferma qui', patto: 'Lo avete scelto insieme',
    testo: 'Avete giocato a carte scoperte. Da qui in poi non dovete niente a nessuno.' },
};
export const TORNASOLE = ['t1', 't2', 't3', 't4', 't5', 't6'];
const lista = a => a.map(x => x.toLowerCase()).join(', ');

// Esito della cartina tornasole: verde = in comune, giallo = da parlarne, rosso = da chiarire subito
export function esito(A, nomi) {
  const out = [], [n1, n2] = nomi;
  const p = (c, s) => { const a = A[c]?.[s] || {}; return { voce: !!a.v, i: a.o || [], t: (a.o || []).map(i => CARTE[c].o[i]).filter(Boolean) }; };
  const add = (col, c, testo) => out.push({ col, c, testo });
  for (const c of TORNASOLE) {
    const a = p(c, 1), b = p(c, 2);
    if (a.voce || b.voce) {
      const chi = a.voce && b.voce ? 'Preferite entrambi' : `${a.voce ? n1 : n2} preferisce`;
      add('giallo', c, `${chi} parlarne a voce.`); continue;
    }
    const x = a.i[0], y = b.i[0], com = a.t.filter(t => b.t.includes(t));
    if (c === 't1') {
      if (x === y) add('verde', c, `Cercate la stessa cosa: ${lista(a.t)}.`);
      else if ((x === 0 && (y === 2 || y === 3)) || (y === 0 && (x === 2 || x === 3))) add('rosso', c, `Cercate cose diverse: ${n1} ${lista(a.t)}, ${n2} ${lista(b.t)}.`);
      else add('giallo', c, `${n1}: ${lista(a.t)}. ${n2}: ${lista(b.t)}.`);
    }
    if (c === 't2') {
      const la = x < 4, lb = y < 4;
      if (la && lb) add('verde', c, 'Dite entrambi di non essere in coppia.');
      else if (x === y) add('giallo', c, `Siete nella stessa situazione: ${lista(a.t)}. Ditevi cosa significa per voi.`);
      else add('rosso', c, `${n1}: ${lista(a.t)}. ${n2}: ${lista(b.t)}. Meglio parlarne prima di tutto.`);
    }
    if (c === 't3' || c === 't4') {
      const v = c === 't3' ? 'Vi fa stare bene una persona' : 'Vi piace a entrambi';
      if (com.length) add('verde', c, `${v}: ${lista(com)}.`);
      else add('giallo', c, `${n1}: ${lista(a.t)}. ${n2}: ${lista(b.t)}.`);
    }
    if (c === 't5') {
      if (com.length) add('verde', c, `Non sopportate le stesse cose: ${lista(com)}.`);
      const sa = a.t.filter(t => !com.includes(t)), sb = b.t.filter(t => !com.includes(t));
      const r = [sa.length && `A ${n1} non va: ${lista(sa)}.`, sb.length && `A ${n2} non va: ${lista(sb)}.`].filter(Boolean);
      if (r.length) add('giallo', c, r.join(' '));
    }
    if (c === 't6') {
      if (x === y) add('verde', c, `Sui figli avete risposto uguale: ${lista(a.t)}.`);
      else if ((x === 2 && y < 2) || (y === 2 && x < 2)) add('rosso', c, `Sui figli siete lontani: ${n1} ${lista(a.t)}, ${n2} ${lista(b.t)}.`);
      else add('giallo', c, `Figli. ${n1}: ${lista(a.t)}. ${n2}: ${lista(b.t)}.`);
    }
  }
  return out;
}
