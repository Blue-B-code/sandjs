const Sand = {};

// 🔥 createElement (appelé par Babel)
Sand.createElement = function (type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children: children.flat().filter(Boolean)
    }
  };
};

// 🔥 render
Sand.render = function (element, container) {
  container.innerHTML = ""; // reset simple

  function mount(el, parent) {
    // composant
    if (typeof el.type === "function") {
      return mount(el.type(el.props), parent);
    }

    // élément DOM
    const dom = document.createElement(el.type);

    // props
    const props = el.props || {};

    Object.keys(props).forEach(key => {
    if (key === "children") return;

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
    
    // enfants
    (el.props.children || []).forEach(child => {
      if (typeof child === "string" || typeof child === "number") {
        dom.appendChild(document.createTextNode(child));
      } else {
        mount(child, dom);
      }
    });

    parent.appendChild(dom);
  }

  mount(element, container);
};

window.Sand = Sand;