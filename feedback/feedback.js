/*
A review of a website: the pages run in a frame, and reviewers attach comments to
elements, selected text or whole pages. Comments stay in this browser
(localStorage) until somebody downloads them as a file. The same page opens
those files again. README.md describes the file.
*/
import { PAGES } from "./pages.js";
import { PLACES } from "./places.js";

const $ = (id) => document.getElementById(id);
const STORE = "psynet-feedback";
const FORMAT = "psynet-feedback";
const HERE = new URL(".", location.href);
const small = matchMedia("(max-width: 900px)");
const fingers = matchMedia("(pointer: coarse)");
const frame = $("frame");
const CHANGES = {
  new: "This page is new.",
  both: "The text and the pictures have changed. Compare it with “Before”.",
  text: "The text has changed a little. Compare it with “Before”.",
  pictures: "The pictures are new, and the text is as before.",
};
/** The pages in the list, in the order of the menu. PLACES has its own words for some. */
const site = (() => {
  const words = new Map(PLACES.flatMap(({ places }) => places.map(([page, title, text]) => [page, { title, text }])));
  const pages = PAGES.map(([page, title, above, change]) => ({ page, title, section: above[0] ?? title, text: CHANGES[change], ...words.get(page) }));
  const demos = pages.findIndex(({ page }) => page === "demos/index.html");
  pages.splice(demos + 1, 0, { page: "participants.html", section: "Demos", ...words.get("participants.html") });
  return pages;
})();

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) ?? {};
  } catch {
    return {};
  }
};
const store = { name: "", comments: [], seen: [], ...load() };
const state = { page: site[0].page, view: "new", device: "computer", mode: "browse", scope: "page", person: null, active: null, target: null };
let reviewing = {};

const keep = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(store));
  } catch {
    say("This browser can’t keep your comments. Download them before you close the page.");
  }
};

/** Make an element: make("p.note", "Text") or make("button", {onclick}, child, ...). */
const make = (name, ...rest) => {
  const [tag, ...classes] = name.split(".");
  const element = document.createElement(tag);
  if (tag === "button") element.type = "button";
  element.className = classes.join(" ");
  for (const part of rest) {
    if (part?.constructor === Object) Object.assign(element, part);
    else if (part !== null && part !== undefined) element.append(part);
  }
  return element;
};

let hush;
const say = (text, action, run) => {
  $("toast").replaceChildren(text);
  if (action) $("toast").append(make("button", { onclick: () => (($("toast").hidden = true), run()) }, action));
  $("toast").hidden = false;
  clearTimeout(hush);
  hush = setTimeout(() => ($("toast").hidden = true), action ? 8000 : 5000);
};

/* Pages in the frame */

const fileOf = (page, view) => new URL(page === "participants.html" ? `participants/${view}.html` : `${view}/${page}`, HERE);

/** The page and the version that an address in the frame stands for. */
const placeOf = (url) => {
  if (!url.startsWith(HERE.href)) return null;
  const path = decodeURIComponent(new URL(url).pathname.slice(HERE.pathname.length));
  const pictures = path.match(/^participants\/(new|old)\.html$/);
  if (pictures) return { page: "participants.html", view: pictures[1] };
  const found = path.match(/^(new|old)\/(.*)$/);
  return found && { view: found[1], page: found[2] === "" || found[2].endsWith("/") ? `${found[2]}index.html` : found[2] };
};

const titleOf = (page) =>
  site.find((place) => place.page === page)?.title ?? store.comments.find((comment) => comment.page === page)?.title ?? page;

const exists = async (url) => {
  try {
    return (await fetch(url, { method: "HEAD" })).ok;
  } catch {
    return true;
  }
};

async function go(page, view = state.view) {
  $("places").hidden = true;
  $("current").setAttribute("aria-expanded", false);
  if (page === state.page && view === state.view && inside()) return true;
  if (view === "old" && !(await exists(fileOf(page, view)))) {
    if (page === state.page) {
      say("This page is new. There is no earlier version.");
      return false;
    }
    view = "new";
  }
  const scrolled = page === state.page && page === "participants.html" ? inside()?.scrollY : 0;
  const arrived = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
  if (frame.src) frame.contentWindow.location.assign(fileOf(page, view));
  else frame.src = fileOf(page, view);
  await arrived;
  if (scrolled) inside()?.scrollTo(0, scrolled);
  return true;
}

/** The frame's window, if it shows one of our pages. */
const inside = () => {
  try {
    return placeOf(frame.contentWindow.location.href) && frame.contentDocument.body ? frame.contentWindow : null;
  } catch {
    return null;
  }
};

