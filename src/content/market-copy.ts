// Reads a market page's text from its Markdown file, so the page shows exactly
// what was approved. Only the small subset those files use is understood:
// # H1, ## H2, ### H3, paragraphs, "- " lists, "---", **bold**, [text](/path)
// and [text][ref] with "[ref]: url" definitions.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "../lib/i18n";

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; children: Inline[] }
  | { kind: "link"; text: string; href: string };

export type Block =
  | { kind: "h1" | "h2" | "h3"; text: string }
  | { kind: "p"; inline: Inline[] }
  | { kind: "ul"; items: Inline[][] }
  | { kind: "hr" };

export type MarketCopy = { blocks: Block[]; refs: Record<string, string> };

export function parseInline(src: string, refs: Record<string, string>): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*(?!\*)|\[([^\]]+)\]\(([^)]+)\)|\[([^\]]+)\]\[([^\]]+)\]/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    if (m.index > last) out.push({ kind: "text", text: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: "bold", children: parseInline(m[1], refs) });
    else if (m[2] !== undefined) out.push({ kind: "link", text: m[2], href: m[3] });
    else {
      const href = refs[m[5]];
      if (!href) throw new Error(`market copy: unknown link reference [${m[5]}]`);
      out.push({ kind: "link", text: m[4], href });
    }
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ kind: "text", text: src.slice(last) });
  return out;
}

export function parseMarkdown(md: string): MarketCopy {
  const refs: Record<string, string> = {};
  const body: string[] = [];
  for (const line of md.split(/\r?\n/)) {
    const def = line.match(/^\[([^\]]+)\]:\s*(\S+)\s*$/);
    if (def) refs[def[1]] = def[2];
    else body.push(line);
  }
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", inline: parseInline(para.join(" "), refs) });
    if (list.length) blocks.push({ kind: "ul", items: list.map((item) => parseInline(item, refs)) });
    para = [];
    list = [];
  };
  for (const line of body) {
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flush();
      blocks.push({ kind: (`h${h[1].length}` as "h1" | "h2" | "h3"), text: h[2].trim() });
    } else if (/^---+\s*$/.test(line)) {
      flush();
      blocks.push({ kind: "hr" });
    } else if (/^- /.test(line)) {
      if (para.length) flush();
      list.push(line.slice(2).trim());
    } else if (line.trim() === "") {
      flush();
    } else {
      if (list.length) flush();
      para.push(line.trim());
    }
  }
  flush();
  return { blocks, refs };
}

/** The visible text of some inline content, links reduced to their words. */
export function plainText(inline: Inline[]): string {
  return inline
    .map((i) => (i.kind === "text" ? i.text : i.kind === "link" ? i.text : plainText(i.children)))
    .join("");
}

export function loadMarketCopy(slug: string, locale: Locale): MarketCopy {
  const file = join(process.cwd(), "src", "content", "market-pages", slug, `${locale}.md`);
  return parseMarkdown(readFileSync(file, "utf8"));
}
