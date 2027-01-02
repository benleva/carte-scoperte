# Carte scoperte

Un gioco in due, ognuno dal suo telefono. Sito statico senza build, pubblicato con GitHub Pages su https://cartescoperte.online.

- `carte.js`: domande, opzioni e percorsi
- `disegni.js`: illustrazioni e logo
- `jolly.js`: le 10 carte jolly (tarocchi)
- `app.js`: il gioco
- `database/`: schema `game` e funzioni `game_*` su Supabase (già applicati)

A ogni modifica alzare il numero `?v=` in `app.js`, `index.html`, `premi.js` e `jolly.js`: è la versione mostrata nel gioco (v.N) e fa comparire la barra «Aggiorna» a chi ha quella vecchia.

© 2027 Andrea Pernarcic. Tutti i diritti riservati.
