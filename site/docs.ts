import { words } from "./words.js";
const say = words[document.documentElement.lang === "fa" ? "fa" : "en"];

// Tabs and the copy button of each box of code.
for (const box of document.querySelectorAll<HTMLElement>(".code")) {
  const tabs = [...box.querySelectorAll<HTMLButtonElement>(".tabs button")];
  const blocks = [...box.querySelectorAll("pre")];
  tabs.forEach((tab, i) => {
    tab.onclick = () => {
      tabs.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === tab)),
      );
      blocks.forEach((block, j) => (block.hidden = i !== j));
    };
  });
  const copy = box.querySelector<HTMLButtonElement>(".copy")!;
  copy.onclick = async () => {
    const shown = blocks.find((block) => !block.hidden)!;
    try {
      await navigator.clipboard.writeText(shown.textContent!);
      copy.textContent = say.copied;
    } catch {
      copy.textContent = say.failed;
    }
    setTimeout(() => (copy.textContent = say.copy), 1400);
  };
}

// The list of the headings: closed on a phone, and it shows where the reader is.
const contents = document.querySelector<HTMLDetailsElement>(".contents");
if (contents) {
  const narrow = matchMedia("(max-width: 900px)");
  const fold = () => (contents.open = !narrow.matches);
  narrow.onchange = fold;
  fold();
  const links = [...contents.querySelectorAll("a")];
  for (const link of links)
    link.onclick = () => {
      if (narrow.matches) contents.open = false;
    };
  const headings = [...document.querySelectorAll<HTMLElement>("article h2")];
  const show = () => {
    const past = headings.filter((h) => h.getBoundingClientRect().top < 140);
    const end = innerHeight + scrollY >= document.body.scrollHeight - 4;
    const now = end ? headings.length - 1 : past.length - 1;
    links.forEach((link, i) => {
      if (i === now) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", show, { passive: true });
  show();
}
