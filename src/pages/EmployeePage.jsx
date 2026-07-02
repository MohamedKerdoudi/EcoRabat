import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import { useEco } from '../hooks/useEco';
import './EmployeePage.css';

function parseParticipantScan(text) {
  const t = text?.trim();
  if (!t) return null;
  if (t.startsWith('ecorabat:user:')) return t.slice('ecorabat:user:'.length);
  return null;
}

export default function EmployeePage() {
  const { addPointsForDeposit, refresh } = useEco();
  const [userId, setUserId] = useState('');
  const [itemType, setItemType] = useState('bouteille');
  const [manualCode, setManualCode] = useState('');
  const [deposit, setDeposit] = useState(null);
  const [msg, setMsg] = useState(null);
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState(false);
  const scannerRef = useRef(null);

  const resetFlow = useCallback(() => {
    setDeposit(null);
    setManualCode('');
    setMsg(null);
  }, []);

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        /* ignore */
      }
      scannerRef.current = null;
    }
    setCamOn(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const finalizeDeposit = useCallback(
    (code) => {
      const c = code?.trim();
      if (!c) {
        setMsg({ type: 'err', text: 'Aucun code scanné ou saisi.' });
        return;
      }
      const participantId = parseParticipantScan(c);
      if (participantId) {
        setUserId(participantId);
        setMsg({
          type: 'ok',
          text: 'Identifiant participant enregistré. Scannez maintenant le code-barres de l’emballage.',
        });
        stopCamera();
        return;
      }
      const depositId = crypto.randomUUID();
      const payload = JSON.stringify({
        v: 1,
        depositId,
        itemType,
        scannedCode: c,
        ts: Date.now(),
      });
      setDeposit({ depositId, payload });
      setMsg({ type: 'ok', text: 'QR du dépôt généré. Attribuez le point au client.' });
      stopCamera();
    },
    [itemType, stopCamera],
  );

  const startCamera = async () => {
    setCamError(false);
    setMsg(null);
    try {
      await stopCamera();
      const html5 = new Html5Qrcode('emp-reader');
      scannerRef.current = html5;
      await html5.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          finalizeDeposit(decodedText);
        },
        () => {},
      );
      setCamOn(true);
    } catch {
      setCamError(true);
      setMsg({
        type: 'err',
        text: 'Caméra indisponible. Utilisez la saisie manuelle ou la simulation.',
      });
    }
  };

  const handleAward = () => {
    const id = userId.trim();
    if (!id) {
      setMsg({ type: 'err', text: 'Saisissez l’identifiant du participant.' });
      return;
    }
    if (!deposit) {
      setMsg({ type: 'err', text: 'Scannez ou simulez d’abord l’emballage.' });
      return;
    }
    const r = addPointsForDeposit(id, { itemType, depositId: deposit.depositId });
    if (!r.ok) setMsg({ type: 'err', text: r.error });
    else {
      setMsg({ type: 'ok', text: '1 point accordé au participant.' });
      refresh();
      resetFlow();
    }
  };

  return (
    <div className="ep">
      <header className="ep-head">
        <Link to="/" className="ep-back">
          ← Accueil
        </Link>
        <h1>Espace employé</h1>
        <p className="ep-sub">Scan de l’emballage, QR du dépôt, attribution du point.</p>
      </header>

      <section className="ep-card">
        <label className="ep-label">
          Identifiant du participant
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Même identifiant que sur son téléphone"
          />
        </label>

        <fieldset className="ep-fieldset">
          <legend>Type d’emballage</legend>
          <label className="ep-radio">
            <input
              type="radio"
              name="item"
              checked={itemType === 'bouteille'}
              onChange={() => setItemType('bouteille')}
            />
            Bouteille d’eau
          </label>
          <label className="ep-radio">
            <input
              type="radio"
              name="item"
              checked={itemType === 'canette'}
              onChange={() => setItemType('canette')}
            />
            Canette
          </label>
        </fieldset>
      </section>

      <section className="ep-card">
        <h2>Scanner l’emballage</h2>
        <p className="ep-hint">
          Le code-barres ou QR sur la bouteille ou la canette. Vous pouvez aussi saisir le code ou
          simuler un scan pour la démo.
        </p>

        <div id="emp-reader" className={camOn ? 'ep-reader on' : 'ep-reader'} />

        <div className="ep-actions">
          {!camOn ? (
            <button type="button" className="ep-btn primary" onClick={startCamera}>
              Activer la caméra
            </button>
          ) : (
            <button type="button" className="ep-btn" onClick={stopCamera}>
              Arrêter la caméra
            </button>
          )}
          <button
            type="button"
            className="ep-btn"
            onClick={() => finalizeDeposit(`SIM-${Date.now()}`)}
          >
            Simuler un scan
          </button>
        </div>

        {camError && (
          <p className="ep-note">
            Autorisez l’accès à la caméra dans le navigateur, ou utilisez HTTPS / localhost.
          </p>
        )}

        <label className="ep-label">
          Code manuel (alternative)
          <div className="ep-row">
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Code-barres ou texte lu"
            />
            <button type="button" className="ep-btn primary" onClick={() => finalizeDeposit(manualCode)}>
              Valider
            </button>
          </div>
        </label>
      </section>

      {deposit && (
        <section className="ep-card ep-qr-section">
          <h2>QR du dépôt (à afficher ou coller sur l’emballage traité)</h2>
          <div className="ep-qr">
            <QRCodeSVG value={deposit.payload} size={200} level="M" includeMargin />
          </div>
          <button type="button" className="ep-btn primary full" onClick={handleAward}>
            Accorder 1 point à ce participant
          </button>
        </section>
      )}

      {msg && <p className={msg.type === 'err' ? 'ep-msg err' : 'ep-msg ok'}>{msg.text}</p>}

      <section className="ep-card ep-note-card">
        <strong>Démo sans serveur :</strong> les données sont enregistrées dans ce navigateur
        (localStorage). Pour un test complet, utilisez le même appareil ou exportez les données
        plus tard avec un backend.
      </section>
    </div>
  );
}
