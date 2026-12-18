# Daimoku – La forza del noi · versione 0.6

App web personale, gratuita, in italiano, utilizzabile senza account e senza dipendenze esterne.

## Aggiornamento del repository già pubblicato

1. Prima di aggiornare, aprire l'app all'indirizzo https://giornifelici.github.io/daimoku/ ed esportare un backup dalle impostazioni. Conservare il file sul dispositivo.
2. Estrarre questo ZIP. Su GitHub aprire il repository `giornifelici/daimoku`.
3. Scegliere **Add file > Upload files** e caricare tutti i file estratti nella radice, sostituendo quelli con lo stesso nome. Non caricare lo ZIP stesso.
4. Confermare **Commit changes**. Attendere la nuova pubblicazione di GitHub Pages.
5. Con connessione disponibile, aprire l'app e ricaricarla. Se è stata installata sulla Home, chiuderla e riaprirla; potrebbe servire una seconda ricarica affinché il nuovo service worker sia attivo.
6. Verificare che in fondo alla schermata compaia “v0.6” e che il diario precedente sia presente. Non cancellare i dati del browser per aggiornare la cache.

## Novità della versione 0.6 · Assistenza durante la pratica

- Nelle impostazioni, alla voce **Durante la recitazione**, puoi scegliere se mantenere acceso lo schermo e se attivare il promemoria sonoro. Entrambi sono attivi per impostazione iniziale.
- Lo schermo viene mantenuto acceso tramite Screen Wake Lock API (richiede un browser compatibile e HTTPS). L'app richiede il blocco all'avvio o alla ripresa del timer, lo rilascia quando premi Pausa o Concludi e salva, e prova a riottenerlo quando l'app torna visibile o ogni 20 secondi se necessario. Non viene inviata alcuna notifica o segnale in rete.
- La campanella, generata sul dispositivo, suona ogni 15 minuti di recitazione per impostazione iniziale (15, 30, 45, 60 minuti ecc.). Puoi scegliere 5, 10, 15, 20, 30 o 60 minuti, oppure disattivarla. Il tempo in pausa non è incluso. Cambiando impostazioni durante una sessione, si applica il nuovo intervallo alle soglie successive.
- Premi **Prova la campanella** per ascoltare il suono. L'audio viene abilitato con un tocco su Avvia/Riprendi; in alcuni casi, ad esempio dopo una ricarica durante una pratica, devi toccare **Attiva audio**. Non sono richiesti microfono o notifiche.
- Mantieni l'app visibile: browser, sistema operativo, blocco manuale, volume, modalità silenziosa e risparmio energetico possono interferire con queste funzioni. La campanella non è una sveglia in background e non riproduce i segnali eventualmente persi quando l'app non era visibile. Mantenere lo schermo acceso può aumentare il consumo della batteria.
- Le nuove preferenze sono incluse nel backup JSON e non cambiano la chiave dello storico. L'aggiornamento mantiene gli obiettivi e le sessioni già salvati sullo stesso browser e indirizzo.

## Fiori, dipinti e immagini della versione 0.5 · Galleria d’arte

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

Test locali superati: sintassi, migrazione e salvataggio, conteggio, obiettivi e cinque modalità di colorazione, cache e immagini, soglie sonore, pause, stato visibile e riacquisizione del blocco dello schermo con API simulate. Non è stato possibile collaudare un browser reale in questo ambiente. Verificare su iPhone/Android dopo l'aggiornamento: il comportamento effettivo dipende dal dispositivo e dalle impostazioni di sistema.

Tutte le opere sono state prodotte con lo strumento integrato di generazione immagini; il catalogo con le indicazioni creative è in OPERE.md.
