import { Link } from 'react-router-dom';
import './Home.css';

function IconQr() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 15h6v6H3v-6zm2 2v2h2v-2H5zm13-2h2v2h-2v-2zm-2 4h2v2h-2v-2zm2 2h2v2h-2v-2zm-4-4h2v2h-2v-2zm-8 0h2v6H6v-6zm4 4h2v2h-2v-2z"
      />
    </svg>
  );
}

function IconMap() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="home">
      <header className="home-top">
        <Link to="/utilisateur" className="home-icon-btn" title="Espace utilisateur">
          <IconQr />
        </Link>
        <Link to="/utilisateur/carte" className="home-icon-btn" title="Carte des collectes">
          <IconMap />
        </Link>
      </header>

      <main className="home-main">
        <img
          className="home-logo"
          src="/logo-ecorabat.png"
          alt="Eco Rbat — Tri et valorisation des déchets, Maroc"
        />
        <p className="home-tagline">Tri &amp; valorisation des déchets — Maroc</p>

        <div className="home-actions">
          <Link className="btn btn-user" to="/utilisateur">
            Espace utilisateur
          </Link>
          <Link className="btn btn-employee" to="/employe">
            Espace employé
          </Link>
        </div>
      </main>
    </div>
  );
}
