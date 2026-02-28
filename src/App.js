import { useState, useEffect, useRef } from "react";

// Simulated data store (replaces Google Drive integration)
const GOOGLE_DRIVE_STORE = {
  patients: [],
  tests: [],
};

const TEST_RESULTS = [
  {
    id: "normoacusico",
    label: "Normoacusico",
    description: "Udito nella norma. Si raccomanda di ripetere il test tra un anno.",
    color: "#22c55e",
    icon: "✓",
    followUp: "Prossimo controllo tra 12 mesi",
    severity: "ok",
  },
  {
    id: "calo_uditivo",
    label: "Sensibilità Uditiva in Calo",
    description: "Rilevata riduzione della sensibilità uditiva. Necessita approfondimento diagnostico.",
    color: "#f59e0b",
    icon: "⚠",
    followUp: "Approfondimento diagnostico consigliato entro 30 giorni",
    severity: "warning",
  },
  {
    id: "specialista",
    label: "Invio a Specialista",
    description: "Si rimanda il paziente a uno specialista otorinolaringoiatra per valutazione approfondita.",
    color: "#ef4444",
    icon: "→",
    followUp: "Visita specialistica otorinolaringoiatrica consigliata",
    severity: "danger",
  },
  {
    id: "tappo_cerume",
    label: "Presenza Tappo di Cerume",
    description: "Rilevata presenza di tappo di cerume. Si rimanda allo specialista per la rimozione.",
    color: "#8b5cf6",
    icon: "⊗",
    followUp: "Rimozione tappo di cerume da specialista",
    severity: "info",
  },
];

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Step indicator
function StepIndicator({ step, totalSteps, labels }) {
  return (
    <div className="step-indicator">
      {labels.map((label, i) => (
        <div key={i} className={`step-item ${i < step ? "done" : i === step ? "active" : "pending"}`}>
          <div className="step-circle">{i < step ? "✓" : i + 1}</div>
          <span className="step-label">{label}</span>
          {i < labels.length - 1 && <div className="step-line" />}
        </div>
      ))}
    </div>
  );
}

// ── STEP 0: Anagrafica ──
function StepAnagrafica({ onNext }) {
  const [form, setForm] = useState({
    nome: "", cognome: "", dataNascita: "", email: "", cellulare: "", medicoCurante: "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = "Campo obbligatorio";
    if (!form.cognome.trim()) e.cognome = "Campo obbligatorio";
    if (!form.dataNascita) e.dataNascita = "Campo obbligatorio";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Email non valida";
    if (!form.cellulare.match(/^\+?[\d\s\-]{9,15}$/)) e.cellulare = "Numero non valido";
    if (!form.medicoCurante.trim()) e.medicoCurante = "Campo obbligatorio";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onNext(form);
  };

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: "" })); };

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-icon">👤</div>
        <h2>Anagrafica Assistito</h2>
        <p>Inserire i dati anagrafici del paziente</p>
      </div>
      <div className="form-grid">
        {[
          { key: "nome", label: "Nome", type: "text", placeholder: "Mario" },
          { key: "cognome", label: "Cognome", type: "text", placeholder: "Rossi" },
          { key: "dataNascita", label: "Data di Nascita", type: "date" },
          { key: "email", label: "Indirizzo Email", type: "email", placeholder: "mario.rossi@email.it" },
          { key: "cellulare", label: "Numero di Cellulare", type: "tel", placeholder: "+39 333 1234567" },
          { key: "medicoCurante", label: "Medico Curante", type: "text", placeholder: "Dott. Giuseppe Bianchi" },
        ].map(({ key, label, type, placeholder }) => (
          <div key={key} className={`form-group ${key === "email" || key === "medicoCurante" ? "full-width" : ""}`}>
            <label>{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={e => f(key, e.target.value)}
              placeholder={placeholder}
              className={errors[key] ? "error" : ""}
            />
            {errors[key] && <span className="error-msg">{errors[key]}</span>}
          </div>
        ))}
      </div>
      <button className="btn-primary" onClick={handleSubmit}>Continua →</button>
    </div>
  );
}

