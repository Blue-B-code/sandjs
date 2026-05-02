/** @jsx Sand.createElement */

function Title(props) {
  return <div className="title">{props.text}</div>;
}

function Form(props) {
  return (
    <div className="card">
      {props.title}
      {props.children}

      <input placeholder="email" />
      <input placeholder="password" />

      <button>{props.buttonText}</button>
    </div>
  );
}

function App() {
  return (
    <div className="container">
      <Title text="Bienvenue dans SandJS 🚀" />

      <Form title={<Title text="Connexion" />} buttonText="Se connecter">
        <p>Interface moderne + clean design 🔥</p>
      </Form>
    </div>
  );
}

const root = document.getElementById("root");

Sand.render(<App />, root);
SandHotReload.start(App, root);