const fit = () => {
  const { clientWidth, clientHeight } = $("stage");
  const phone = state.device === "phone" && !small.matches;
  document.body.classList.toggle("phone", phone);
  const width = phone ? 390 : small.matches ? clientWidth : Math.max(1240, clientWidth - 12);
  const room = phone ? 390 : small.matches ? clientWidth : clientWidth - 12;
  const scale = room / width;
  const height = phone ? Math.min(844, clientHeight - 42) : (clientHeight - (small.matches ? 0 : 12)) / scale;
  Object.assign(frame.style, { width: `${width}px`, height: `${height}px`, transform: scale === 1 ? "" : `scale(${scale})` });
  Object.assign($("device").style, phone ? { width: "408px", height: `${height + 18}px` } : { width: "", height: "" });
};

/* What a comment points at */

const KINDS = { A: "Link", BUTTON: "Button", IMG: "Picture", svg: "Drawing", VIDEO: "Clip", CANVAS: "Moving figure", PRE: "Code", H1: "Title", H2: "Heading", H3: "Heading", H4: "Heading", INPUT: "Field", TEXTAREA: "Field", SELECT: "Field", TABLE: "Table", NAV: "Menu" };
const MEANINGFUL = "a, button, summary, input, textarea, select, label, img, video, canvas, svg, pre, p, li, dt, dd, th, td, h1, h2, h3, h4, h5, h6, figcaption";
const tidy = (text) => (text ?? "").replace(/[\s¶]+/g, " ").trim(); // ¶ is Sphinx's link beside a heading
const short = (text, length) => (text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text);

/** A CSS selector that finds the element again. */
const selectorOf = (element) => {
  const parts = [];
  for (let at = element; at && at.nodeType === 1; at = at.parentElement) {
    const document = at.ownerDocument;
    if (at.id && document.querySelectorAll(`#${CSS.escape(at.id)}`).length === 1) {
      parts.unshift(`#${CSS.escape(at.id)}`);
      break;
    }
    const twins = at.parentElement ? [...at.parentElement.children].filter((other) => other.localName === at.localName) : [at];
    parts.unshift(twins.length > 1 ? `${at.localName}:nth-of-type(${twins.indexOf(at) + 1})` : at.localName);
    if (at === document.body) break;
  }
  return parts.join(" > ");
};

const headingAbove = (element) => {
  let found = null;
  for (const heading of element.ownerDocument.querySelectorAll("h1, h2, h3, h4")) {
    const order = element.compareDocumentPosition(heading);
    if (heading === element || heading.contains(element) || order & Node.DOCUMENT_POSITION_PRECEDING) found = heading;
    else break;
  }
  return found;
};

const nameOf = (element) => {
  if (element.localName === "svg") return element.getAttribute("aria-label") ?? "";
  if (element.localName === "img") return element.alt;
  if (element.localName === "video") return element.closest(".demo, .slide")?.innerText ?? "";
  if (element.localName === "canvas") return element.getAttribute("aria-label") ?? "";
  return element.innerText || element.value || element.getAttribute("aria-label") || element.placeholder || element.title || "";
};

