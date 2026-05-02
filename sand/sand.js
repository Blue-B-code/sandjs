const Sand = {};

/*
===========================================================
STOCKAGE GLOBAL DES HOOKS
===========================================================

Chaque composant fonctionnel a besoin de mémoire.

Problème fondamental :
Une fonction composant est rappelée à chaque render.

Donc sans stockage externe :
- les variables locales sont perdues
- useState ne fonctionnerait pas

Solution :
On stocke les states dans un objet global indexé par composant.
*/
const hooksByComponent = {};

/*
===========================================================
INSTANCES DES COMPOSANTS MONTÉS
===========================================================

But :
Permettre le re-render ciblé d’un composant.

Exemple :
App
 └── Form

Si Form change, on veut éviter de reconstruire App entier.

Donc on stocke :
- le vnode du composant
- son DOM réel
- ses infos de rendu
*/
const componentInstances = {};

/*
===========================================================
CONTEXTE D’EXÉCUTION ACTUEL
===========================================================

Ces variables sont critiques pour useState.

currentComponentId :
→ identifie le composant en cours d’exécution

hookIndex :
→ position du hook dans ce composant

Pourquoi c’est nécessaire ?
Parce que React-like fonctionne par ordre d’appel :
useState(0)
useState(1)

Donc l’ordre doit être strictement identique à chaque render.
*/
let currentComponentId = null;
let hookIndex = 0;

/*
===========================================================
RÉFÉRENCES GLOBALES DE L’APPLICATION
===========================================================

- currentRoot : DOM racine
- currentTree : Virtual DOM actuel

Permet de re-render toute l’app si besoin.
*/
Sand.currentRoot = null;
Sand.currentTree = null;

/*
===========================================================
JSX -> VIRTUAL DOM
===========================================================

Babel transforme JSX en appels JS.

Exemple :
<div>Hello</div>

devient :
Sand.createElement("div", null, "Hello")
*/
Sand.createElement = function (type, props, ...children) {
  console.log("createElement", type, props, children);

  return {
    type,
    props: {
      ...(props || {}),

      /*
      Nettoyage des enfants :
      - supprime null / undefined / false
      - aplati les tableaux imbriqués
      */
      children: children
        .flat()
        .filter(
          (child) =>
            child !== null &&
            child !== undefined &&
            child !== false
        ),
    },
  };
};

/*
===========================================================
APPLIQUER LES PROPS SUR UN DOM RÉEL
===========================================================

Cette fonction fait le lien entre :
Virtual DOM → DOM réel

Elle gère :
- événements
- styles
- className
- attributs HTML
*/
function setProps(dom, newProps, oldProps = {}) {
  const next = newProps || {};

  /*
  -------------------------------------------------------
  SUPPRESSION DES ANCIENS EVENTS
  -------------------------------------------------------

  Important pour éviter accumulation de listeners.

  Exemple :
  onClick change → on retire l’ancien handler
  */
  Object.keys(oldProps).forEach((key) => {
    if (key === "children") return;

    if (key.startsWith("on") && typeof oldProps[key] === "function") {
      const eventName = key.slice(2).toLowerCase();

      if (oldProps[key] !== next[key]) {
        dom.removeEventListener(eventName, oldProps[key]);
      }
    }
  });

  /*
  -------------------------------------------------------
  AJOUT / MISE À JOUR DES PROPS
  -------------------------------------------------------
  */
  Object.keys(next).forEach((key) => {
    if (key === "children") return;

    /*
    GESTION DES EVENTS
    onClick → click
    onInput → input
    */
    if (key.startsWith("on") && typeof next[key] === "function") {
      const eventName = key.slice(2).toLowerCase();

      if (oldProps[key] !== next[key]) {
        dom.addEventListener(eventName, next[key]);
      }
      return;
    }

    switch (key) {
      case "className":
        dom.className = next.className;
        break;

      case "style":
        Object.assign(dom.style, next.style || {});
        break;

      default:
        dom[key] = next[key];
    }
  });
}

/*
===========================================================
CRÉATION DU DOM INITIAL (MOUNT)
===========================================================

Cette fonction transforme :
Virtual DOM → DOM réel

C’est la première construction de l’UI.
*/
function createDom(el, path) {
  console.log("mount", el, path);

  /*
  CAS 1 : texte simple
  */
  if (typeof el === "string" || typeof el === "number") {
    return {
      dom: document.createTextNode(String(el)),
      vnode: el,
    };
  }

  /*
  CAS 2 : composant fonction
  Exemple :
  <App />
  */
  if (typeof el.type === "function") {
    /*
    Sauvegarde du contexte actuel

    Pourquoi ?
    Parce qu’on entre dans un autre composant.
    Il faut éviter de mélanger les hooks entre composants.
    */
    const prevComponentId = currentComponentId;
    const prevHookIndex = hookIndex;

    currentComponentId = path;
    hookIndex = 0;

    /*
    Exécution du composant
    → retourne du Virtual DOM
    */
    const rendered = el.type(el.props || {});

    const child = createDom(rendered, `${path}.0`);

    /*
    Restauration du contexte parent
    */
    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;

    /*
    On enregistre l’instance du composant
    */
    componentInstances[path] = {
      element: el,
      vnode: child.vnode,
      dom: child.dom,
    };

    return {
      dom: child.dom,
      vnode: el,
    };
  }

  /*
  CAS 3 : élément HTML réel
  */
  const dom = document.createElement(el.type);
  const props = el.props || {};

  setProps(dom, props, {});

  /*
  Montage récursif des enfants
  */
  (props.children || []).forEach((child, index) => {
    const childNode = createDom(child, `${path}.${index}`);
    dom.appendChild(childNode.dom);
  });

  return {
    dom,
    vnode: el,
  };
}

