const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

await chrome.scripting.executeScript({
  target: { tabId: tab.id },
  func: () => {
    const linkTexts = [...document.querySelectorAll("a")]
      .map((a) => a.textContent.trim())
      .filter(Boolean);

    console.log("Page links:", linkTexts);
  },
});