function describe(hit, x, y, selection) {
  const window = hit.ownerDocument.defaultView;
  const target = {};
  let element = hit.closest("svg")?.parentElement?.closest("a, button") ?? hit.closest("svg") ?? hit.closest(MEANINGFUL) ?? hit;
  if (selection) {
    const range = selection.getRangeAt(0);
    element = range.commonAncestorContainer;
    if (element.nodeType !== 1) element = element.parentElement;
    const before = range.cloneRange();
    before.selectNodeContents(element);
    before.setEnd(range.startContainer, range.startOffset);
    const after = range.cloneRange();
    after.selectNodeContents(element);
    after.setStart(range.endContainer, range.endOffset);
    target.quote = { before: before.toString().slice(-40), text: range.toString().slice(0, 2000), after: after.toString().slice(0, 40) };
    const boxes = range.getClientRects();
    const end = boxes[boxes.length - 1] ?? range.getBoundingClientRect();
    [x, y] = [end.right, end.top + end.height / 2];
  }
  const box = element.getBoundingClientRect();
  const part = !selection && hit.closest("svg") ? tidy(hit.closest("text")?.textContent) : "";
  const text = short(tidy(target.quote?.text ?? nameOf(element)), 300);
  const kind = selection ? "Selected text" : (KINDS[element.localName] ?? KINDS[element.tagName] ?? "Text");
  const section = headingAbove(element);
  return {
    type: selection ? "text" : "element",
    kind,
    text,
    ...(part && { part }),
    ...target,
    section: section ? tidy(section.innerText).replace(/ ?#$/, "") : "",
    anchor: section?.closest("section[id], [id]")?.id ?? "",
    selector: selectorOf(element),
    // Where in the element, as shares of its size
    at: [(x - box.left) / (box.width || 1), (y - box.top) / (box.height || 1)].map((share) => +Math.min(1, Math.max(0, share)).toFixed(3)),
    ...(element.closest("[data-source]") && { source: element.closest("[data-source]").dataset.source }),
    window: [window.innerWidth, window.innerHeight],
    theme: element.ownerDocument.documentElement.dataset.theme ?? "light",
  };
}

const pageFacts = () => {
  const document = inside()?.document;
  const edit = document?.querySelector('a[href*="/-/edit/"], a[href*="/edit/master/"]')?.getAttribute("href");
  return {
    page: state.page,
    view: state.view,
    device: small.matches ? "phone" : state.device,
    title: site.find((place) => place.page === state.page)?.title ?? tidy(document?.title.split(/ [|—-] /)[0]),
    file: edit?.split(/\/edit\/[^/]+\//)[1] ?? "",
  };
};

const wordsOf = ({ target }) => {
  if (target.type === "page") return "The whole page";
  const words = target.part ? `${target.part}: ${target.text}` : target.text;
  return words ? `${target.kind}: “${short(words, 160)}”` : target.section ? `${target.kind} in “${target.section}”` : target.kind;
};

/** Find an element or a selected text again. */
const findText = (element, { before, text }) => {
  const document = element.ownerDocument;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let all = "";
  while (walker.nextNode()) {
    nodes.push([all.length, walker.currentNode]);
    all += walker.currentNode.data;
  }
  let start = all.indexOf(before + text);
  start = start < 0 ? all.indexOf(text) : start + before.length;
  if (start < 0) return null;
  const at = (offset, end) => {
    const [from, node] = nodes.findLast(([begin]) => (end ? begin < offset : begin <= offset));
    return [node, offset - from];
  };
  const range = document.createRange();
  range.setStart(...at(start, false));
  range.setEnd(...at(start + text.length, true));
  return range;
};

const locate = (comment, document) => {
  const { target } = comment;
  if (target.type === "page") return null;
  let element = null;
  try {
    element = document.querySelector(target.selector);
  } catch {
    // The file has a selector that this browser can't read.
  }
  if (target.quote) {
    const range = findText(element ?? document.body, target.quote) ?? findText(document.body, target.quote);
    return range && { range, element: range.startContainer.parentElement };
  }
  if (element && target.text && !tidy(nameOf(element)).startsWith(target.text.replace(/…$/, "").slice(0, 60))) {
    const same = [...document.querySelectorAll(element.localName)].find((other) => tidy(nameOf(other)).startsWith(target.text.replace(/…$/, "")));
    element = same ?? element;
  }
  return element && { element };
};

/* Pins in the page */

const PINS = `
  :host { all: initial }
  button { position: absolute; width: 28px; height: 28px; margin: -29px 0 0 1px; padding: 0; border: 0; border-radius: 50% 50% 50% 4px;
    background: #1b1b1d; color: #fff; box-shadow: 0 0 0 2px #fff, 0 3px 12px #0005; font: 600 13px/28px Inter, system-ui, sans-serif; text-align: center; cursor: pointer }
  button.active { background: #009fe3; scale: 1.18 }
  .hover { position: absolute; pointer-events: none; border-radius: 8px; background: #009fe31f; box-shadow: 0 0 0 2px #009fe3; z-index: 9998 }
`;
let layer = null;

const shown = () => store.comments.filter((comment) => !state.person || personOf(comment) === state.person);
const here = () => shown().filter((comment) => comment.page === state.page);

function setUp(window) {
  const { document } = window;
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = PINS;
  const hover = document.createElement("div");
  hover.className = "hover";
  hover.hidden = true;
  root.append(style, hover);
  document.documentElement.append(host);
  const look = document.createElement("style");
  look.textContent = "html.reviewing, html.reviewing * { cursor: crosshair !important } ::highlight(review) { background: #fde3b0; color: #1b1b1d }";
  document.head.append(look);
  layer = { window, document, host, root, hover, pins: [] };

  const ours = (event) => event.composedPath().includes(host);
  const commenting = () => state.mode === "comment";
  const swallow = (event) => {
    if (!commenting() || ours(event)) return;
    event.stopImmediatePropagation();
    const field = event.type === "mousedown" && event.target.closest?.("input, select, textarea, button, video");
    if (field || ["click", "dblclick", "auxclick", "submit", "dragstart"].includes(event.type)) event.preventDefault();
  };
  // Reads where a click or a selection is before `swallow` keeps the event from the page.
  let pressed = false;
  let touch = false;
  window.addEventListener("click", (event) => {
    if (event.detail || !commenting() || ours(event)) return;
    // Enter on a link or button
    const box = event.target.getBoundingClientRect();
    compose({ ...pageFacts(), target: describe(event.target, box.left + box.width / 2, box.top + box.height / 2, null) });
  }, true);
  window.addEventListener("pointerdown", (event) => {
    touch = event.pointerType === "touch";
    pressed = commenting() && !ours(event) && event.button === 0;
  }, true);
  window.addEventListener("pointercancel", () => (pressed = false), true); // a finger that scrolls
  window.addEventListener("pointerup", (event) => {
    if (!pressed || !commenting() || ours(event)) return;
    const { clientX, clientY, target } = event;
    pressed = false;
    // The browser updates the selection after this event.
    setTimeout(() => {
      compose({ ...pageFacts(), target: describe(target, clientX, clientY, selected(window)) }, !touch);
      window.getSelection()?.removeAllRanges();
    });
  }, true);
  // On a touchscreen the handles change a selection without a click.
  let steady;
  document.addEventListener("selectionchange", () => {
    clearTimeout(steady);
    if (!commenting() || !touch) return;
    steady = setTimeout(() => {
      const chosen = selected(window);
      if (chosen) compose({ ...pageFacts(), target: describe(chosen.getRangeAt(0).startContainer.parentElement, 0, 0, chosen) }, false);
    }, 500);
  });
  for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "dblclick", "auxclick", "submit", "dragstart"]) {
    window.addEventListener(type, swallow, { capture: true, passive: false });
  }
  window.addEventListener("click", (event) => !commenting() && follow(event), true);
  window.addEventListener("pointermove", (event) => {
    if (!commenting() || ours(event) || event.buttons) return void (hover.hidden = true);
    const element = event.target.closest?.("svg") ?? event.target.closest?.(MEANINGFUL) ?? event.target;
    outline(element === document.documentElement || element === document.body ? null : element);
  }, true);
  document.addEventListener("pointerleave", () => (hover.hidden = true));
  window.addEventListener("keydown", keys, true);
  window.addEventListener("scroll", place, { capture: true, passive: true });
  window.addEventListener("resize", place);
}

