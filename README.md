# Erba Voglio

Gioco gestionale in pixel art per telefono (in orizzontale): coltivi in serra, vendi in negozio, conosci i tuoi clienti.
Gioco di fantasia: nessuna sostanza reale.

## Come si gioca
- **Serra:** tocca la pianta con la goccia per annaffiarla e quella con la stella per raccoglierla. Toccando un vaso vuoto scegli cosa piantare; passando il dito su più piante fai tutto in una volta.
- **Negozio:** i clienti entrano dalla porta e si mettono in fila. Tocca chi è al bancone per vendergli quello che chiede.
- **Chill Zone (livello 5):** i clienti si siedono, fumano, rollano, si passano la canna, usano il bong, ridono, chiacchierano e chiedono snack.
- **Magazzino (livello 4):** il raccolto in più va nelle casse; il magazziniere riempie i barattoli da solo; la concia alza i prezzi. In serra il giardiniere lavora da solo.
- **Laboratorio incroci (livello 8):** dal banco LAB in magazzino o dal pannello Varietà. Scegli due genitori, effetto, aromi, obiettivo (resa, potenza, velocità), colore e nome: dopo il mix nasce una varietà tua, con barattolo e cassa. Le prime 10 vendite valgono il 50% in più.
- **Il quartiere:** vite personali che avanzano a ogni visita, amicizie, coppie, litigi e gentilezze anche fuori scena, la Gazzetta della Foglia (un numero al giorno) e Fumo, il social del quartiere. Storie a capitoli con cinque personaggi speciali.
- **Potenzia e Varietà:** vasi, lampade, irrigazione, barattoli, insegna, arredamento, coccinelle, commesso; varietà nuove. Ogni potenziamento si vede nella scena.

## Installare e salvare
- Da Chrome/Android: menu → «Installa app». Da iPhone: Condividi → «Aggiungi alla schermata Home». Il gioco funziona anche senza rete (`sw.js`).
- Opzioni → Salvataggio: **Esporta** copia un codice e scarica un file; **Importa** lo ricarica su un altro telefono.
- A ogni pubblicazione aumentare `VERSIONE` in `sw.js` e aggiungere lì ogni file nuovo.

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
| `mondo.js` | giorno e notte, pioggia, combo, scossoni, fumo |
| `serra.js` | la serra |
| `chill.js` | la Chill Zone, le azioni di chi è seduto, il gatto |
| `magazzino.js` | magazzino, magazziniere, giardiniere |
| `storie.js` | i cinque personaggi con le storie a capitoli |
| `quartiere.js` | vite personali, relazioni fuori scena, Gazzetta, Fumo |
| `eventi.js` | eventi del quartiere e ordini grossi |
| `dialoghi.js` | chiacchierate a scelta con gli habitué, la tua fama |
| `bio.js` | biografie: lavoro, casa, gusti, passato, sogno, paura, segreto e intercalare di ognuno |
| `staff.js` | commesso, magazziniere e giardiniere con carattere, energia e umore |
| `lab.js` | laboratorio incroci: mixa due varietà, scegli effetto, aromi, obiettivo, colore e nome |
| `negozio.js` | il negozio e i clienti |
| `ui.js` | HUD, barra delle stanze, pannelli, menu dei semi, guida, tocchi |
| `main.js` | ciclo principale |
