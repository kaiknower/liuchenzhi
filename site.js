// The HTML holds the email address only in parts, so scrapers that read the page source don't find it.
for (const link of document.querySelectorAll(".email-link")) {
  const address = link.dataset.user + "@" + link.dataset.host;
  link.href = "mailto:" + address;
  (link.querySelector("span") || link).textContent = address;
}

// Count both the starting month and the current month, like the completed roles.
for (const duration of document.querySelectorAll(".ongoing-duration")) {
  const [year, month] = duration.previousElementSibling.dateTime.split("-").map(Number);
  const now = new Date();
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month) + 1;
  if (months > 0) duration.textContent = ` · ${months} ${months === 1 ? "month" : "months"}`;
}

// Each publication keeps its BibTeX in a hidden <pre>. Add a button that copies it.
const status = document.createElement("p");
status.className = "sr-only";
status.setAttribute("aria-live", "polite");
document.body.append(status);

async function copyText(pre) {
  try {
    await navigator.clipboard.writeText(pre.textContent);
    return true;
  } catch {
    // No clipboard API: select the entry and try the older copy command.
    // If that fails too, leave the entry shown and selected so it can be copied by hand.
    pre.hidden = false;
    const range = document.createRange();
    range.selectNodeContents(pre);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    if (copied) {
      getSelection().removeAllRanges();
      pre.hidden = true;
    }
    return copied;
  }
}

for (const pre of document.querySelectorAll("pre.bibtex")) {
  const resources = pre.previousElementSibling;
  const paper = resources.getAttribute("aria-label").replace(/ resources$/, "");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "bibtex-copy";
  button.innerHTML = '<span>Copy BibTeX<span class="sr-only"></span></span><span aria-hidden="true">Copied</span>';
  button.querySelector(".sr-only").textContent = " for " + paper;
  let timer;
  button.addEventListener("click", async () => {
    const copied = await copyText(pre);
    status.textContent = copied
      ? "BibTeX for " + paper + " copied."
      : "BibTeX for " + paper + " is shown below the links and selected.";
    if (!copied) return;
    button.classList.add("copied");
    clearTimeout(timer);
    timer = setTimeout(() => button.classList.remove("copied"), 1800);
  });
  resources.append(button);
}