const selected = (window) => {
  const selection = window.getSelection();
  return selection && !selection.isCollapsed && tidy(selection.toString()) ? selection : null;
};

const outline = (element) => {
  const { hover, window } = layer;
  hover.hidden = !element;
  if (!element) return;
  const box = element.getBoundingClientRect();
  Object.assign(hover.style, { left: `${box.left + window.scrollX - 4}px`, top: `${box.top + window.scrollY - 4}px`, width: `${box.width + 8}px`, height: `${box.height + 8}px` });
};

/** In "Look around", links that leave the preview open in a new tab. */
const follow = (event) => {
  const link = event.target.closest?.("a[href]");
  if (!link || !/^https?:/.test(link.href)) return;
  const place = placeOf(link.href);
  if (!place) {
    link.target = "_blank";
    link.rel = "noopener";
  } else if (/^(_modules|_sources)\//.test(place.page)) {
    event.preventDefault();
    say("The preview leaves out the listings of the source code.");
  }
};

function draw() {
  if (!layer || inside() !== layer.window) return;
  for (const { pin } of layer.pins) pin.remove();
  layer.pins = [];
  const ranges = [];
  here().forEach((comment, i) => {
    if (comment.view !== state.view || comment.target.type === "page") return;
    const found = locate(comment, layer.document);
    if (!found) return;
    if (found.range) ranges.push(found.range);
    const pin = layer.document.createElement("button");
    pin.textContent = i + 1;
    pin.title = comment.text;
    pin.setAttribute("aria-label", `Comment ${i + 1}`);
    pin.classList.toggle("active", comment.id === state.active);
    pin.onclick = () => activate(comment.id);
    layer.root.append(pin);
    layer.pins.push({ pin, comment, ...found });
  });
  const { CSS: styles, Highlight } = layer.window;
  if (styles.highlights) styles.highlights.set("review", new Highlight(...ranges));
  place();
}

