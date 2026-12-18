// Turns the insight documents in content/insights/*.md into src/insightContent.json, which the
// mock-up's insight pages read. Run after editing a document:  node tools/make-insights.mjs
// Each file: a header between --- lines (id, optional subtitle, optional "fact: Label | Value" lines),
// then the text. Supported: ## section, ### subsection, paragraphs, "- " bullets, "1. " numbered
// lists, | tables |, "> " notes, **bold**, *italic* and [text](address) links.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = "content/insights";
const out = {};
for (const file of readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const text = readFileSync(join(dir, file), "utf8");
  const [, header, body] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const doc = { id: "", subtitle: "", facts: [], blocks: [] };
  for (const line of header.split("\n")) {
    const at = line.indexOf(":");
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    if (key === "fact") doc.facts.push(value.split("|").map((part) => part.trim()));
    else if (key) doc[key] = value;
  }
  const lines = body.split("\n");
  let i = 0;
  const last = () => doc.blocks[doc.blocks.length - 1];
  while (i < lines.length) {
    const line = lines[i].trim();
    i += 1;
    if (!line) continue;
    if (line.startsWith("## ")) doc.blocks.push({ t: "h2", x: line.slice(3) });
    else if (line.startsWith("### ")) doc.blocks.push({ t: "h3", x: line.slice(4) });
    else if (line.startsWith("> ")) doc.blocks.push({ t: "note", x: line.slice(2) });
    else if (line.startsWith("- ")) {
      if (last()?.t === "ul") last().items.push(line.slice(2));
      else doc.blocks.push({ t: "ul", items: [line.slice(2)] });
    } else if (/^\d+\. /.test(line)) {
      const item = line.replace(/^\d+\. /, "");
      if (last()?.t === "ol") last().items.push(item);
      else doc.blocks.push({ t: "ol", items: [item] });
    } else if (line.startsWith("|")) {
      const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (cells.every((c) => /^-+$/.test(c))) continue;
      if (last()?.t === "table") last().rows.push(cells);
      else doc.blocks.push({ t: "table", rows: [cells] });
    } else doc.blocks.push({ t: "p", x: line });
  }
  // A "Client" section holding one paragraph is shown with the other engagement facts
  const clientAt = doc.blocks.findIndex((b) => b.t === "h2" && b.x === "Client");
  if (clientAt >= 0 && doc.blocks[clientAt + 1]?.t === "p" && doc.blocks[clientAt + 2]?.t !== "p") {
    doc.facts.unshift(["Client", doc.blocks[clientAt + 1].x]);
    doc.blocks.splice(clientAt, 2);
  }
  if (!doc.id) throw new Error(`${file}: no id`);
  out[slug] = doc;
}
writeFileSync("src/insightContent.json", JSON.stringify(out, null, 1) + "\n");
console.log(`${Object.keys(out).length} insight documents written to src/insightContent.json`);