/*
===========================================================
DIFFING (PATCH)
===========================================================

C’est le cœur du système.

Objectif :
Comparer ancien arbre vs nouveau arbre
et modifier uniquement ce qui change.
*/
function patch(parent, dom, oldVNode, newVNode, path) {
  /*
  CAS : suppression
  */
  if (newVNode === null || newVNode === undefined || newVNode === false) {
    if (dom) parent.removeChild(dom);
    return null;
  }

  const oldIsText =
    typeof oldVNode === "string" || typeof oldVNode === "number";
  const newIsText =
    typeof newVNode === "string" || typeof newVNode === "number";

  /*
  CAS : texte
  */
  if (oldIsText || newIsText) {
    if (!oldIsText || !newIsText) {
      const created = createDom(newVNode, path);

      if (dom) parent.replaceChild(created.dom, dom);
      else parent.appendChild(created.dom);

      return created.dom;
    }

    if (String(oldVNode) !== String(newVNode)) {
      dom.nodeValue = String(newVNode);
    }

    return dom;
  }

  const oldIsComponent =
    oldVNode && typeof oldVNode.type === "function";
  const newIsComponent =
    newVNode && typeof newVNode.type === "function";

  /*
  CAS : composant
  */
  if (oldIsComponent || newIsComponent) {
    if (!oldIsComponent || !newIsComponent || oldVNode.type !== newVNode.type) {
      const created = createDom(newVNode, path);

      if (dom) parent.replaceChild(created.dom, dom);
      else parent.appendChild(created.dom);

      return created.dom;
    }

    const prevComponentId = currentComponentId;
    const prevHookIndex = hookIndex;

    currentComponentId = path;
    hookIndex = 0;

    const prevRendered = componentInstances[path]?.vnode;
    const nextRendered = newVNode.type(newVNode.props || {});

    const nextDom = patch(
      parent,
      dom,
      prevRendered,
      nextRendered,
      `${path}.0`
    );

    componentInstances[path] = {
      element: newVNode,
      vnode: nextRendered,
      dom: nextDom,
    };

    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;

    return nextDom;
  }

  /*
  CAS : remplacement élément différent
  */
  if (!oldVNode || oldVNode.type !== newVNode.type) {
    const created = createDom(newVNode, path);

    if (dom) parent.replaceChild(created.dom, dom);
    else parent.appendChild(created.dom);

    return created.dom;
  }

  /*
  CAS : même type → update props + enfants
  */
  setProps(dom, newVNode.props || {}, oldVNode.props || {});

  const oldChildren = oldVNode.props?.children || [];
  const newChildren = newVNode.props?.children || [];

  const max = Math.max(oldChildren.length, newChildren.length);

  for (let i = 0; i < max; i++) {
    const childDom = dom.childNodes[i] || null;

    patch(
      dom,
      childDom,
      oldChildren[i],
      newChildren[i],
      `${path}.${i}`
    );
  }

  return dom;
}

/*
===========================================================
RENDER INITIAL
===========================================================
*/
Sand.render = function (element, container) {
  Sand.currentTree = element;
  Sand.currentRoot = container;

  const prev = container.__sand_vnode;

  if (!prev) {
    const created = createDom(element, "0");

    container.innerHTML = "";
    container.appendChild(created.dom);

    container.__sand_dom = created.dom;
    container.__sand_vnode = element;

    return;
  }

  const nextDom = patch(container, container.__sand_dom, prev, element, "0");

  container.__sand_dom = nextDom;
  container.__sand_vnode = element;
};

/*
===========================================================
USESTATE
===========================================================

Hook de state local.

Idée :
chaque composant a son propre tableau de state.
*/
Sand.useState = function (initial) {
  if (currentComponentId === null) {
    throw new Error("Sand.useState doit etre appele dans un composant.");
  }

  const componentId = currentComponentId;
  const componentHooks = (hooksByComponent[componentId] ||= []);
  const index = hookIndex;

  componentHooks[index] = componentHooks[index] ?? initial;

  function setState(value) {
    const prev = componentHooks[index];

    componentHooks[index] =
      typeof value === "function" ? value(prev) : value;

    if (Sand.currentTree && Sand.currentRoot) {
      Sand.render(Sand.currentTree, Sand.currentRoot);
    }
  }

  hookIndex++;
  return [componentHooks[index], setState];
};