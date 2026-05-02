/** @jsx Sand.createElement */

function Badge() {
  return (
    <span className="badge">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      No build step · JSX natif · Hot reload
    </span>
  );
}

function Hero() {
  return (
    <section className="hero">
      <Badge />
      <h1>
        A tiny React, <span className="grad">in your browser</span>
      </h1>
      <p>
        SandJS est un moteur React-like minimaliste. Écris du JSX, recharge à chaud,
        zéro configuration — directement depuis un fichier HTML.
      </p>
    </section>
  );
}

function Field(props) {
  return (
    <div className="field">
      <label>{props.label}</label>
      <input type={props.type || "text"} placeholder={props.placeholder} />
    </div>
  );
}

function Card() {
  return (
    <div className="container">
      <div className="card">
        <h2 className="card-title">Bienvenue sur SandJS</h2>
        <p className="card-sub">Connecte-toi pour explorer la démo interactive.</p>

        <Field label="Email" type="email" placeholder="you@sandjs.dev" />
        <Field label="Mot de passe" type="password" placeholder="••••••••" />

        <button>Se connecter</button>

        <p className="helper">
          Pas encore de compte ? <a href="#">Créer un compte</a>
        </p>
      </div>

      <div className="features" style={{ marginTop: "20px" }}>
        <span className="pill"><b>2kb</b> · gzipped</span>
        <span className="pill"><b>0</b> · dependencies</span>
        <span className="pill"><b>{"<script>"}</b> · ready</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <div>
      <Hero />
      <Card />
    </div>
  );
}

Sand.render(<App />, document.getElementById("root"));
