import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

// Load the engine the same way a browser would (plain script, no modules).
// A tiny test-only reset helper is appended so each test starts from a clean
// hook/instance store (the engine itself stays untouched).
const source = readFileSync(join(process.cwd(), "sand", "sand.js"), "utf8");
const resetHelper = [
  "",
  "globalThis.Sand = Sand;",
  "Sand.__reset = function () {",
  "  Object.keys(hooksByComponent).forEach(function (k) { delete hooksByComponent[k]; });",
  "  Object.keys(componentInstances).forEach(function (k) { delete componentInstances[k]; });",
  "  Sand.currentTree = null;",
  "  Sand.currentRoot = null;",
  "};",
].join("\n");
vm.runInThisContext(source + resetHelper);

const Sand = globalThis.Sand;

function h(type, props, ...children) {
  return Sand.createElement(type, props, ...children);
}

beforeEach(() => {
  Sand.__reset();
});

describe("Sand.createElement", () => {
  it("builds a vnode with type and children", () => {
    const vnode = h("div", null, "Hello");
    expect(vnode).toEqual({ type: "div", props: { children: ["Hello"] } });
  });

  it("keeps the provided props and ignores children when null", () => {
    const vnode = h("div", { id: "root", className: "box" }, null);
    expect(vnode.props.id).toBe("root");
    expect(vnode.props.className).toBe("box");
  });

  it("flattens nested arrays of children", () => {
    const vnode = h("div", null, h("span", null, "a"), [h("span", null, "b"), h("span", null, "c")]);
    expect(vnode.props.children).toHaveLength(3);
    expect(vnode.props.children.map((c) => c.props.children[0])).toEqual(["a", "b", "c"]);
  });

  it("drops null, undefined and false children", () => {
    const vnode = h("div", null, "a", null, undefined, false, "b");
    expect(vnode.props.children).toEqual(["a", "b"]);
  });
});

describe("Sand.render (initial mount)", () => {
  let container;

  beforeEach(() => {
    container = document.createElement("div");
  });

  it("mounts a plain element with text", () => {
    Sand.render(h("div", null, "Hello"), container);
    expect(container.querySelector("div")).toBeTruthy();
    expect(container.textContent).toBe("Hello");
  });

  it("mounts a nested tree", () => {
    const tree = h("ul", null, [
      h("li", null, "one"),
      h("li", null, "two"),
    ]);
    Sand.render(tree, container);
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });
});

describe("Sand.useState + re-render", () => {
  let container;

  beforeEach(() => {
    container = document.createElement("div");
  });

  it("renders the initial state and updates the DOM on setState", () => {
    function Counter() {
      const [count, setCount] = Sand.useState(0);
      return h("button", { onClick: () => setCount(count + 1) }, String(count));
    }

    Sand.render(h(Counter, null), container);

    const button = container.querySelector("button");
    expect(button.textContent).toBe("0");

    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(button.textContent).toBe("1");

    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(button.textContent).toBe("2");
  });

  it("supports functional state updates", () => {
    function Counter() {
      const [count, setCount] = Sand.useState(5);
      return h("button", { onClick: () => setCount((n) => n + 10) }, String(count));
    }

    Sand.render(h(Counter, null), container);
    const button = container.querySelector("button");
    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    expect(button.textContent).toBe("15");
  });
});

describe("Sand.useState constraints", () => {
  it("throws when used outside a component", () => {
    expect(() => Sand.useState(0)).toThrow();
  });
});