function place() {
  if (!layer) return;
  const { window, document, pins } = layer;
  for (const { pin, comment, element, range } of pins) {
    let x, y;
    const box = element.getBoundingClientRect();
    if (range) {
      const boxes = range.getClientRects();
      const end = boxes[boxes.length - 1] ?? box;
      [x, y] = [end.right, end.top + end.height * 0.35];
    } else [x, y] = [box.left + comment.target.at[0] * box.width, box.top + comment.target.at[1] * box.height];
    let visible = box.width > 0 && box.height > 0;
    let fixed = false;
    for (let at = element; at && at !== document.body; at = at.parentElement) {
      const style = window.getComputedStyle(at);
      if (["sticky", "fixed"].includes(style.position)) fixed = true;
      if (at !== element && style.overflowX !== "visible") {
        const edge = at.getBoundingClientRect();
        if (x < edge.left - 4 || x > edge.right + 4 || y < edge.top - 4 || y > edge.bottom + 4) visible = false;
      }
      if (style.visibility === "hidden") visible = false;
    }
    pin.hidden = !visible;
    pin.style.display = visible ? "" : "none";
    pin.style.zIndex = fixed ? 40 : 20;
    pin.style.left = `${Math.min(document.documentElement.clientWidth - 32, Math.max(2, x)) + window.scrollX}px`;
    pin.style.top = `${Math.max(32, y + window.scrollY)}px`;
  }
}

frame.addEventListener("load", () => {
  layer = null;
  const window = inside();
  if (!window) return;
  const { page, view } = placeOf(window.location.href);
  if (!page.endsWith(".html")) return;
  if (!$("toast").querySelector("button")) $("toast").hidden = true;
  Object.assign(state, { page, view });
  if (!store.seen.includes(page)) store.seen.push(page);
  keep();
  history.replaceState(null, "", `#${view === "old" ? "before/" : ""}${page}`);
  setUp(window);
  show();
});
setInterval(place, 400);

/* Comments */

const personOf = (comment) => (comment.mine ? store.name || "You" : comment.author || "Somebody");

/**
 * Open the form for a comment. iOS shows the keyboard only when a tap puts the cursor
 * into a field. If the page does so later, no keyboard comes, not even with a tap on
 * the field. So `focus` is false after a touch in the frame.
 */
function compose(comment, focus = true) {
  state.target = comment;
  $("composer").hidden = false;
  $("composer").querySelector(".target").textContent =
    (comment.page === state.page ? "" : `${comment.title} · `) + wordsOf(comment);
  if (focus) $("composer").querySelector("textarea").focus();
}

const dismiss = () => {
  state.target = null;
  $("composer").reset();
  $("composer").hidden = true;
};

$("composer").onsubmit = (event) => {
  event.preventDefault();
  const text = $("composer").querySelector("textarea").value.trim();
  if (!text || !state.target) return;
  const comment = { id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, created: new Date().toISOString(), ...state.target, text, mine: true };
  store.comments.push(comment);
  state.active = comment.id;
  state.person = null;
  keep();
  dismiss();
  show();
  $("list").querySelector(".active")?.scrollIntoView({ block: "nearest" });
};
$("cancel").onclick = dismiss;
$("whole").onclick = () => {
  if (inside()) compose({ ...pageFacts(), target: { type: "page", kind: "Page", text: "" } });
};

/** Show a comment in the list and the place it points at. */
async function activate(id, scroll = false) {
  const comment = store.comments.find((other) => other.id === id);
  if (!comment) return;
  state.active = id;
  if (scroll) {
    if (!small.matches && comment.device !== state.device) state.device = comment.device;
    if (!(await go(comment.page, comment.view))) return;
  } else unfold(true);
  show();
  if (!scroll) $("list").querySelector(".active")?.scrollIntoView({ block: "center", behavior: "smooth" });
  else if (comment.target.type === "page") inside()?.scrollTo(0, 0);
  else {
    const found = layer && locate(comment, layer.document);
    if (!found) say("This place isn’t on the page any more.");
    else {
      if (small.matches) unfold(false);
      found.element.scrollIntoView({ block: "center" });
      setTimeout(place, 500);
    }
  }
}

