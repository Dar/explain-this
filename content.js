function initializeExtension() {
  let activeLink,
    explainButton,
    explainPopUp = null;
  document.addEventListener("pointerover", handlePointOver);
  // document.addEventListener("pointerout", handlePointOut);
  // document.addEventListener("click", closePopUp);
  // document.addEventListener("scroll", repositionUI);
  // document.addEventListener("resize", resizeWindow);
}

function handlePointOver(event) {
  const element = event.target;
  if (!(element instanceof HTMLElement)) return;

  const target = element.closest("a[href]");
  if (!target) {
    return;
  }
  if (isLinkValid(target)) {
  }
  console.log("Target", target);
  // if (!target) return;

  // const link = target.closest("a[href]");
}

function handlePointOut() {
  console.log("handlePointOut");
}
function closePopUp() {
  console.log("closePopUp");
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
    return true;
  }

  if (!["http:", "https:"].includes(link.protocol)) {
    return true;
  }

  if (link.origin !== window.location.origin) {
    return true;
  }

  if (link.target === "_blank" || link.hasAttribute("download")) {
    return true;
  }
  if (
    link.matches(".excluded, .no-router, [data-no-track]") ||
    link.getAttribute("aria-disabled") === "true"
  ) {
    return true;
  }

  return false;
}

function createExplainThisPopup() {
  document.getElementById("explain-this-popup")?.remove();

  const explainTip = document.createElement("div");
  explainTip.id = "gc-confirm-tooltip";
  explainTip.className = "gc-tooltip";
  explainTip.setAttribute("role", "dialog");

  const explainTipBody = document.createElement("div");
  explainTipBody.className = "gc-tooltip-body";

  const heading = document.createElement("h4");
  heading.className = "gc-tooltip-title";
  heading.textContent = "Get Context for this shit!";

  const text = document.createElement("p");
  text.className = "gc-tooltip-message";
  text.textContent = `click below to find context.`;

  explainTipBody.append(heading, text);

  //Footer
  const footer = document.createElement("div");
  footer.className = "gc-tooltip-footer";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "gc-tooltip-btn gc-tooltip-btn-cancel";
  cancelBtn.textContent = "Cancel";

  const confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className = "gc-tooltip-btn gc-tooltip-btn-confirm";
  confirmBtn.textContent = "Confirm";

  footer.append(cancelBtn, confirmBtn);
  tooltip.append(body, footer);
  document.body.appendChild(tooltip);
}
initializeExtension();
