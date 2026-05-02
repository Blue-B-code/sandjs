const Sand = {};

const hooksByComponent = {};
const componentInstances = {};

let currentComponentId = null;
let hookIndex = 0;

Sand.currentRoot = null;
Sand.currentTree = null;

Sand.createElement = function (type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children: children
        .flat()
        .filter((child) => child !== null && child !== undefined && child !== false),
    },
  };
};

function setProps(dom, props) {
  Object.keys(props || {}).forEach((key) => {
    if (key === "children") return;

    if (key.startsWith("on") && typeof props[key] === "function") {
      const eventName = key.slice(2).toLowerCase();
      dom.addEventListener(eventName, props[key]);
      return;
    }

    switch (key) {
      case "className":
        dom.className = props.className;
        break;
      case "style":
        Object.assign(dom.style, props.style);
        break;
      default:
        dom[key] = props[key];
    }
  });
}

function mount(el, parent, path = "0") {
  if (el === null || el === undefined || el === false || !parent) return;
  console.log("mount", el, parent, path);

  if (typeof el === "string" || typeof el === "number") {
    parent.appendChild(document.createTextNode(String(el)));
    return;
  }

  if (typeof el.type === "function") {
    const prevComponentId = currentComponentId;
    const prevHookIndex = hookIndex;

    currentComponentId = path;
    hookIndex = 0;

    const rendered = el.type(el.props || {});

    const anchor = document.createElement("span");
    anchor.setAttribute("data-sand-component", path);
    parent.appendChild(anchor);

    componentInstances[path] = {
      path,
      parent,
      anchor,
      element: el,
    };

    mount(rendered, anchor, `${path}.0`);

    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;
    return;
  }

  const dom = document.createElement(el.type);
  const props = el.props || {};

  setProps(dom, props);

  (props.children || []).forEach((child, index) => {
    mount(child, dom, `${path}.${index}`);
  });

  parent.appendChild(dom);
}

function rerenderComponent(componentId) {
  const instance = componentInstances[componentId];
  if (!instance) return;

  const prevComponentId = currentComponentId;
  const prevHookIndex = hookIndex;

  currentComponentId = componentId;
  hookIndex = 0;

  instance.anchor.innerHTML = "";
  const rendered = instance.element.type(instance.element.props || {});
  mount(rendered, instance.anchor, `${componentId}.0`);

  currentComponentId = prevComponentId;
  hookIndex = prevHookIndex;
}

Sand.render = function (element, container) {
  Sand.currentTree = element;
  Sand.currentRoot = container;

  Object.keys(componentInstances).forEach((key) => delete componentInstances[key]);
  container.innerHTML = "";

  mount(element, container, "0");
};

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
    componentHooks[index] = typeof value === "function" ? value(prev) : value;
    rerenderComponent(componentId);
  }

  hookIndex++;
  return [componentHooks[index], setState];
};

window.Sand = Sand;