const card = (comment, number) => {
  const own = comment.mine;
  const actions = make("div.row");
  const write = (value, done) => {
    const field = make("textarea", { rows: 3, value });
    field.setAttribute("aria-label", "Text");
    const form = make("form", {
      onclick: (event) => event.stopPropagation(),
      onsubmit: (event) => {
        event.preventDefault();
        const text = field.value.trim();
        if (text) done(text);
        keep();
        show();
      },
    }, field, make("div.row", Object.assign(make("button.btn", "Save"), { type: "submit" }), make("button.btn.soft", { onclick: show }, "Cancel")));
    actions.replaceWith(form);
    field.focus();
  };
  const act = (label, run) => make("button", { onclick: (event) => (event.stopPropagation(), run()) }, label);
  if (own) actions.append(act("Edit", () => write(comment.text, (text) => (comment.text = text))));
  actions.append(
    act("Reply", () => write("", (text) => (comment.replies ??= []).push({ author: store.name, created: new Date().toISOString(), text }))),
    act("Delete", () => {
      const index = store.comments.indexOf(comment);
      store.comments.splice(index, 1);
      keep();
      show();
      say("Comment deleted.", "Undo", () => (store.comments.splice(index, 0, comment), keep(), show()));
    }),
  );
  const details = [several() || !own ? personOf(comment) : "", comment.view === "old" ? "Before" : "", comment.device === "phone" ? "Phone" : ""].filter(Boolean);
  const open = make("button.number", { onclick: (event) => (event.stopPropagation(), activate(comment.id, true)) }, String(number));
  open.setAttribute("aria-label", `Go to comment ${number}`);
  return make(
    `article.comment${comment.id === state.active ? ".active" : ""}`,
    { onclick: () => activate(comment.id, true) },
    make("header", make("p.target", wordsOf(comment)), open),
    make("p", comment.text),
    details.length ? make("p.who", details.join(" · ")) : null,
    ...(comment.replies ?? []).map((reply) => make("div.reply", make("span.who", `${reply.author || "Reply"}: `), reply.text)),
    actions,
  );
};

const people = () => [...new Set(store.comments.map(personOf))];
const several = () => people().length > 1;
const byPage = () => {
  const pages = new Map(site.map(({ page }) => [page, []]));
  for (const comment of shown()) pages.set(comment.page, [...(pages.get(comment.page) ?? []), comment]);
  return [...pages].filter(([, comments]) => comments.length);
};

/** Update everything outside the frame, and the pins inside it. */
function show() {
  const index = site.findIndex(({ page }) => page === state.page);
  const place = site[index];
  const press = (id, key) => {
    for (const button of $(id).querySelectorAll("button")) button.setAttribute("aria-pressed", button.dataset[key] === state[key]);
  };
  const facts = place ? place : { title: pageFacts().title, text: "This page only has the new look. You can comment on it all the same." };
  $("current").querySelector("b").textContent = facts.title;
  $("current").querySelector("span").textContent = place ? `${index + 1} of ${site.length}` : small.matches ? "Pages" : "";
  $("previous").disabled = index === 0;
  $("next").disabled = index === site.length - 1;
  for (const button of [$("previous"), $("next")]) button.style.opacity = button.disabled ? 0.3 : "";
  $("about").querySelector("h1").textContent = facts.title;
  $("about").querySelector("p").textContent = facts.text;
  press("views", "view");
  press("devices", "device");
  press("modes", "mode");
  press("scopes", "scope");
  $("hint").textContent =
    state.mode === "comment" ? "Click what you mean, or select text." : "Links and menus work as usual.";
  layer?.document.documentElement.classList.toggle("reviewing", state.mode === "comment");
  if (state.mode !== "comment" && layer) layer.hover.hidden = true;

  const total = store.comments.length;
  $("download").disabled = !total;
  $("download").title = total ? `${total} comment${total === 1 ? "" : "s"}` : "No comments yet";
  unfold($("panel").classList.contains("open"));

  const names = people();
  if (!names.includes(state.person)) state.person = null;
  $("people").replaceChildren(
    ...(names.length > 1 ? [null, ...names] : []).map((name) => {
      const count = name ? store.comments.filter((comment) => personOf(comment) === name).length : total;
      const button = make("button", { onclick: () => ((state.person = name), show()) }, `${name ?? "Everybody"} (${count})`);
      button.setAttribute("aria-pressed", state.person === name);
      return button;
    }),
  );
  if (state.scope === "page") {
    const comments = here();
    $("list").replaceChildren(...(comments.length ? comments.map((comment, i) => card(comment, i + 1)) : [make("p.nothing", "No comments on this page yet.")]));
  } else {
    const pages = byPage();
    $("list").replaceChildren(
      ...(pages.length ? pages.flatMap(([page, comments]) => [make("h2", titleOf(page)), ...comments.map((comment, i) => card(comment, i + 1))]) : [make("p.nothing", "No comments yet.")]),
    );
  }
  fit();
  draw();
}

/* Controls */

/** On phones the comments are in a sheet, which lies folded below the page at first. */
function unfold(yes) {
  $("panel").classList.toggle("open", yes);
  $("unfold").setAttribute("aria-expanded", yes);
  $("unfold").textContent = yes ? "Hide" : `Comments (${here().length})`;
}

