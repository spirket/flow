// Only the Markdown that the two READMEs use.
const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Colors for the code of the guide: comments, strings, elements and keywords. */
const tokens =
  /(\/\/.*|\/\*[^]*?\*\/|<!--[^]*?-->)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|(<\/?[A-Za-z][\w.]*)|\b(import|export|from|const|return|function|async|await|type|default|new|null|true|false|if)\b(?![:-])/g;
export const highlight = (code: string) => {
  let html = "";
  let end = 0;
  for (const match of code.matchAll(tokens)) {
    const kind = ["c", "s", "t", "k"][
      match.slice(1).findIndex((part) => part !== undefined)
    ];
    html += `${escape(code.slice(end, match.index))}<i class="${kind}">${escape(match[0])}</i>`;
    end = match.index + match[0].length;
  }
  return html + escape(code.slice(end));
};

/** A box of code with a copy button, and with tabs when there are several. */
export const codeBox = (
  blocks: string[],
  names: string[],
  copy: string,
  label = "",
) =>
  `<div class="code" dir="ltr">${
    names.length
      ? `<div class="tabs" role="group"${label && ` aria-label="${label}"`}>${names.map((name, i) => `<button type="button" aria-pressed="${i === 0}">${name}</button>`).join("")}</div>`
      : ""
  }<div class="block">${blocks.map((html, i) => `<pre tabindex="0"${i ? " hidden" : ""}>${html}</pre>`).join("")}<button type="button" class="copy">${copy}</button></div></div>`;

function inline(text: string): string {
  const code: string[] = [];
  return escape(text)
    .replace(/`([^`]+)`/g, (_, value) => `\u0001${code.push(value) - 1}\u0001`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(
      /\u0001(\d+)\u0001/g,
      (_, i) => `<code dir="ltr">${code[+i]}</code>`,
    );
}

// The headings of both languages come in this order, and get the same addresses.
const ids = [
  "installation",
  "react",
  "vue",
  "nextjs",
  "nuxt",
  "javascript",
  "data-model",
  "organization-charts",
  "story-mode",
  "viewer-options",
  "languages",
  "styling",
  "errors",
];

export function markdown(source: string, copy: string, title: string) {
  const blocks: { language: string; html: string }[] = [];
  const headings: { id: string; text: string }[] = [];
  const parts: string[] = [];
  // The badges, the picture and the links at the top are for GitHub.
  const text = source
    .replace(/^<\/?div.*>$/gm, "")
    .replace(/^\[(!\[|[^\]]+\]\([^)]+\) · ).*$/gm, "");
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (!line.trim()) continue;
    const take = (start: string) => {
      const rows: string[] = [];
      while (lines[i]?.startsWith(start)) rows.push(lines[i++]!);
      i--;
      return rows;
    };
    if (line.startsWith("```")) {
      const code: string[] = [];
      while (!lines[++i]!.startsWith("```")) code.push(lines[i]!);
      const html = highlight(code.join("\n"));
      blocks.push({ language: line.slice(3), html });
      // One command for each package manager: a tab for each.
      const managers = code.map(
        (row) => /^(npm|pnpm|yarn|bun) /.exec(row)?.[1],
      );
      parts.push(
        code.length > 1 && managers.every(Boolean)
          ? codeBox(code.map(escape), managers as string[], copy)
          : codeBox([html], [], copy),
      );
    } else if (line.startsWith("## ")) {
      const id = ids[headings.length];
      if (!id)
        throw new Error(
          "Give this heading an address in site/markdown.ts: " + line,
        );
      headings.push({ id, text: line.slice(3) });
      parts.push(
        `<h2 id="${id}"><a href="#${id}">${inline(line.slice(3))}</a></h2>`,
      );
    } else if (line.startsWith("# ")) parts.push(`<h1>${title}</h1>`);
    else if (line.startsWith("- "))
      parts.push(
        `<ul>${take("- ")
          .map((row) => `<li>${inline(row.slice(2))}</li>`)
          .join("")}</ul>`,
      );
    else if (line.startsWith("|")) {
      const [head, , ...rows] = take("|").map((row) =>
        row
          .split("|")
          .slice(1, -1)
          .map((cell) => inline(cell.trim())),
      );
      parts.push(
        `<div class="table"><table><tr>${head!.map((cell) => `<th>${cell}</th>`).join("")}</tr>${rows
          .map(
            (row) =>
              `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`,
          )
          .join("")}</table></div>`,
      );
    } else parts.push(`<p>${inline(line)}</p>`);
  }
  if (headings.length !== ids.length)
    throw new Error("A README is missing a heading.");
  // On GitHub a link to a heading has its words, and here its address.
  let html = parts.join("\n");
  for (const { id, text } of headings)
    html = html.replaceAll(
      `href="#${text.toLowerCase().replaceAll(" ", "-")}"`,
      `href="#${id}"`,
    );
  return { html, headings, blocks };
}
