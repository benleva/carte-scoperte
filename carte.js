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

// ---- Le partite dopo la prima: 2 = Per ridere, 3 = Più a fondo. Stesso disegno e colore nei tre percorsi, testi diversi. ----
const ASPETTO = {
  q4: ['Figuracce', '#FFA8C5'], q5: ['Colonna sonora', '#2B4BDB', 1], q6: ['Indovina', '#C3A6FF'], s3: ['Scenario', '#8CCBFF'], s4: ['Mettiti nei miei panni', '#FFC42E'], m2: ['La sfida', '#9BE3B4'],
  q7: ['Al buio', '#1C2140', 1], q8: ['Fiducia', '#0B6E7F', 1], q9: ['Futuro', '#3B1540', 1], s5: ['Scenario', '#FF9DBB'], s6: ['Mettiti nei miei panni', '#C9E265'], m3: ['La promessa', '#FFC42E'],
};
const DUE = 'Quale? Scrivilo in due parole';
const ALTRE = {
  // Ci siamo appena conosciuti
  q4: { q: 'La tua ultima figuraccia. Com’è finita?', o: ['Ho riso più di tutti', 'Volevo sparire', 'Forse non se n’è accorto nessuno', 'La racconto ancora a cena', 'Ho fatto finta di niente'], nota: 'Cos’è successo, in due parole', dopo: 'Raccontatela a turno. Vince chi fa ridere di più.' },
  q5: { q: 'Che musica parte quando entri in una stanza?', o: ['Una da ballare', 'Una romantica', 'Rock a tutto volume', 'La sigla di un cartone', 'Silenzio, poi mi scaldo'], nota: 'Il titolo?', dopo: 'Mandatevi la canzone in chat e ascoltatela nello stesso momento.' },
  q6: { q: 'Secondo te, cosa faccio io appena mi sveglio?', o: ['Guardo il telefono', 'Cerco il caffè', 'Rimando la sveglia', 'Canto sotto la doccia', 'Non parlo con nessuno'], dopo: 'Avete indovinato? Ditevi la verità, uno alla volta.' },
  s3: { q: 'Siete su un’isola deserta per un weekend. Di cosa ti occupi?', o: ['Cerco da mangiare', 'Costruisco il riparo', 'Accendo il fuoco', 'Tengo alto il morale', 'Studio come tornare a casa'], dopo: 'Avete 3 minuti. Potete portare una cosa sola, in due: quale?', es: 'Es. Un coltellino, e niente telefono' },
  s4: { q: 'Prima cena a casa di uno dei due, e si brucia tutto. Cosa fai?', o: ['Ordino una pizza', 'Mangio lo stesso e faccio i complimenti', 'Rido fino alle lacrime', 'Cucino con quello che c’è', 'Propongo gelato per cena'], scambio: 'Tu difendi la scelta di {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi scegliete il vostro piano B.', es: 'Es. Pizza, e la prossima volta cucina l’altra persona' },
  m2: { q: 'Una sfida leggera tra voi due, questa settimana. Quale scegli?', o: ['La cosa più buffa vista in giornata', 'Una canzone a testa ogni sera', 'Un indovinello al giorno', 'La ricetta più strana', 'Una parola segreta da infilare in chat'], dopo: 'Scegliete la sfida e cosa vince chi vince.', es: 'Es. Un indovinello al giorno, chi perde offre il gelato', no: 'Per ora nessuna sfida' },
  q7: { q: 'Cosa ti frena di più quando conosci qualcuno?', o: ['La paura di sbagliare persona', 'Il timore di non piacere', 'Una storia passata', 'Il poco tempo', 'Niente, mi butto'], dopo: 'Chi ascolta dice solo «grazie di avermelo detto». Poi scambiatevi.' },
  q8: { q: 'Da cosa capisci che puoi fidarti di qualcuno?', o: ['Mantiene quello che dice', 'Mi fa domande e ascolta', 'Sa chiedere scusa', 'Non mi mette fretta', 'Mi presenta i suoi amici'], dopo: 'Raccontate una volta in cui fidarvi vi ha fatto bene.' },
  q9: { q: 'Tra un anno, cosa vorresti poter raccontare?', o: ['Un viaggio fatto', 'Una casa che sento mia', 'Un amore sereno', 'Un lavoro che mi piace', 'Più tempo per me'], dopo: 'Qual è il primo passo? Datevi un consiglio a vicenda.' },
  s5: { q: 'Uno dei due non risponde ai messaggi da due giorni. Cosa fai?', o: ['Scrivo: tutto bene?', 'Aspetto, avrà da fare', 'Chiamo', 'Ci resto male e non scrivo', 'Mando una battuta'], dopo: 'Avete 3 minuti. Decidete insieme: ogni quanto vi va di sentirvi?', es: 'Es. Un messaggio al giorno, e se siamo di corsa lo diciamo' },
  s6: { q: 'Uno vuole correre, l’altro andare piano. Di cosa hai bisogno?', o: ['Di sapere cosa prova', 'Di tempo, senza pressioni', 'Di vederci più spesso', 'Di poche promesse, ma vere', 'Di dirci le cose subito'], scambio: 'Tu spieghi di cosa ha bisogno {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi scegliete un ritmo che vada bene a entrambi.', es: 'Es. Con calma, e ne riparliamo tra un mese' },
  m3: { q: 'Una promessa piccola, da mantenere davvero. Quale scegli?', o: ['Dirci le cose con sincerità', 'Non sparire senza una parola', 'Rispettare i tempi dell’altra persona', 'Ascoltare prima di rispondere', 'Farci ridere quando serve'], dopo: 'Scrivete la vostra promessa in una frase.', es: 'Es. Se qualcosa non va ce lo diciamo, senza sparire', no: 'Per ora nessuna promessa' },

  // Stiamo insieme
  qi4: { q: 'Qual è la nostra figuraccia più bella?', o: ['Una in vacanza', 'Una con i parenti', 'Una a una festa', 'Una in mezzo alla strada', 'Quella che non si può raccontare'], nota: DUE, dopo: 'Raccontatela a turno. Le due versioni sono uguali?' },
  qi5: { q: 'Qual è la nostra canzone?', o: ['Quella dei primi tempi', 'Quella di un viaggio', 'Quella che cantiamo male in macchina', 'Una che piace solo a me', 'Non l’abbiamo ancora'], nota: 'Il titolo?', dopo: 'Ascoltatela adesso, insieme. Dove eravate la prima volta?' },
  qi6: { q: 'Cosa faccio, senza accorgermene, che ti fa sempre ridere?', o: ['Come ballo', 'Come parlo al telefono', 'Le mie facce', 'Le mie manie in casa', 'Come mi arrabbio per niente'], dopo: 'Imitatevi a vicenda per dieci secondi, con affetto.' },
  si3: { q: 'Siete su un’isola deserta per un weekend. Cosa faresti fare a me?', o: ['Cercare da mangiare', 'Costruire il riparo', 'Accendere il fuoco', 'Tenere alto il morale', 'Niente, meglio di no'], dopo: 'Avete 3 minuti. Pensate a una volta in cui ve la siete cavata insieme: cosa portate sull’isola?', es: 'Es. La tenda di quella vacanza e un mazzo di carte' },
  si4: { q: 'Arrivano gli amici a cena e avete bruciato tutto. Cosa fai?', o: ['Ordino, e non lo diciamo a nessuno', 'Servo lo stesso, con coraggio', 'Rido fino alle lacrime', 'Cucino con quello che c’è', 'Ti lascio i fornelli'], scambio: 'Tu difendi la scelta di {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi scegliete il vostro piano B.', es: 'Es. Pasta per tutti, uno cucina e l’altro intrattiene' },
  mi2: { q: 'Una cosa bella che non facciamo da troppo tempo. Quale rifacciamo?', o: ['Ballare', 'Un gioco da tavolo', 'Una gita di un giorno', 'Un film senza telefoni', 'Uscire come al primo appuntamento'], dopo: 'Scegliete quale e quando. Chi se ne dimentica, cucina.', es: 'Es. Sabato usciamo come al primo appuntamento', no: 'Per ora nessuna sfida' },
  qi7: { q: 'Cosa ti fa più paura per noi due?', o: ['Che diventi solo abitudine', 'Che smettiamo di parlarci', 'Che le fatiche ci allontanino', 'Che uno dei due cambi', 'Niente, mi sento al sicuro'], dopo: 'Chi ascolta non si difende: dice solo «ti ho sentito». Poi scambiatevi.' },
  qi8: { q: 'Quando hai sentito di poter contare su di me?', o: ['Quando stavo male', 'In un problema di famiglia', 'In un periodo di soldi stretti', 'Nelle cose piccole di ogni giorno', 'Vorrei sentirlo di più'], nota: 'Ti ricordi un giorno preciso?', dopo: 'Raccontatelo con i dettagli: dove eravate, cosa vi siete detti.' },
  qi9: { q: 'Tra cinque anni, cosa vorresti vedere di noi?', o: ['Una casa diversa', 'Più viaggi', 'Più tempo insieme', 'Una famiglia più grande', 'Noi due, più sereni'], dopo: 'Qual è il primo passo piccolo, già questo mese?' },
  si5: { q: 'Arriva una lettera: un lavoro bellissimo per uno dei due, ma in un’altra città. Cosa dici?', o: ['Andiamo insieme', 'Proviamo a distanza', 'Restiamo qui', 'Mi serve tempo per pensarci', 'Prima dimmi cosa vuoi tu'], dopo: 'Avete 3 minuti. Come decidete, quando una scelta riguarda tutti e due?', es: 'Es. Nessuno decide da solo, ci diamo una settimana' },
  si6: { q: 'Dopo una giornata pesante mi chiudo in silenzio. Tu, quando capita a te, di cosa hai bisogno?', o: ['Di stare un po’ per conto mio', 'Di un abbraccio', 'Che mi chieda cosa c’è', 'Di un aiuto in casa', 'Di parlarne più tardi'], scambio: 'Tu spieghi di cosa ha bisogno {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi scegliete un segnale che valga per entrambi.', es: 'Es. Dico «pausa», e dopo cena ne parliamo' },
  mi3: { q: 'Una promessa che possiamo mantenere davvero. Quale scegli?', o: ['Dirci grazie più spesso', 'Chiedere, invece di indovinare', 'Una sera a settimana per noi', 'Fare pace prima di dormire', 'Chiedere aiuto se non ce la facciamo'], dopo: 'Scrivete la vostra promessa in una frase.', es: 'Es. Prima di dormire ci diciamo una cosa bella della giornata', no: 'Per ora nessuna promessa' },

  // Ci siamo lasciati
  qe4: { q: 'Di quale figuraccia fatta insieme ridi ancora?', o: ['Una in vacanza', 'Una con i parenti', 'Una a una festa', 'Una in mezzo alla strada', 'Le ho dimenticate tutte'], nota: DUE, dopo: 'Raccontatela a turno. Le due versioni sono uguali?' },
  qe5: { q: 'La nostra canzone. Che effetto ti fa oggi?', o: ['La canto ancora', 'Cambio stazione', 'Mi fa sorridere', 'Mi fa un po’ male', 'Non avevamo una canzone'], nota: 'Il titolo?', dopo: 'Scegliete una canzone nuova, per le persone che siete adesso.' },
  qe6: { q: 'Di quale mia abitudine non senti la mancanza?', o: ['I ritardi', 'Le manie in casa', 'La musica sempre uguale', 'Il telefono in mano', 'Qualcuna, in fondo, mi manca'], dopo: 'Ora ditevene una che invece vi manca, anche solo un po’.' },
  se3: { q: 'Uno scherzo del destino: voi due, un’isola deserta, un weekend. Cosa fai?', o: ['Divido l’isola a metà', 'Organizzo i turni', 'Costruisco subito una barca', 'Ci rido su', 'Ne approfitto per parlare'], dopo: 'Avete 3 minuti. Scrivete la prima regola dell’isola.', es: 'Es. Vietato dire «te l’avevo detto»' },
  se4: { q: 'Gli amici comuni vi mettono ai fornelli insieme, e si brucia tutto. Cosa fai?', o: ['Ordino una pizza per tutti', 'Do la colpa al forno', 'Rido, come una volta', 'Ti lascio i fornelli', 'Servo lo stesso, con coraggio'], scambio: 'Tu difendi la scelta di {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi decidete cosa dire agli amici.', es: 'Es. È una ricetta di famiglia, si mangia così' },
  me2: { q: 'Un gesto un po’ strano, per chiudere con un sorriso. Quale scegli?', o: ['Tre pregi a testa, scritti', 'Ridarci una cosa dimenticata', 'Un brindisi a distanza', 'Una canzone di addio, allegra', 'Nessun gesto, va bene così'], dopo: 'Nessun obbligo: vale solo se va bene a entrambi.', es: 'Es. Tre pregi a testa, scritti stasera', no: 'Per ora nessuna sfida, va bene così' },
  qe7: { q: 'Cosa non mi hai mai detto, quando stavamo insieme?', o: ['Che avevo paura', 'Che mi mancavi anche quando c’eri', 'Che era un periodo felice', 'Che mi serviva aiuto', 'Ti ho detto tutto'], dopo: 'Chi ascolta non si difende: dice solo «grazie di avermelo detto». Poi scambiatevi.' },
  qe8: { q: 'Oggi, cosa ti fa stare in pace con me?', o: ['Parlarci con calma', 'Un po’ di distanza', 'Delle scuse', 'Sapere che stai bene', 'Non ci sono ancora'], dopo: 'Ditevi una cosa che l’altra persona ha fatto bene, anche alla fine.' },
  qe9: { q: 'Cosa mi auguri, da adesso in poi?', o: ['Un amore sereno', 'Più leggerezza', 'Un posto che sia casa', 'Di credere di più in te', 'Tempo per te'], dopo: 'Ditevelo a voce o con un vocale, senza aggiungere «però».' },
  se5: { q: 'Uno dei due ha una nuova storia. Come vorresti saperlo?', o: ['Direttamente da te', 'Da amici comuni', 'Solo se lo chiedo', 'Preferisco non saperlo', 'Va bene in ogni modo'], dopo: 'Avete 3 minuti. Decidete insieme se e come dirvelo.', es: 'Es. Un messaggio breve, prima che lo dicano gli altri' },
  se6: { q: 'Ripensa a quando è finita. Di cosa avevi bisogno?', o: ['Di una spiegazione', 'Di tempo', 'Di un abbraccio', 'Di silenzio', 'Di sapere che era stato importante'], scambio: 'Tu spieghi di cosa aveva bisogno {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi scrivete la frase che avreste voluto sentire.', es: 'Es. È finita, ma è stata importante' },
  me3: { q: 'Da adesso in poi, cosa ci promettiamo?', o: ['Di parlare bene di noi due', 'Di rispettare le distanze', 'Di dirci le cose con calma', 'Di salutarci sempre', 'Niente promesse'], dopo: 'Scrivete la vostra promessa in una frase. Oppure nessuna, e va bene lo stesso.', es: 'Es. Parliamo bene di noi due, sempre', no: 'Per ora nessuna promessa' },
};
for (const [k, c] of Object.entries(ALTRE)) { const [tema, bg, chiaro] = ASPETTO[k[0] + k.at(-1)]; CARTE[k] = { tema, max: 1, bg, ink: chiaro ? '#FFF3DC' : '#22131F', ...c }; }
export const GIOCHI = { // il numero e' quello della carta finale (m2, mi3...) e della tabella game.games
  2: { nome: 'Per ridere', sotto: 'Figuracce, canzoni, un’isola deserta e una sfida.', premio: 'ride', si: 'Sfida lanciata', no: 'Nessuna sfida, va bene così', patto: 'La vostra sfida' },
  3: { nome: 'Più a fondo', sotto: 'Paure, fiducia, futuro e una promessa.', premio: 'chiave', si: 'Promessa fatta', no: 'Nessuna promessa, va bene così', patto: 'La vostra promessa' },
  4: { nome: 'A sorpresa', sotto: 'Sei carte già viste, mescolate. Rispondete come vi sentite oggi.' }, // quando le altre due sono finite, quante volte si vuole
};
GIOCHI[5] = GIOCHI.c = { nome: 'Solo per iscritti', sotto: 'Sei scenari tra i 100 in più: ogni volta diversi.', premio: 'bussola', si: 'Sei situazioni, insieme', no: 'Nessun accordo, va bene così' }; // le sue carte finiscono con «c»
// Scenari per iscritti: i testi arrivano dal database, qui c'e' solo l'aspetto di ogni gruppo (disegno e colori di una carta esistente).
const GRUPPI = { Ruolo: 's2', Tempo: 'q2', Valori: 'q8', Conflitto: 's4', Affetto: 'q3', Futuro: 'q9', 'Primi passi': 'm1', 'Vita insieme': 'qi1', 'Momenti difficili': 's5', Ex: 'me1' };
export function extra(d) {
  for (const [k, x] of Object.entries(d)) { const dis = GRUPPI[x.g] || 's1', { bg, ink } = CARTE[dis];
    CARTE[k] = { tema: x.t, q: x.q, o: x.o, max: 1, bg, ink, dis, es: 'Scrivete il vostro accordo in una frase', ...(x.s ? { scambio: 'Tu difendi la scelta di {lui}', dopo: 'Scambiatevi i ruoli per 3 minuti, poi trovate un accordo.' } : { dopo: 'Avete 3 minuti. Parlatene e trovate una soluzione che vada bene a tutti e due.' }) }; }
}
export const base = k => k.split('x')[0]; // q4x5 = la carta q4 rigiocata nella quinta partita
export const prepara = s => { for (const k of s.deck || []) CARTE[k] ??= CARTE[base(k)]; return s; };
export const restano = s => { const f = [2, 3].filter(n => !s.deck.some(k => k[0] === 'm' && k.at(-1) === String(n) && base(k) === k)); return f.length ? f : [4]; };
// Nella stessa stanza si possono giocare piu' partite: nel mazzo ognuna finisce con «fine».
export const giroOra = s => s.deck.slice(0, s.step).filter(x => x === 'fine').length;
export function tratto(s, g = giroOra(s)) { let n = 0; return s.deck.filter(x => (x === 'fine' ? n++ : n) === g); }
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