const step = (by) => go(site[Math.min(site.length - 1, Math.max(0, site.findIndex(({ page }) => page === state.page) + by))].page, "new");
$("previous").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("views").onclick = ({ target }) => target.dataset.view && go(state.page, target.dataset.view);
$("devices").onclick = ({ target }) => target.dataset.device && ((state.device = target.dataset.device), show());
$("scopes").onclick = ({ target }) => target.dataset.scope && ((state.scope = target.dataset.scope), show());
const setMode = (mode) => ((state.mode = mode), show());
$("modes").onclick = ({ target }) => target.dataset.mode && setMode(target.dataset.mode);
$("unfold").onclick = () => unfold(!$("panel").classList.contains("open"));

function keys(event) {
  if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]")) return;
  const typing = event.target.closest?.("input, textarea, select, [contenteditable]");
  if (event.key === "Escape") {
    if (!$("places").hidden) $("places").hidden = true;
    else if (state.mode === "comment" && !typing) setMode("browse");
  }
  if (event.key === "c" && !typing) setMode(state.mode === "comment" ? "browse" : "comment");
}
addEventListener("keydown", keys);
$("composer").onkeydown = (event) => {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) $("composer").requestSubmit();
  if (event.key === "Escape" && !$("composer").querySelector("textarea").value) dismiss();
};

const listPages = () => {
  const count = new Map(byPage().map(([page, comments]) => [page, comments.length]));
  const row = (page, title) => {
    const button = make("button", { onclick: () => go(page, "new") }, make("span", title));
    if (page === state.page) button.setAttribute("aria-current", "true");
    if (count.get(page)) button.append(make("b.number", String(count.get(page))));
    else if (store.seen.includes(page)) {
      button.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 14 11" role="img" aria-label="Seen"><path d="m1 6 4 4 8-9"/></svg>');
    }
    return button;
  };
  const others = [...count.keys()].filter((page) => !site.some((place) => place.page === page));
  const sections = new Map([...new Set(site.map(({ section }) => section))].slice(1).map((name) => [name, site.filter(({ section }) => section === name)]));
  $("places").replaceChildren(
    make("h1", "Start here"),
    make("div", ...PLACES.map(({ group, places }) => make("section", make("h2", group), ...places.map(([page, title]) => row(page, title))))),
    make("h1", "All pages with new text or pictures"),
    ...[...sections].map(([name, pages]) => {
      const box = make("details", make("summary", make("span", name), String(pages.length)), make("div", ...pages.map(({ page, title }) => row(page, title))));
      box.open = pages.some(({ page }) => page === state.page) && !PLACES.some(({ places }) => places.some(([page]) => page === state.page));
      return box;
    }),
    ...(others.length ? [make("h1", "Other pages with comments"), make("div", ...others.map((page) => row(page, titleOf(page))))] : []),
  );
};
$("current").onclick = () => {
  listPages();
  $("places").hidden = !$("places").hidden;
  $("current").setAttribute("aria-expanded", !$("places").hidden);
  $("places").querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
};
addEventListener("pointerdown", ({ target }) => {
  if (!target.closest("#places, #current")) $("places").hidden = true;
});
// A click in the frame
addEventListener("blur", () => {
  if (document.activeElement !== frame) return;
  $("places").hidden = true;
  unfold(false);
});

// iOS: a field that has the cursor but no keyboard gets the keyboard with a tap.
addEventListener("click", ({ target }) => {
  if (!fingers.matches || !target.matches("textarea, input:not([type=file])")) return;
  if (visualViewport.height > innerHeight * 0.85) {
    target.blur();
    target.focus();
  }
});

/* Files */

const setName = (dialog) => {
  store.name = dialog.querySelector("input").value.trim();
  keep();
  show();
};
/** Open a dialog. On a touchscreen the cursor stays out of its field; see `compose`. */
const open = (dialog) => {
  dialog.querySelector("h2").autofocus = fingers.matches;
  dialog.showModal();
};
$("count").textContent = site.length;
const welcome = () => {
  $("welcome").querySelector("input").value = store.name;
  open($("welcome"));
};
$("help").onclick = welcome;
$("welcome").onclose = () => {
  store.welcomed = true;
  setName($("welcome"));
};

