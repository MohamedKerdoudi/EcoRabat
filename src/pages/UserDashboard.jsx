import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useEco } from '../hooks/useEco';
import './UserDashboard.css';

const REWARDS = [
  {
    id: 'transport',
    label: 'Ticket de transport',
    desc: 'Échangez vos points contre un titre de transport.',
  },
  {
    id: 'cafe',
    label: 'Café',
    desc: 'Une boisson chaude offerte chez nos partenaires.',
  },
  {
    id: 'recharge',
    label: 'Recharge téléphonique',
    desc: 'Crédit ou forfait mobile selon les offres du stand.',
  },
];

export default function UserDashboard() {
  const { sessionUserId, profile, saveUserProfile, redeemReward, isVip, refresh } = useEco();
  const [userIdInput, setUserIdInput] = useState(sessionUserId || '');
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [message, setMessage] = useState(null);
  const [selectedRewardId, setSelectedRewardId] = useState('cafe');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const id = userIdInput.trim();
    if (!id) {
      setMessage({ type: 'err', text: 'Choisissez un identifiant (ex. téléphone ou code).' });
      return;
    }
    saveUserProfile(id, displayName.trim());
    setMessage({ type: 'ok', text: 'Profil enregistré. Communiquez cet identifiant au stand.' });
    refresh();
  };

  const handleRedeem = (rewardType) => {
    if (!sessionUserId) return;
    const r = redeemReward(sessionUserId, rewardType);
    if (!r.ok) setMessage({ type: 'err', text: r.error });
    else {
      setMessage({ type: 'ok', text: 'Récompense enregistrée (démo locale).' });
      refresh();
    }
  };

  const vip = isVip(profile);

  return (
    <div className="ud">
      <header className="ud-head">
        <Link to="/" className="ud-back">
          ← Accueil
        </Link>
        <h1>Mon espace</h1>
      </header>

      <section className="ud-card">
        <h2>Mon identifiant</h2>
        <p className="ud-hint">
          Utilisez le même identifiant que l’employé saisit au stand (ex. numéro de téléphone).
        </p>
        <form onSubmit={handleSaveProfile} className="ud-form">
          <label>
            Identifiant
            <input
              value={userIdInput}
              onChange={(e) => setUserIdInput(e.target.value)}
              placeholder="Ex. 0612345678"
              autoComplete="username"
            />
          </label>
          <label>
            Nom (optionnel)
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Votre prénom"
            />
          </label>
          <button type="submit" className="ud-btn-primary">
            Enregistrer
          </button>
        </form>
        {message && (
          <p className={message.type === 'err' ? 'ud-msg err' : 'ud-msg ok'}>{message.text}</p>
        )}
      </section>

      {sessionUserId && profile && (
        <>
          <section className="ud-card ud-highlight">
            <div className="ud-points-row">
              <div>
                <span className="ud-label">Points disponibles</span>
                <p className="ud-points">{profile.points}</p>
              </div>
              <div>
                <span className="ud-label">Total gagné (historique)</span>
                <p className="ud-sub">{profile.totalEarned}</p>
              </div>
            </div>
            {vip && <span className="ud-vip">Membre VIP</span>}
            {!vip && profile.totalEarned > 0 && (
              <p className="ud-vip-hint">
                Encore {50 - profile.totalEarned} point(s) pour devenir VIP.
              </p>
            )}
          </section>

          <section className="ud-card">
            <h2>Mon code participant</h2>
            <p className="ud-hint">L’employé peut scanner ce code pour retrouver votre identifiant.</p>
            <div className="ud-qr">
              <QRCodeSVG value={`ecorabat:user:${sessionUserId}`} size={160} level="M" includeMargin />
            </div>
            <code className="ud-code">{sessionUserId}</code>
          </section>

          <section className="ud-card ud-rewards-card">
            <h2>Récompenses</h2>
            <p className="ud-hint">
              Avec <strong>10 points</strong>, vous pouvez en convertir une partie pour obtenir l’une des
              trois récompenses ci-dessous.
            </p>
            <ul className="ud-reward-list" role="list">
              {REWARDS.map((r) => (
                <li key={r.id}>
                  <label
                    className={`ud-reward-option${selectedRewardId === r.id ? ' is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="reward-choice"
                      value={r.id}
                      checked={selectedRewardId === r.id}
                      onChange={() => setSelectedRewardId(r.id)}
                    />
                    <span className="ud-reward-option-body">
                      <span className="ud-reward-option-title">{r.label}</span>
                      <span className="ud-reward-option-desc">{r.desc}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="ud-btn-convert"
              disabled={profile.points < 10}
              onClick={() => handleRedeem(selectedRewardId)}
            >
              Convertir 10 points pour la récompense choisie
            </button>
            {profile.points < 10 && (
              <p className="ud-reward-need">Il vous manque {10 - profile.points} point(s) pour convertir.</p>
            )}
          </section>

          {profile.history?.length > 0 && (
            <section className="ud-card">
              <h2>Derniers dépôts</h2>
              <ul className="ud-list">
                {profile.history.slice(0, 15).map((h) => (
                  <li key={h.id}>
                    <span className="ud-type">{h.itemType === 'canette' ? 'Canette' : 'Bouteille'}</span>
                    <span className="ud-date">
                      {new Date(h.date).toLocaleString('fr-FR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span className="ud-pts">+{h.points} pt</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {profile.rewards?.length > 0 && (
            <section className="ud-card">
              <h2>Récompenses obtenues</h2>
              <ul className="ud-list">
                {profile.rewards.map((rw, i) => (
                  <li key={i}>
                    <span>
                      {rw.type === 'transport' && 'Ticket de transport'}
                      {rw.type === 'cafe' && 'Café'}
                      {rw.type === 'recharge' && 'Recharge téléphonique'}
                    </span>
                    <span className="ud-date">
                      {new Date(rw.date).toLocaleString('fr-FR', { dateStyle: 'short' })}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <div className="ud-footer-links">
        <Link to="/utilisateur/carte">Voir la carte des collectes</Link>
      </div>
    </div>
  );
}
