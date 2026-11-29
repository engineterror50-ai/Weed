# Erba Voglio

Gioco gestionale in pixel art per telefono (in orizzontale): coltivi in serra, vendi in negozio, conosci i tuoi clienti.
Gioco di fantasia: nessuna sostanza reale.

## Come si gioca
- **Serra:** tocca la pianta con la goccia per annaffiarla e quella con la stella per raccoglierla. Toccando un vaso vuoto scegli cosa piantare; passando il dito su più piante fai tutto in una volta.
- **Negozio:** i clienti entrano dalla porta e si mettono in fila. Tocca chi è al bancone per vendergli quello che chiede.
- **Potenzia e Varietà:** vasi, lampade, irrigazione, barattoli, insegna, arredamento, coccinelle, commesso; varietà nuove. Ogni potenziamento si vede nella scena.

## Le regole del progetto
- **Niente richieste impossibili.** I clienti ordinano solo varietà che hai in barattolo o che stai coltivando. Le missioni e le richieste degli habitué riguardano solo cose già sbloccate. I parassiti arrivano solo dal livello 4, con un avviso che spiega cosa fare.
- **Pixel art vera.** Si disegna su una tela piccola (circa 140 pixel d'altezza) ingrandita senza sfocature. Niente immagini esterne: piante, personaggi e oggetti sono disegnati nel codice.
- **Stanze separate,** ognuna a tutto schermo.

## Struttura
Sito statico, nessuna build: `index.html`, `css/stile.css` e gli script in `js/`, caricati in questo ordine:

| File | Cosa contiene |
|---|---|
| `base.js` | tela in pixel, scala, primitive di disegno, testo pixel |
| `dati.js` | varietà, potenziamenti, livelli di sblocco |
| `stato.js` | salvataggio, economia, progressione, missioni |
| `fx.js` | particelle, scritte che salgono, monete, avvisi |
| `audio.js` | suoni sintetizzati e base lo-fi |
| `sprite.js` | piante in 6 stadi, vasi, barattoli, personaggi, icone |
| `voci.js` | le frasi dei clienti, costruite a pezzi |
| `mente.js` | carattere, umore, memoria, habitué, amicizie, chiacchiere |
| `serra.js` | la serra |
| `negozio.js` | il negozio e i clienti |
| `ui.js` | HUD, barra delle stanze, pannelli, menu dei semi, guida, tocchi |
| `main.js` | ciclo principale |
