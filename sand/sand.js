const Sand = {};

/*
Stocke les hooks (useState) pour chaque composant.
Chaque composant est identifié par un id (path).
Exemple :
hooksByComponent = {
  "0": [0, "texte"],
  "0.0": [true]
}
*/
const hooksByComponent = {};

/*
Stocke les instances des composants montés dans le DOM.
Permet de re-render uniquement un composant précis.
*/
const componentInstances = {};

/*
Variables globales utilisées pendant le rendu.
currentComponentId : identifie le composant en cours d'exécution
hookIndex : position du hook courant dans le composant
*/
let currentComponentId = null;
let hookIndex = 0;

/*
Références globales vers le DOM et l'arbre JSX courant
*/
Sand.currentRoot = null;
Sand.currentTree = null;

/*
Fonction appelée par Babel quand on utilise JSX.

Exemple :
<div>Hello</div>

devient :

Sand.createElement("div", null, "Hello")
*/
Sand.createElement = function (type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),

      /*
      On nettoie les enfants :
      - on enlève null, undefined, false
      - on aplati les tableaux
      */
      children: children
        .flat()
        .filter((child) => child !== null && child !== undefined && child !== false),
    },
  };
};

/*
Applique les propriétés (props) sur un élément DOM
*/
function setProps(dom, props) {
  Object.keys(props || {}).forEach((key) => {
    if (key === "children") return;

    /*
    Gestion des événements (onClick, onChange...)
    Exemple :
    <button onClick={fn} />
    */
    if (key.startsWith("on") && typeof props[key] === "function") {
      const eventName = key.slice(2).toLowerCase();
      dom.addEventListener(eventName, props[key]);
      return;
    }

    /*
    Gestion de className (équivalent de class en HTML)
    */
    if (key === "className") {
      dom.className = props.className;
      return;
    }

    /*
    Gestion des styles
    Exemple :
    style={{ color: "red" }}
    */
    if (key === "style") {
      Object.assign(dom.style, props.style);
      return;
    }

    /*
    Autres propriétés (type, value, etc.)
    */
    dom[key] = props[key];
  });
}

/*
Fonction principale qui transforme l'arbre JSX en DOM réel.

Elle est récursive : elle s'appelle elle-même pour chaque enfant.
*/
function mount(el, parent, path = "0") {
  /*
  Sécurité : ignorer les valeurs invalides
  */
  if (el === null || el === undefined || el === false || !parent) return;

  /*
  Cas 1 : texte
  Exemple : "Hello"
  */
  if (typeof el === "string" || typeof el === "number") {
    parent.appendChild(document.createTextNode(String(el)));
    return;
  }

  /*
  Cas 2 : composant (fonction)
  Exemple : <App />
  */
  if (typeof el.type === "function") {
    /*
    On sauvegarde le contexte actuel
    */
    const prevComponentId = currentComponentId;
    const prevHookIndex = hookIndex;

    /*
    On entre dans le composant
    path permet d'identifier sa position dans l'arbre
    */
    currentComponentId = path;
    hookIndex = 0;

    /*
    On exécute le composant
    Exemple : App(props)
    */
    const rendered = el.type(el.props || {});

    /*
    Création d'un point d'ancrage dans le DOM.
    Ce point sert à re-render uniquement ce composant plus tard.
    */
    const anchor = document.createElement("span");
    anchor.setAttribute("data-sand-component", path);
    parent.appendChild(anchor);

    /*
    On sauvegarde l'instance du composant
    */
    componentInstances[path] = {
      path,
      parent,
      anchor,
      element: el,
    };

    /*
    On monte le résultat du composant
    */
    mount(rendered, anchor, `${path}.0`);

    /*
    On restaure le contexte précédent
    */
    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;
    return;
  }

  /*
  Cas 3 : élément HTML (div, input, button...)
  */
  const dom = document.createElement(el.type);
  const props = el.props || {};

  /*
  On applique les propriétés
  */
  setProps(dom, props);

  /*
  On monte les enfants
  */
  (props.children || []).forEach((child, index) => {
    mount(child, dom, `${path}.${index}`);
  });

  /*
  On ajoute l'élément au parent
  */
  parent.appendChild(dom);
}

/*
Permet de re-render uniquement un composant spécifique
lorsque son state change.
*/
function rerenderComponent(componentId) {
  const instance = componentInstances[componentId];
  if (!instance) return;

  /*
  Sauvegarde du contexte actuel
  */
  const prevComponentId = currentComponentId;
  const prevHookIndex = hookIndex;

  /*
  On cible le composant à re-render
  */
  currentComponentId = componentId;
  hookIndex = 0;

  /*
  On vide son contenu
  */
  instance.anchor.innerHTML = "";

  /*
  On relance le composant
  */
  const rendered = instance.element.type(instance.element.props || {});

  /*
  On remonte le DOM
  */
  mount(rendered, instance.anchor, `${componentId}.0`);

  /*
  Restauration du contexte
  */
  currentComponentId = prevComponentId;
  hookIndex = prevHookIndex;
}

/*
Fonction principale pour afficher l'application
*/
Sand.render = function (element, container) {
  Sand.currentTree = element;
  Sand.currentRoot = container;

  /*
  On supprime toutes les anciennes instances
  */
  Object.keys(componentInstances).forEach((key) => delete componentInstances[key]);

  /*
  On vide le DOM
  */
  container.innerHTML = "";

  /*
  On lance le rendu
  */
  mount(element, container, "0");
};

/*
Hook useState

Permet de gérer un état local dans un composant
*/
Sand.useState = function (initial) {
  if (currentComponentId === null) {
    throw new Error("useState doit être utilisé dans un composant");
  }

  const componentId = currentComponentId;

  /*
  On récupère le tableau des hooks du composant
  */
  const componentHooks = (hooksByComponent[componentId] ||= []);

  const index = hookIndex;

  /*
  Initialisation du state si nécessaire
  */
  componentHooks[index] = componentHooks[index] ?? initial;

  /*
  Fonction pour mettre à jour le state
  */
  function setState(value) {
    const prev = componentHooks[index];

    componentHooks[index] =
      typeof value === "function" ? value(prev) : value;

    /*
    Re-render du composant uniquement
    */
    rerenderComponent(componentId);
  }

  /*
  On passe au hook suivant
  */
  hookIndex++;

  return [componentHooks[index], setState];
};

/*
Rend Sand accessible globalement dans le navigateur
*/
window.Sand = Sand;