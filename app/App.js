/** @jsx Sand.createElement */

/*
============================================================
INPUT CONTROLLED (props → state + sync)
============================================================
*/
function SyncedInput(props) {
  const [value, setValue] = Sand.useState(props.value);

  function handleChange(v) {
    setValue(v);
    if (props.onChange) props.onChange(v);
  }

  return (
    <div className="card">
      <h3>Synced Input</h3>

      <input
        value={value}
        onInput={(e) => handleChange(e.target.value)}
        placeholder="type something"
      />

      <p>Local state: {value}</p>
    </div>
  );
}

/*
============================================================
COUNTER CONTROLLED (parent state → child props)
============================================================
*/
function Counter(props) {
  const [value, setValue] = Sand.useState(props.value);
  
  return (
    <div className="card">
      <h3>Counter</h3>

      <p>Value: {value}</p>

      <button onClick={() => setValue(value + 1)}>
        +1
      </button>

      <button onClick={() => setValue(0)}>
        reset
      </button>
    </div>
  );
}

/*
============================================================
WRAPPER (state global + sync bidirectionnelle)
============================================================
*/
function SyncController() {
  const [globalValue, setGlobalValue] = Sand.useState("Hello SandJS");

  return (
    <div>
      <SyncedInput
        value={globalValue}
        onChange={setGlobalValue}
      />

      <div className="card">
        <h3>Parent state</h3>
        <p>{globalValue}</p>
      </div>
    </div>
  );
}

/*
============================================================
OBJECT STATE + SYNC
============================================================
*/
function UserProfile(props) {
  const [index, setIndex] = Sand.useState(0);

  const user = props.users[index];

  function toggleUser() {
    setIndex(i => (i + 1) % props.users.length);
    console.log("users index", index);
  }

  return (
    <div className="card">
      <h3>User Profile</h3>

      <p>Name: {user.name}</p>
      <p>Age: {user.age}</p>

      <button onClick={toggleUser}>
        change user
      </button>
    </div>
  );
}

/*
============================================================
ARRAY STATE TEST
============================================================
*/
function ListManager() {
  const [items, setItems] = Sand.useState(["React", "Vue"]);

  return (
    <div className="card">
      <h3>List Manager</h3>

      {items.map((item, i) => (
        <p key={i}>{item}</p>
      ))}

      <button onClick={() => setItems([...items, "SandJS"])}>
        add
      </button>

      <button onClick={() => setItems(items.slice(0, -1))}>
        remove
      </button>
    </div>
  );
}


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

function LoginHero() {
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

function LoginCard(props) {

  const [isLogged, setIsLogged] = Sand.useState(props.isLogged);

  function handleLogin() {
    setIsLogged(true);
    props.onLogin && props.onLogin();
  }

  return (
    <div className="container">
      <div className="card">
        <h2 className="card-title">Bienvenue sur SandJS</h2>
        <p className="card-sub">Connecte-toi pour explorer la démo interactive.</p>

        <Field label="Email" type="email" placeholder="you@sandjs.dev" />
        <Field label="Mot de passe" type="password" placeholder="••••••••" />

        <button onClick={() => handleLogin()}>Se connecter</button>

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

function Login(props) {

  const [isLogged, setIsLogged] = Sand.useState(props.isLogged);

  function handleLogin() {
    setIsLogged(true);
    props.onLogin && props.onLogin();
  }
  
  return (
    <div>
      <LoginHero />
      <LoginCard 
        isLogged={isLogged}
        onLogin={() => handleLogin()}
      />
    </div>
  );
}

/*
============================================================
APP PRINCIPALE
============================================================
*/
function App() {

  const users = [
    { name: "SandJS User", age: 25 },
    { name: "Another User", age: 30 }
  ];

  const [isLogged, setIsLogged] = Sand.useState(false);

  if (!isLogged) {
    return (<Login 
      isLogged={isLogged}
      onLogin={() => setIsLogged(true)}
    />);
  }

  return (
    <div>
      <h1>SandJS Sync Test Engine</h1>

      <button onClick={() => setIsLogged(false)}>Se déconnecter</button>

      <SyncController />

      <Counter
        value={10}
        onChange={(v) => console.log("counter:", v)}
      />

      <UserProfile
        users={users}
      />

      <ListManager />
    </div>
  );
}

const root = document.getElementById("root");

Sand.render(<App />, root);