$("download").onclick = () => {
  const count = store.comments.length;
  $("summary").textContent = `The file holds ${count === 1 ? "one comment" : `${count} comments`}${several() ? ` by ${people().length} people` : ""}. Send it to the person who invited you.`;
  $("ready").querySelector("input").value = store.name;
  $("ready").returnValue = "";
  open($("ready"));
};
$("ready").onclose = () => {
  setName($("ready"));
  if ($("ready").returnValue !== "download") return;
  const order = new Map(byPageAll().map((page, i) => [page, i]));
  const comments = [...store.comments]
    .sort((a, b) => order.get(a.page) - order.get(b.page))
    .map(({ mine, ...comment }) => ({ ...comment, author: mine ? store.name : (comment.author ?? "") }));
  const content = { format: FORMAT, version: 1, reviewing, exported: new Date().toISOString(), comments };
  const name = (store.name || "anonymous").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
  const link = make("a", { href: URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" })), download: `psynet-feedback-${name}-${content.exported.slice(0, 10)}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  say(`Downloaded ${link.download}`);
};
const byPageAll = () => [...new Set([...site.map(({ page }) => page), ...store.comments.map(({ page }) => page)])];

/** Take only what a comment may hold from a file that somebody sent. */
const check = (comment) => {
  const text = (value, length = 4000) => (typeof value === "string" ? value.slice(0, length) : "");
  const target = comment?.target ?? {};
  const page = text(comment?.page, 300);
  if (!/^[\w][\w./-]*\.html$/.test(page) || page.includes("..") || !text(comment.text)) return null;
  const type = ["element", "text", "page"].includes(target.type) ? target.type : "page";
  const at = Array.isArray(target.at) ? target.at.slice(0, 2).map((share) => Math.min(1, Math.max(0, Number(share) || 0))) : [0, 0];
  return {
    id: text(comment.id, 80) || crypto.randomUUID(),
    created: text(comment.created, 40),
    page,
    view: comment.view === "old" ? "old" : "new",
    device: comment.device === "phone" ? "phone" : "computer",
    title: text(comment.title, 200),
    file: text(comment.file, 300),
    author: text(comment.author, 80),
    text: text(comment.text, 20000),
    ...(Array.isArray(comment.replies) && { replies: comment.replies.map((reply) => ({ author: text(reply?.author, 80), created: text(reply?.created, 40), text: text(reply?.text, 20000) })).filter((reply) => reply.text) }),
    target: {
      ...Object.fromEntries(["kind", "text", "part", "section", "anchor", "selector", "source", "theme"].filter((key) => target[key]).map((key) => [key, text(target[key])])),
      type: type === "text" && !target.quote ? "element" : type,
      kind: text(target.kind, 40) || "Text",
      text: text(target.text, 400),
      at,
      ...(target.quote && { quote: { before: text(target.quote.before, 80), text: text(target.quote.text), after: text(target.quote.after, 80) } }),
      ...(Array.isArray(target.window) && { window: target.window.slice(0, 2).map(Number) }),
    },
  };
};

async function take(files) {
  let added = 0;
  const broken = [];
  for (const file of files) {
    try {
      const content = JSON.parse(await file.text());
      if (content.format !== FORMAT || !Array.isArray(content.comments)) throw new Error("Not a feedback file");
      for (const raw of content.comments) {
        const comment = check(raw);
        if (!comment) continue;
        const index = store.comments.findIndex((other) => other.id === comment.id);
        if (index < 0) store.comments.push(comment);
        else store.comments[index] = { ...comment, ...(store.comments[index].mine && { mine: true }) };
        added += 1;
      }
    } catch {
      broken.push(file.name);
    }
  }
  keep();
  if (added) state.scope = "all";
  unfold(added > 0 && small.matches);
  show();
  say(broken.length ? `${broken.join(", ")} is not a feedback file.` : `Opened ${added} comment${added === 1 ? "" : "s"}.`);
}
$("open").onclick = () => $("files").click();
$("files").onchange = async () => {
  await take([...$("files").files]);
  $("files").value = "";
};
let drags = 0;
const drop = (yes) => document.documentElement.classList.toggle("dropping", yes);
addEventListener("dragenter", (event) => event.dataTransfer?.types.includes("Files") && ((drags += 1), drop(true)));
addEventListener("dragleave", () => (drags = Math.max(0, drags - 1)) || drop(false));
addEventListener("dragover", (event) => event.preventDefault());
addEventListener("drop", (event) => {
  event.preventDefault();
  drags = 0;
  drop(false);
  if (event.dataTransfer?.files.length) take([...event.dataTransfer.files]);
});

/* Start */

new ResizeObserver(fit).observe($("stage"));
small.addEventListener("change", show);
const [, before, asked] = location.hash.match(/^#(before\/)?([\w][\w./-]*\.html)$/) ?? [];
if (asked && !asked.includes("..")) state.page = asked;
if (before) state.view = "old";
fetch(new URL("version.json", HERE)).then((answer) => answer.json()).then((version) => (reviewing = version)).catch(() => {});
fit();
frame.src = fileOf(state.page, state.view);
if (!store.welcomed) welcome();
