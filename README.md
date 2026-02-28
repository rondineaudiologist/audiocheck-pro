# 🎧 AudioCheck Pro — Guida all'installazione

## Come pubblicare l'app su Vercel (10 minuti, gratis)

### PASSO 1 — Crea un account Vercel
1. Vai su **vercel.com**
2. Clicca "Sign Up" e accedi con Google (il tuo account Gmail)

### PASSO 2 — Carica il progetto
1. Vai su **vercel.com/new**
2. Clicca **"Browse"** e seleziona questa cartella `audiometria`
3. Vercel riconosce automaticamente che è React
4. Clicca **"Deploy"** — attendi 2 minuti

### PASSO 3 — Ottieni il tuo link
Al termine del deploy riceverai un link tipo:
`https://audiocheck-pro.vercel.app`

Quello è il link della tua app! Funziona subito.

---

## Come installare l'app sullo smartphone

### Su iPhone (Safari):
1. Apri il link in **Safari** (non Chrome)
2. Tocca l'icona **Condividi** (quadrato con freccia in su)
3. Scorri e tocca **"Aggiungi a schermata Home"**
4. Dai un nome (es. "AudioCheck") e tocca **"Aggiungi"**
5. L'app appare sulla home come un'app vera ✓

### Su Android (Chrome):
1. Apri il link in **Chrome**
2. Tocca i **tre puntini** in alto a destra
3. Tocca **"Installa app"** o **"Aggiungi a schermata Home"**
4. Conferma → l'app è installata ✓

---

## Struttura file
```
audiometria/
├── public/
│   ├── index.html       # Pagina principale
│   ├── manifest.json    # Configurazione PWA
│   ├── sw.js            # Service worker (offline)
│   ├── icon-192.png     # Icona app
│   └── icon-512.png     # Icona app grande
├── src/
│   ├── App.js           # App principale
│   └── index.js         # Entry point
├── package.json         # Dipendenze
└── vercel.json          # Configurazione deploy
```

## Personalizzazione
Per modificare testi, colori o aggiungere integrazioni reali
(Google Drive API, invio email, SMS OTP) contatta il tuo sviluppatore
o richiedi modifiche tramite Claude.
