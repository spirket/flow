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
