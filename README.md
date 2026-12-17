# Daimoku – La forza del noi · versione 0.5

App web personale, gratuita, in italiano, utilizzabile senza account e senza dipendenze esterne.

## Aggiornamento del repository già pubblicato

1. Prima di aggiornare, aprire l'app all'indirizzo https://giornifelici.github.io/daimoku/ ed esportare un backup dalle impostazioni. Conservare il file sul dispositivo.
2. Estrarre questo ZIP. Su GitHub aprire il repository `giornifelici/daimoku`.
3. Scegliere **Add file > Upload files** e caricare tutti i file estratti nella radice, sostituendo quelli con lo stesso nome. Non caricare lo ZIP stesso.
4. Confermare **Commit changes**. Attendere la nuova pubblicazione di GitHub Pages.
5. Con connessione disponibile, aprire l'app e ricaricarla. Se è stata installata sulla Home, chiuderla e riaprirla; potrebbe servire una seconda ricarica affinché il nuovo service worker sia attivo.
6. Verificare che in fondo alla schermata compaia “v0.5” e che il diario precedente sia presente. Non cancellare i dati del browser per aggiornare la cache.

## Novità della versione 0.5 · Galleria d’arte

- 20 opere originali create con generazione di immagini, incluse in formato JPEG (1440 × 900), ognuna accompagnata da una miniatura per la scelta visiva.
- Quattro collezioni: Giappone, botanica, animali e Italia; galleria filtrabile per categoria. Le quattro immagini stagionali precedenti restano disponibili, e puoi caricare una foto personale. Le vecchie illustrazioni schematiche non sono proposte per nuovi obiettivi, ma restano disponibili per mantenere l’immagine di quelli esistenti.
- La nuova modalità di colorazione predefinita “Fioritura artistica” rivela progressivamente l’opera in isole organiche, a partire da una versione in scala di grigio leggermente calda. Le aree si espandono in modo deterministico, con superficie proporzionale al progresso e bordi morbidi, senza saltare all’indietro. Non si tratta di una segmentazione semantica dei singoli fiori o foglie; le vecchie modalità geometriche ad alto contrasto restano disponibili.
- L’immagine nuova può essere scelta anche per un obiettivo in corso: premi Cambia grafica e Sfoglia la galleria, scegli l’opera e salva; il Daimoku non si azzera.
- Le immagini e le miniature sono ospitate insieme ai file dell’app e pre-caricate dalla cache offline; il primo caricamento richiede connessione e può richiedere più tempo.
- Le immagini sono artistiche, non fotografie documentarie. I luoghi italiani sono rappresentazioni artistiche, non rilievi architettonici. Il catalogo non contiene foto identificate come centri culturali SGI; si può caricare una propria fotografia.

## Funzionalità mantenute dalla versione 0.4

- Obiettivi e immagini in alto, prima del cronometro; immagini grandi (1200 × 750), pulsante Ingrandisci, percentuale e avanzamento numerico in grande, contrasto fra aree colorate e non colorate, contorno di separazione.
- La data di conclusione prevista è orientativa. Le sessioni dalla data di inizio continuano a contribuire anche quando è passata la scadenza, fino al raggiungimento del totale. Gli obiettivi in corso non hanno un comando di eliminazione individuale. Una volta raggiunti, vengono mostrati nell'archivio; possono essere rimossi dall'archivio solo con conferma. La cancellazione integrale/il ripristino esplicito dello storico restano possibili nelle impostazioni.
- Il timer mostra una colorazione in anteprima. Concludi e salva per registrare il Daimoku e confermare la colorazione.
- L'archivio degli obiettivi raggiunti viene ricavato dal diario; se si corregge o cancella una sessione necessaria al traguardo, lo stesso obiettivo può tornare in corso.
- Metodo standard: 50 recitazioni/minuto (1000 ogni 20 minuti). Metodo personale: inserire il numero di Nam myoho renge kyo contati in un minuto. Il ritmo è associato a ogni nuova sessione (anche a quella manuale), fissato all'avvio del timer e conservato nel backup. Il conteggio è una stima convenzionale, non un rilevamento tramite microfono. Le sessioni v0.1–0.3 prive del ritmo vengono interpretate a 50/min, senza ricalcolarle con il nuovo ritmo.
- Le quattro immagini stagionali già incluse sono disponibili anche come soggetti degli obiettivi. La vecchia modalità “rivelazione graduale” è ora una rivelazione dal centro con bordi netti; il mosaico usa 16 tasselli grandi. Restano le illustrazioni schematiche e le immagini personali.
- La chiave localStorage originale `daimoku-v1` resta invariata per conservare i dati sullo stesso browser e indirizzo.

## Privacy e limiti

Le registrazioni sono locali e non scadono automaticamente. Il timer usa l'orologio del dispositivo e attribuisce la sessione al giorno del salvataggio, come nella versione precedente. Browser e sistema operativo possono cancellare i dati del sito; esportare periodicamente il backup JSON, che non è cifrato. Non è previsto il trasferimento automatico tra dispositivi. Le foto personali sono ridimensionate e compresse sul dispositivo. Nessun dato di pratica viene trasmesso a server esterni.

Verificati sintassi JavaScript, struttura ZIP, conversione, migrazione, aggregazione, progressi oltre la scadenza, raggiungimento e rendering su canvas delle cinque modalità mediante test locali. Non è stato possibile eseguire il collaudo browser end-to-end in questo ambiente; verificare il flusso su iPhone/Android dopo l'aggiornamento.

Tutte le opere sono state prodotte con lo strumento integrato di generazione immagini; il catalogo con le indicazioni creative è in OPERE.md.