// ── STEP 1: Privacy & Consenso ──
function StepPrivacy({ paziente, onNext }) {
  const [accepted, setAccepted] = useState({ gdpr: false, trattamento: false, comunicazione: false });
  const allAccepted = Object.values(accepted).every(Boolean);

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-icon">🔒</div>
        <h2>Consenso al Trattamento Dati</h2>
        <p>Ai sensi del GDPR 2016/679 è necessario acquisire il consenso</p>
      </div>
      <div className="privacy-patient-info">
        <strong>{paziente.nome} {paziente.cognome}</strong> — {paziente.dataNascita}
      </div>
      <div className="consent-list">
        {[
          { key: "gdpr", title: "Informativa Privacy (GDPR)", text: "Dichiaro di aver letto e compreso l'informativa sul trattamento dei dati personali ai sensi dell'art. 13 del Regolamento UE 2016/679 (GDPR). I dati saranno trattati esclusivamente per finalità sanitarie e conservati in archivio sicuro su Google Drive con accesso limitato al personale autorizzato." },
          { key: "trattamento", title: "Consenso al Trattamento Dati Sanitari", text: "Acconsento al trattamento dei miei dati personali e sanitari, inclusi i risultati del test audiometrico, da parte del centro audiologico. Il trattamento include l'archiviazione digitale dei documenti e dei risultati diagnostici." },
          { key: "comunicazione", title: "Consenso alla Comunicazione via Email", text: "Acconsento all'invio del referto audiometrico tramite posta elettronica all'indirizzo fornito, nel rispetto delle misure di sicurezza previste dalla normativa vigente." },
        ].map(({ key, title, text }) => (
          <div key={key} className={`consent-item ${accepted[key] ? "checked" : ""}`} onClick={() => setAccepted(p => ({ ...p, [key]: !p[key] }))}>
            <div className="consent-checkbox">{accepted[key] ? "✓" : ""}</div>
            <div className="consent-text">
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="btn-primary" onClick={onNext} disabled={!allAccepted}>
        {allAccepted ? "Accetto e Continuo →" : "Accettare tutti i consensi per continuare"}
      </button>
    </div>
  );
}

// ── STEP 2: Documento d'Identità ──
function StepDocumento({ onNext }) {
  const [files, setFiles] = useState({ fronte: null, retro: null });
  const [previews, setPreviews] = useState({ fronte: null, retro: null });
  const frontRef = useRef();
  const retroRef = useRef();

  const handleFile = (side, file) => {
    if (!file) return;
    setFiles(p => ({ ...p, [side]: file }));
    const reader = new FileReader();
    reader.onload = e => setPreviews(p => ({ ...p, [side]: e.target.result }));
    reader.readAsDataURL(file);
  };

  const bothUploaded = files.fronte && files.retro;

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-icon">🪪</div>
        <h2>Scansione Documento d'Identità</h2>
        <p>Caricare fronte e retro del documento di identità</p>
      </div>
      <div className="doc-upload-grid">
        {[
          { side: "fronte", label: "Fronte Documento", ref: frontRef },
          { side: "retro", label: "Retro Documento", ref: retroRef },
        ].map(({ side, label, ref }) => (
          <div key={side} className={`doc-upload-area ${files[side] ? "uploaded" : ""}`} onClick={() => ref.current.click()}>
            <input ref={ref} type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={e => handleFile(side, e.target.files[0])} />
            {previews[side] ? (
              <div className="doc-preview">
                <img src={previews[side]} alt={label} />
                <div className="doc-preview-overlay">
                  <span>✓ {files[side].name}</span>
                  <small>Clicca per cambiare</small>
                </div>
              </div>
            ) : (
              <div className="doc-placeholder">
                <div className="doc-upload-icon">📄</div>
                <strong>{label}</strong>
                <span>Clicca per caricare</span>
                <small>JPG, PNG o PDF</small>
              </div>
            )}
          </div>
        ))}
      </div>
      {bothUploaded && (
        <div className="upload-success">
          <span>✓</span> Documenti caricati correttamente — verranno archiviati in modo sicuro
        </div>
      )}
      <button className="btn-primary" onClick={onNext} disabled={!bothUploaded}>
        {bothUploaded ? "Documenti Acquisiti — Continua →" : "Caricare entrambi i lati del documento"}
      </button>
    </div>
  );
}

// ── STEP 3: Firma OTP ──
function StepOTP({ paziente, onNext }) {
  const [otp, setOtp] = useState(null);
  const [otpInput, setOtpInput] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef([]);

  const sendOTP = () => {
    const code = generateOTP();
    setOtp(code);
    setSent(true);
    setError("");
    setCountdown(120);
    console.log(`[SIMULAZIONE SMS] OTP inviato al ${paziente.cellulare}: ${code}`);
  };

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const arr = [...otpInput];
    arr[i] = val;
    setOtpInput(arr);
    setError("");
    if (val && i < 5) inputRefs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otpInput[i] && i > 0) inputRefs.current[i - 1]?.focus();
  };

  const verifyOTP = () => {
    const entered = otpInput.join("");
    if (entered === otp) {
      setVerified(true);
      setError("");
    } else {
      setError("Codice OTP errato. Riprovare.");
      setOtpInput(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  };

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-icon">🔑</div>
        <h2>Firma Digitale con OTP</h2>
        <p>Verrà inviato un codice OTP al numero <strong>{paziente.cellulare}</strong></p>
      </div>
      {!sent ? (
        <div className="otp-send-area">
          <div className="otp-info-box">
            <p>Il codice OTP a 6 cifre verrà inviato via SMS al numero indicato in fase di registrazione.</p>
            <p>Il codice è valido per <strong>2 minuti</strong>.</p>
          </div>
          <button className="btn-primary" onClick={sendOTP}>📱 Invia Codice OTP</button>
        </div>
      ) : verified ? (
        <div className="otp-verified">
          <div className="verified-icon">✓</div>
          <h3>Firma Digitale Acquisita</h3>
          <p>Il consenso è stato firmato digitalmente con OTP.<br />Timestamp: {new Date().toLocaleString("it-IT")}</p>
          <button className="btn-primary" onClick={onNext}>Procedi al Test →</button>
        </div>
      ) : (
        <div className="otp-verify-area">
          <p className="otp-sent-msg">Codice inviato a <strong>{paziente.cellulare}</strong></p>
          <div className="otp-inputs">
            {otpInput.map((v, i) => (
              <input
                key={i}
                ref={el => inputRefs.current[i] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={v}
                onChange={e => handleOtpChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`otp-digit ${error ? "otp-error" : ""}`}
              />
            ))}
          </div>
          {error && <p className="error-msg-center">{error}</p>}
          <div className="otp-demo-hint">
            💡 Demo: il codice è <strong>{otp}</strong>
          </div>
          <button className="btn-primary" onClick={verifyOTP} disabled={otpInput.join("").length < 6}>
            Verifica Codice OTP
          </button>
          <button className="btn-ghost" onClick={sendOTP} disabled={countdown > 0}>
            {countdown > 0 ? `Reinvia tra ${countdown}s` : "Reinvia codice"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── STEP 4: Esame Audiometrico ──
function StepEsame({ paziente, onNext }) {
  const [result, setResult] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = () => {
    if (!result) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const testRecord = {
        id: Date.now(),
        paziente,
        risultato: result,
        note,
        dataEsame: new Date().toISOString(),
        operatore: "Admin",
      };
      GOOGLE_DRIVE_STORE.tests.push(testRecord);
      onNext(testRecord);
    }, 1500);
  };

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-icon">🎧</div>
        <h2>Risultato Esame Audiometrico</h2>
        <p>Selezionare il risultato del test per <strong>{paziente.nome} {paziente.cognome}</strong></p>
      </div>
      <div className="results-grid">
        {TEST_RESULTS.map(r => (
          <div
            key={r.id}
            className={`result-card severity-${r.severity} ${result?.id === r.id ? "selected" : ""}`}
            onClick={() => setResult(r)}
            style={{ "--result-color": r.color }}
          >
            <div className="result-icon">{r.icon}</div>
            <h3>{r.label}</h3>
            <p>{r.description}</p>
            <div className="result-followup">{r.followUp}</div>
            {result?.id === r.id && <div className="result-selected-badge">✓ Selezionato</div>}
          </div>
        ))}
      </div>
      <div className="form-group">
        <label>Note aggiuntive (opzionale)</label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Annotazioni cliniche aggiuntive..."
          rows={3}
        />
      </div>
      <button className="btn-primary" onClick={handleConfirm} disabled={!result || loading}>
        {loading ? "⏳ Elaborazione in corso..." : "Conferma e Invia Referto →"}
      </button>
    </div>
  );
}

// ── STEP 5: Completato ──
function StepCompletato({ testRecord, onReset }) {
  const { paziente, risultato, dataEsame, note } = testRecord;
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    setTimeout(() => setEmailSent(true), 1000);
  }, []);

  const emailBody = `
Gentile ${paziente.nome} ${paziente.cognome},

in allegato il referto del suo esame audiometrico eseguito il ${formatDate(dataEsame)}.

RISULTATO: ${risultato.label}
${risultato.description}

RACCOMANDAZIONE: ${risultato.followUp}

${note ? `NOTE CLINICHE: ${note}\n` : ""}
Il referto è stato archiviato nel suo fascicolo sanitario.

Cordiali saluti,
Centro Audiologico
  `.trim();

  return (
    <div className="step-content completato">
      <div className="success-animation">
        <div className="success-circle">✓</div>
      </div>
      <h2>Procedura Completata</h2>
      <p>Il processo audiometrico è stato completato con successo.</p>

      <div className="referto-card" style={{ "--result-color": risultato.color }}>
        <div className="referto-header">
          <span className="referto-icon">{risultato.icon}</span>
          <div>
            <strong>REFERTO AUDIOMETRICO</strong>
            <small>{formatDate(dataEsame)}</small>
          </div>
        </div>
        <div className="referto-paziente">
          <strong>{paziente.nome} {paziente.cognome}</strong> — {paziente.dataNascita}<br />
          <span>Medico: {paziente.medicoCurante}</span>
        </div>
        <div className="referto-result" style={{ color: risultato.color }}>
          <h3>{risultato.label}</h3>
          <p>{risultato.description}</p>
          <div className="referto-followup">{risultato.followUp}</div>
        </div>
        {note && <div className="referto-note"><strong>Note:</strong> {note}</div>}
      </div>

      <div className={`email-status ${emailSent ? "sent" : "sending"}`}>
        {emailSent ? (
          <>📧 Email inviata a <strong>{paziente.email}</strong></>
        ) : (
          <>⏳ Invio email in corso a {paziente.email}...</>
        )}
      </div>

      <div className="archive-status">
        📁 Dati archiviati su <strong>Google Drive</strong> — Cartella: Pazienti/{paziente.cognome}_{paziente.nome}
      </div>

      <details className="email-preview">
        <summary>👁 Anteprima Email Inviata</summary>
        <pre>{emailBody}</pre>
      </details>

      <button className="btn-primary" onClick={onReset}>+ Nuovo Paziente</button>
    </div>
  );
}

// ── ARCHIVIO ──
function Archivio({ onClose }) {
  const patients = GOOGLE_DRIVE_STORE.tests;
  return (
    <div className="archivio-overlay">
      <div className="archivio-panel">
        <div className="archivio-header">
          <h2>📁 Archivio Pazienti — Google Drive</h2>
          <button onClick={onClose}>✕</button>
        </div>
        {patients.length === 0 ? (
          <div className="archivio-empty">Nessun paziente archiviato</div>
        ) : (
          <table className="archivio-table">
            <thead>
              <tr><th>Paziente</th><th>Data Esame</th><th>Risultato</th><th>Email</th></tr>
            </thead>
            <tbody>
              {patients.map(t => (
                <tr key={t.id}>
                  <td>{t.paziente.nome} {t.paziente.cognome}</td>
                  <td>{formatDate(t.dataEsame)}</td>
                  <td><span className="badge" style={{ background: t.risultato.color }}>{t.risultato.label}</span></td>
                  <td>{t.paziente.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── APP PRINCIPALE ──
const STEPS = ["Anagrafica", "Privacy", "Documento", "Firma OTP", "Esame", "Completato"];

export default function App() {
  const [step, setStep] = useState(0);
  const [paziente, setPaziente] = useState(null);
  const [testRecord, setTestRecord] = useState(null);
  const [showArchivio, setShowArchivio] = useState(false);

  const handleReset = () => { setStep(0); setPaziente(null); setTestRecord(null); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0a0f1e;
          --surface: #111827;
          --surface2: #1a2235;
          --border: rgba(255,255,255,0.08);
          --accent: #00d4ff;
          --accent2: #7c3aed;
          --text: #e8edf7;
          --text-muted: #6b7a99;
          --success: #22c55e;
          --warning: #f59e0b;
          --danger: #ef4444;
        }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
        }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: 
            radial-gradient(ellipse 60% 40% at 80% 10%, rgba(0,212,255,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 20% 80%, rgba(124,58,237,0.06) 0%, transparent 60%),
            var(--bg);
        }

        /* Header */
        .app-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 2rem;
          border-bottom: 1px solid var(--border);
          background: rgba(10,15,30,0.8);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .app-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .logo-icon {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
        }
        .logo-text h1 {
          font-family: 'DM Serif Display', serif;
          font-size: 1.1rem;
          color: var(--text);
        }
        .logo-text small {
          color: var(--text-muted);
          font-size: 0.72rem;
          display: block;
        }
        .header-actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        /* Step Indicator */
        .step-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 2rem;
          gap: 0;
          overflow-x: auto;
        }
        .step-item {
          display: flex;
          align-items: center;
          gap: 0;
          position: relative;
        }
        .step-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.78rem;
          font-weight: 600;
          border: 2px solid var(--border);
          background: var(--surface);
          color: var(--text-muted);
          transition: all 0.3s;
          flex-shrink: 0;
          z-index: 1;
        }
        .step-item.done .step-circle {
          background: var(--success);
          border-color: var(--success);
          color: white;
        }
        .step-item.active .step-circle {
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border-color: transparent;
          color: white;
          box-shadow: 0 0 16px rgba(0,212,255,0.4);
        }
        .step-label {
          font-size: 0.65rem;
          color: var(--text-muted);
          position: absolute;
          bottom: -20px;
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
        }
        .step-item.active .step-label { color: var(--accent); font-weight: 600; }
        .step-item.done .step-label { color: var(--success); }
        .step-line {
          width: 48px;
          height: 2px;
          background: var(--border);
          flex-shrink: 0;
        }
        .step-item.done + .step-item .step-line,
        .step-item.done .step-line { background: var(--success); }

        /* Main */
        .app-main {
          flex: 1;
          display: flex;
          justify-content: center;
          padding: 3rem 1rem 2rem;
        }

        .step-content {
          width: 100%;
          max-width: 680px;
          animation: fadeSlide 0.4s ease;
        }

        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .step-header {
          text-align: center;
          margin-bottom: 2rem;
        }
        .step-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }
        .step-header h2 {
          font-family: 'DM Serif Display', serif;
          font-size: 1.8rem;
          color: var(--text);
          margin-bottom: 0.4rem;
        }
        .step-header p {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        /* Form */
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group.full-width { grid-column: 1 / -1; }
        .form-group label {
          font-size: 0.78rem;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .form-group input,
        .form-group textarea {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0.7rem 0.9rem;
          color: var(--text);
          font-size: 0.92rem;
          font-family: 'DM Sans', sans-serif;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
          resize: vertical;
        }
        .form-group input:focus,
        .form-group textarea:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(0,212,255,0.1);
        }
        .form-group input.error { border-color: var(--danger); }
        .error-msg { color: var(--danger); font-size: 0.76rem; }

        /* Buttons */
        .btn-primary {
          width: 100%;
          padding: 0.9rem 2rem;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border: none;
          border-radius: 10px;
          color: white;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
          margin-top: 1rem;
        }
        .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(0,212,255,0.25);
        }
        .btn-primary:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .btn-ghost {
          width: 100%;
          padding: 0.7rem;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 10px;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.88rem;
          font-family: 'DM Sans', sans-serif;
          margin-top: 0.5rem;
          transition: all 0.2s;
        }
        .btn-ghost:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
        .btn-ghost:disabled { opacity: 0.4; cursor: not-allowed; }

        .btn-sm {
          padding: 0.5rem 1rem;
          background: rgba(255,255,255,0.06);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.82rem;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .btn-sm:hover { border-color: var(--accent); color: var(--accent); background: rgba(0,212,255,0.05); }

        /* Privacy */
        .privacy-patient-info {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 0.9rem 1.1rem;
          margin-bottom: 1.2rem;
          font-size: 0.9rem;
        }
        .consent-list { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem; }
        .consent-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .consent-item:hover { border-color: rgba(0,212,255,0.3); background: var(--surface2); }
        .consent-item.checked { border-color: var(--success); background: rgba(34,197,94,0.05); }
        .consent-checkbox {
          width: 24px;
          height: 24px;
          border: 2px solid var(--border);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 0.8rem;
          color: var(--success);
          font-weight: bold;
          transition: all 0.2s;
        }
        .consent-item.checked .consent-checkbox { border-color: var(--success); background: var(--success); color: white; }
        .consent-text strong { display: block; margin-bottom: 0.3rem; font-size: 0.88rem; }
        .consent-text p { color: var(--text-muted); font-size: 0.78rem; line-height: 1.5; }

        /* Document upload */
        .doc-upload-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.2rem; }
        .doc-upload-area {
          border: 2px dashed var(--border);
          border-radius: 12px;
          aspect-ratio: 1.6;
          cursor: pointer;
          transition: all 0.2s;
          overflow: hidden;
          position: relative;
        }
        .doc-upload-area:hover { border-color: var(--accent); background: rgba(0,212,255,0.03); }
        .doc-upload-area.uploaded { border-color: var(--success); border-style: solid; }
        .doc-placeholder {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 1rem;
        }
        .doc-upload-icon { font-size: 2rem; }
        .doc-placeholder strong { font-size: 0.88rem; }
        .doc-placeholder span { color: var(--accent); font-size: 0.8rem; }
        .doc-placeholder small { color: var(--text-muted); font-size: 0.72rem; }
        .doc-preview { position: relative; height: 100%; }
        .doc-preview img { width: 100%; height: 100%; object-fit: cover; }
        .doc-preview-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(0,0,0,0.7);
          padding: 0.5rem;
          text-align: center;
        }
        .doc-preview-overlay span { font-size: 0.75rem; color: var(--success); display: block; }
        .doc-preview-overlay small { color: var(--text-muted); font-size: 0.65rem; }
        .upload-success {
          background: rgba(34,197,94,0.1);
          border: 1px solid rgba(34,197,94,0.3);
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 0.85rem;
          color: var(--success);
          margin-bottom: 0.5rem;
        }

        /* OTP */
        .otp-send-area { text-align: center; }
        .otp-info-box {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 1.2rem;
          margin-bottom: 1.5rem;
          line-height: 1.7;
          font-size: 0.9rem;
        }
        .otp-sent-msg { text-align: center; margin-bottom: 1.5rem; color: var(--text-muted); }
        .otp-inputs {
          display: flex;
          gap: 0.6rem;
          justify-content: center;
          margin-bottom: 1rem;
        }
        .otp-digit {
          width: 52px;
          height: 60px;
          text-align: center;
          font-size: 1.5rem;
          font-weight: 700;
          background: var(--surface);
          border: 2px solid var(--border);
          border-radius: 10px;
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          outline: none;
        }
        .otp-digit:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(0,212,255,0.15); }
        .otp-digit.otp-error { border-color: var(--danger); }
        .otp-verified { text-align: center; padding: 1rem; }
        .verified-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, var(--success), #16a34a);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          color: white;
          margin: 0 auto 1.5rem;
          box-shadow: 0 0 30px rgba(34,197,94,0.3);
        }
        .otp-verified h3 { font-family: 'DM Serif Display', serif; font-size: 1.5rem; margin-bottom: 0.5rem; }
        .otp-verified p { color: var(--text-muted); font-size: 0.88rem; line-height: 1.6; }
        .otp-demo-hint {
          background: rgba(245,158,11,0.1);
          border: 1px solid rgba(245,158,11,0.3);
          border-radius: 8px;
          padding: 0.6rem 1rem;
          font-size: 0.82rem;
          color: var(--warning);
          margin-bottom: 1rem;
          text-align: center;
        }
        .error-msg-center { color: var(--danger); font-size: 0.82rem; text-align: center; margin-bottom: 0.5rem; }

        /* Results */
        .results-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.9rem;
          margin-bottom: 1.2rem;
        }
        .result-card {
          background: var(--surface);
          border: 2px solid var(--border);
          border-radius: 12px;
          padding: 1.2rem;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }
        .result-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--result-color);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .result-card:hover { border-color: var(--result-color); transform: translateY(-2px); }
        .result-card:hover::before { opacity: 1; }
        .result-card.selected {
          border-color: var(--result-color);
          background: rgba(255,255,255,0.04);
          box-shadow: 0 0 20px rgba(0,0,0,0.3);
        }
        .result-card.selected::before { opacity: 1; }
        .result-icon { font-size: 1.5rem; margin-bottom: 0.5rem; }
        .result-card h3 { font-size: 0.9rem; font-weight: 600; margin-bottom: 0.4rem; }
        .result-card p { font-size: 0.78rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 0.6rem; }
        .result-followup {
          font-size: 0.72rem;
          color: var(--result-color);
          font-weight: 500;
        }
        .result-selected-badge {
          position: absolute;
          top: 0.6rem;
          right: 0.6rem;
          background: var(--result-color);
          color: white;
          font-size: 0.68rem;
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
          font-weight: 600;
        }

        /* Completato */
        .completato { text-align: center; }
        .success-animation { margin-bottom: 1.5rem; }
        .success-circle {
          width: 90px;
          height: 90px;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          color: white;
          margin: 0 auto;
          animation: pulse 2s ease-in-out infinite;
          box-shadow: 0 0 40px rgba(0,212,255,0.3);
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 40px rgba(0,212,255,0.3); }
          50% { box-shadow: 0 0 60px rgba(0,212,255,0.5); }
        }
        .completato h2 {
          font-family: 'DM Serif Display', serif;
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }
        .completato > p { color: var(--text-muted); margin-bottom: 1.5rem; }

        .referto-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-top: 3px solid var(--result-color);
          border-radius: 12px;
          padding: 1.2rem;
          text-align: left;
          margin-bottom: 1rem;
        }
        .referto-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border);
        }
        .referto-icon { font-size: 1.5rem; }
        .referto-header strong { display: block; font-size: 0.8rem; letter-spacing: 0.08em; }
        .referto-header small { color: var(--text-muted); font-size: 0.75rem; }
        .referto-paziente { margin-bottom: 1rem; font-size: 0.88rem; }
        .referto-paziente span { color: var(--text-muted); font-size: 0.8rem; }
        .referto-result h3 { margin-bottom: 0.4rem; font-size: 1rem; }
        .referto-result p { color: var(--text-muted); font-size: 0.85rem; margin-bottom: 0.5rem; }
        .referto-followup {
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.4rem 0.8rem;
          border-radius: 6px;
          background: rgba(255,255,255,0.05);
          display: inline-block;
        }
        .referto-note {
          margin-top: 0.75rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border);
          font-size: 0.82rem;
          color: var(--text-muted);
        }

        .email-status {
          padding: 0.8rem 1.2rem;
          border-radius: 8px;
          font-size: 0.88rem;
          margin-bottom: 0.75rem;
        }
        .email-status.sending { background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.3); color: var(--warning); }
        .email-status.sent { background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.3); color: var(--success); }
        .archive-status {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }
        .email-preview {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0.75rem;
          text-align: left;
          margin-bottom: 1rem;
        }
        .email-preview summary { cursor: pointer; font-size: 0.85rem; padding: 0.25rem 0; }
        .email-preview pre {
          margin-top: 0.75rem;
          font-size: 0.75rem;
          color: var(--text-muted);
          white-space: pre-wrap;
          font-family: 'DM Sans', sans-serif;
          line-height: 1.6;
        }

        /* Archivio */
        .archivio-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          z-index: 200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          backdrop-filter: blur(4px);
        }
        .archivio-panel {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          width: 100%;
          max-width: 800px;
          max-height: 80vh;
          overflow-y: auto;
        }
        .archivio-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.2rem 1.5rem;
          border-bottom: 1px solid var(--border);
          position: sticky;
          top: 0;
          background: var(--surface);
        }
        .archivio-header h2 { font-family: 'DM Serif Display', serif; font-size: 1.2rem; }
        .archivio-header button {
          background: rgba(255,255,255,0.08);
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          color: var(--text);
          cursor: pointer;
          font-size: 1rem;
        }
        .archivio-empty { padding: 2rem; text-align: center; color: var(--text-muted); }
        .archivio-table { width: 100%; border-collapse: collapse; }
        .archivio-table th {
          padding: 0.75rem 1rem;
          text-align: left;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border);
        }
        .archivio-table td {
          padding: 0.85rem 1rem;
          font-size: 0.88rem;
          border-bottom: 1px solid var(--border);
        }
        .archivio-table tr:last-child td { border-bottom: none; }
        .badge {
          padding: 0.2rem 0.6rem;
          border-radius: 4px;
          font-size: 0.72rem;
          font-weight: 600;
          color: white;
        }

        @media (max-width: 600px) {
          .form-grid { grid-template-columns: 1fr; }
          .form-group.full-width { grid-column: 1; }
          .results-grid { grid-template-columns: 1fr; }
          .doc-upload-grid { grid-template-columns: 1fr; }
          .step-label { display: none; }
          .step-line { width: 24px; }
        }
      `}</style>

      <div className="app">
        <header className="app-header">
          <div className="app-logo">
            <div className="logo-icon">🎧</div>
            <div className="logo-text">
              <h1>AudioCheck Pro</h1>
              <small>Sistema Gestione Esami Audiometrici</small>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-sm" onClick={() => setShowArchivio(true)}>📁 Archivio</button>
          </div>
        </header>

        {step < 5 && (
          <StepIndicator step={step} totalSteps={STEPS.length} labels={STEPS} />
        )}

        <main className="app-main">
          {step === 0 && (
            <StepAnagrafica onNext={data => { setPaziente(data); setStep(1); }} />
          )}
          {step === 1 && (
            <StepPrivacy paziente={paziente} onNext={() => setStep(2)} />
          )}
          {step === 2 && (
            <StepDocumento onNext={() => setStep(3)} />
          )}
          {step === 3 && (
            <StepOTP paziente={paziente} onNext={() => setStep(4)} />
          )}
          {step === 4 && (
            <StepEsame paziente={paziente} onNext={record => { setTestRecord(record); setStep(5); }} />
          )}
          {step === 5 && testRecord && (
            <StepCompletato testRecord={testRecord} onReset={handleReset} />
          )}
        </main>

        {showArchivio && <Archivio onClose={() => setShowArchivio(false)} />}
      </div>
    </>
  );
}
