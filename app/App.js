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

function Hero(props) {
  return (
    <section className="hero">
      <Badge />

      <h1>
        A tiny React, <span className="grad">{props.title}</span>
      </h1>

      <p>{props.subtitle}</p>
    </section>
  );
}

function Field(props) {
  return (
    <div className="field">
      <label>{props.label}</label>
      <input
        type={props.type || "text"}
        placeholder={props.placeholder}
      />
    </div>
  );
}

function Card(props) {
  return (
    <div className="container">
      <div className="card">
        <h2 className="card-title">
          Bienvenue sur {props.config.title}
        </h2>

        <p className="card-sub">
          Connecte-toi pour explorer la démo interactive.
        </p>

        <Field
          label={props.config.emailLabel}
          type="email"
          placeholder="you@sandjs.dev"
        />

        <Field
          label={props.config.passwordLabel}
          type="password"
          placeholder="••••••••"
        />

        <button>{props.config.buttonText}</button>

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

function Counter() {
  const [count, setCount] = Sand.useState(0);
  console.log("count", count);

  return (
    <div className="card">
      <h2>Counter SandJS</h2>

      <p>{count}</p>

      <button onClick={() => setCount(c => c + 1)}>
        + Increment
      </button>
    </div>
  );
}

function App() {
  const config = {
    title: "SandJS 🚀",
    subtitle:
      "SandJS est un moteur React-like minimaliste. JSX natif, zéro build step.",
    emailLabel: "Email",
    passwordLabel: "Mot de passe",
    buttonText: "Se connecter"
  };

  return (
    <div>
      <Hero title={config.title} subtitle={config.subtitle} />
      <Card config={config} />
      <Counter />
    </div>
  );
}

const root = document.getElementById("root");

Sand.render(<App />, root);
SandHotReload.start(App, root);