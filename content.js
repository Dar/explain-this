let activeLink = null;
let hideTimer = null;

const ICONS = {
  peek: "M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M6 12c1.500-2.700 3.500-4 6-4s4.500 1.300 6 4c-1.500 2.700-3.500 4-6 4s-4.500-1.300-6-4zM10.500 12a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0",
  close: "M6 6l12 12M18 6L6 18",
  external:
    "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
};

function initializeExtension() {
  document.addEventListener("pointerover", handlePointOver);
  document.addEventListener("pointerout", handlePointOut);
  // document.addEventListener("click", closePopUp);
  // document.addEventListener("scroll", repositionUI);
  // document.addEventListener("resize", resizeWindow);
}

function getPopup() {
  return document.getElementById("pl-popup");
}

function isCardOpen() {
  return Boolean(getPopup()?.querySelector(".pl-card"));
}

// The link and its popup count as one hover area
function isInHoverArea(node) {
  if (!(node instanceof Node)) return false;

  return Boolean(activeLink?.contains(node) || getPopup()?.contains(node));
}

function handlePointOver(event) {
  if (isCardOpen()) return;

  const element = event.target;

  if (isInHoverArea(element)) {
    clearTimeout(hideTimer);
    return;
  }

  if (!(element instanceof HTMLElement)) return;

  const target = element.closest("a[href]");

  if (!target) return;

  if (!isLinkValid(target)) return;
  if (target === activeLink) return;

  if (target.closest("p")) {
    clearTimeout(hideTimer);
    activeLink = target;
    console.log("Active link", activeLink);
    createPeekLinkButton(activeLink);
  }
}

function handlePointOut(event) {
  if (isCardOpen()) return;
  if (!isInHoverArea(event.target)) return;
  if (isInHoverArea(event.relatedTarget)) return;

  clearTimeout(hideTimer);
  hideTimer = setTimeout(closePeekLink, 500);
}

function closePeekLink() {
  clearTimeout(hideTimer);
  getPopup()?.remove();
  activeLink = null;
}

function repositionUI() {
  console.log("repositionUI");
}

function resizeWindow() {
  console.log("resizeWindow");
}

function isLinkValid(link) {
  const rawHref = link.getAttribute("href")?.trim();

  if (!rawHref || rawHref === "#" || rawHref.startsWith("javascript:")) {
    return false;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(link.href);
  } catch {
    return false;
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return false;
  }

  const isSamePage =
    parsedUrl.origin === window.location.origin &&
    parsedUrl.pathname === window.location.pathname &&
    parsedUrl.search === window.location.search;

  if (isSamePage) {
    return false;
  }

  if (
    link.hasAttribute("download") ||
    link.matches(".excluded, [data-no-popup]") ||
    link.getAttribute("aria-disabled") === "true"
  ) {
    return false;
  }

  return true;
}

function createPeekLinkButton(link) {
  getPopup()?.remove();

  const popup = document.createElement("div");
  popup.id = "pl-popup";
  // keep clicks in the popup away from the page's own handlers
  popup.addEventListener("click", (event) => event.stopPropagation());

  const button = createElement("button", "pl-button");
  button.type = "button";
  button.append(createIcon(ICONS.peek), "PeekLink");
  button.addEventListener("click", () => openPeekLinkCard(popup, link));

  popup.append(button);
  document.body.appendChild(popup);
  positionPopup(popup, link);
}

function openPeekLinkCard(popup, link) {
  clearTimeout(hideTimer);

  const card = createElement("div", "pl-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-label", "PeekLink");

  const header = createElement("div", "pl-header");
  const brand = createElement("div", "pl-brand");
  brand.append(createIcon(ICONS.peek), "PeekLink");

  const closeBtn = createElement("button", "pl-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close");
  closeBtn.append(createIcon(ICONS.close));
  closeBtn.addEventListener("click", closePeekLink);
  header.append(brand, closeBtn);

  const body = createElement("div", "pl-body");
  card.append(header, body);

  popup.replaceChildren(card);
  positionPopup(popup, link);
  handlePeekLinkClick(link, body);
}

function positionPopup(popup, link) {
  const rect = link.getBoundingClientRect();
  const maxLeft = document.documentElement.clientWidth - popup.offsetWidth - 16;
  const left = Math.max(16, Math.min(rect.left, maxLeft));

  popup.style.left = `${left + window.scrollX}px`;
  popup.style.top = `${rect.bottom + window.scrollY}px`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createIcon(pathData) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "pl-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", pathData);
  svg.append(path);
  return svg;
}

function createLoader() {
  return createElement("div", "pl-loader", "Loading");
}

async function handlePeekLinkClick(link, container) {
  container.replaceChildren(createLoader());

  //Sample Text
  const brief = {
    title: "Global Report",
    context: "The report examines increasing investment, highlightings growth",
  };

  displayPeek(container, brief, link);
}

async function getLinkContext(data) {
  const pythonUrl = "http://localhost:5000/explain";
  try {
    const response = await fetch(pythonUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!response) throw new Error("Failed to get context");
    const articleData = await response.json();
    return articleData;
  } catch (error) {
    return error;
  }
}

function displayPeek(container, brief, link) {
  const url = new URL(link.href);

  const footer = createElement("div", "pl-footer");
  const source = createElement(
    "span",
    "pl-source",
    `Source: ${url.hostname.replace(/^www\./, "")}`,
  );
  const readMore = createElement("a", "pl-read-more", "Read full article");
  readMore.href = url.href;
  readMore.target = "_blank";
  readMore.rel = "noopener noreferrer";
  readMore.append(createIcon(ICONS.external));
  footer.append(source, readMore);

  container.replaceChildren(
    createElement("h2", "pl-title", brief.title),
    createElement("div", "pl-label", "Quick context"),
    createElement("p", "pl-summary", brief.context),
    footer,
  );
}

initializeExtension();
