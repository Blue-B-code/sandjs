const Sand = {};

const hooksByComponent = {};
const componentInstances = {};

let currentComponentId = null;
let hookIndex = 0;

Sand.currentRoot = null;
Sand.currentTree = null;

Sand.createElement = function (type, props, ...children) {
  console.log("createElement", type, props, children);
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

function setProps(dom, newProps, oldProps = {}) {
  const next = newProps || {};

  Object.keys(oldProps).forEach((key) => {
    if (key === "children") return;
    if (key.startsWith("on") && typeof oldProps[key] === "function") {
      const eventName = key.slice(2).toLowerCase();
      if (oldProps[key] !== next[key]) {
        dom.removeEventListener(eventName, oldProps[key]);
      }
    }
  });

  Object.keys(next).forEach((key) => {
    if (key === "children") return;

    if (key.startsWith("on") && typeof next[key] === "function") {
      const eventName = key.slice(2).toLowerCase();
      if (oldProps[key] !== next[key]) {
        dom.addEventListener(eventName, next[key]);
      }
      return;
    }

    switch (key) {
      case "className":
        if (dom.className !== next.className) dom.className = next.className;
        break;
      case "style": {
        const prevStyle = oldProps.style || {};
        const nextStyle = next.style || {};
        Object.keys(prevStyle).forEach((name) => {
          if (!(name in nextStyle)) dom.style[name] = "";
        });
        Object.assign(dom.style, nextStyle);
        break;
      }
      default:
        if (dom[key] !== next[key]) dom[key] = next[key];
    }
  });
}

function createDom(el, path) {
  console.log("mount", el, path);
  if (typeof el === "string" || typeof el === "number") {
    return { dom: document.createTextNode(String(el)), vnode: el };
  }

  if (typeof el.type === "function") {
    const prevComponentId = currentComponentId;
    const prevHookIndex = hookIndex;

    currentComponentId = path;
    hookIndex = 0;

    const rendered = el.type(el.props || {});
    const child = createDom(rendered, `${path}.0`);

    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;

    componentInstances[path] = {
      element: el,
      vnode: child.vnode,
      dom: child.dom,
    };

    return { dom: child.dom, vnode: el };
  }

  const dom = document.createElement(el.type);
  const props = el.props || {};
  setProps(dom, props, {});

  (props.children || []).forEach((child, index) => {
    const childNode = createDom(child, `${path}.${index}`);
    dom.appendChild(childNode.dom);
  });

  return { dom, vnode: el };
}

function patch(parent, dom, oldVNode, newVNode, path) {
  if (newVNode === null || newVNode === undefined || newVNode === false) {
    if (dom) parent.removeChild(dom);
    return null;
  }

  const oldIsText = typeof oldVNode === "string" || typeof oldVNode === "number";
  const newIsText = typeof newVNode === "string" || typeof newVNode === "number";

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

  const oldIsComponent = oldVNode && typeof oldVNode.type === "function";
  const newIsComponent = newVNode && typeof newVNode.type === "function";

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
    const nextDom = patch(parent, dom, prevRendered, nextRendered, `${path}.0`);

    componentInstances[path] = {
      element: newVNode,
      vnode: nextRendered,
      dom: nextDom,
    };

    currentComponentId = prevComponentId;
    hookIndex = prevHookIndex;

    return nextDom;
  }

  if (!oldVNode || oldVNode.type !== newVNode.type) {
    const created = createDom(newVNode, path);
    if (dom) parent.replaceChild(created.dom, dom);
    else parent.appendChild(created.dom);
    return created.dom;
  }

  setProps(dom, newVNode.props || {}, oldVNode.props || {});

  const oldChildren = (oldVNode.props && oldVNode.props.children) || [];
  const newChildren = (newVNode.props && newVNode.props.children) || [];

  const max = Math.max(oldChildren.length, newChildren.length);

  for (let i = 0; i < max; i++) {
    const childDom = dom.childNodes[i] || null;
    const oldChild = oldChildren[i];
    const newChild = newChildren[i];

    if (newChild === undefined) {
      if (childDom) dom.removeChild(childDom);
      continue;
    }

    if (oldChild === undefined) {
      const created = createDom(newChild, `${path}.${i}`);
      dom.appendChild(created.dom);
      continue;
    }

    patch(dom, childDom, oldChild, newChild, `${path}.${i}`);
  }

  return dom;
}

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

    if (Sand.currentTree && Sand.currentRoot) {
      Sand.render(Sand.currentTree, Sand.currentRoot);
    }
  }

  hookIndex++;
  return [componentHooks[index], setState];
};

