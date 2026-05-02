/** @jsx Sand.createElement */

/*
============================================================
INPUT CONTROLLED (props → state + sync)
============================================================
*/
function SyncedInput(props) {
  const [value, setValue] = Sand.useState(props.value);

  // sync props → state (derived state)
  if (props.value !== value) {
    setValue(props.value);
  }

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
  return (
    <div className="card">
      <h3>Counter</h3>

      <p>Value: {props.value}</p>

      <button onClick={() => props.onChange(props.value + 1)}>
        +1
      </button>

      <button onClick={() => props.onChange(0)}>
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
  const [user, setUser] = Sand.useState(props.user);

  // sync props → state
  if (props.user.name !== user.name) {
    setUser(props.user);
  }

  function updateName(name) {
    setUser(prev => ({
      ...prev,
      name
    }));
  }

  return (
    <div className="card">
      <h3>User Profile</h3>

      <p>Name: {user.name}</p>
      <p>Age: {user.age}</p>

      <button onClick={() => updateName("SandJS User")}>
        change name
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

/*
============================================================
APP PRINCIPALE
============================================================
*/
function App() {
  return (
    <div>
      <h1>SandJS Sync Test Engine</h1>

      <SyncController />

      <Counter
        value={10}
        onChange={(v) => console.log("counter:", v)}
      />

      <UserProfile
        user={{ name: "Prince", age: 24 }}
      />

      <ListManager />
    </div>
  );
}

const root = document.getElementById("root");

Sand.render(<App />, root);
