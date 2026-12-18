import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

/* One shared page layout for every insight document (white papers and use cases).
   The text comes from src/insightContent.json, which tools/make-insights.mjs writes from
   content/insights/*.md. Mock-up only: the production build does not include this page. */

export type InsightBlock =
  | { t: "h2" | "h3" | "p" | "note"; x: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "table"; rows: string[][] };
export interface InsightDoc {
  id: string;
  subtitle: string;
  facts: string[][];
  blocks: InsightBlock[];
}

interface Theme {
  navy: string;
  blue: string;
  blueSoft: string;
  ink: string;
  muted: string;
  border: string;
  grayBg: string;
  white: string;
  serif: string;
}

interface Props {
  title: string;
  kind: string;
  date: string;
  pdfUrl: string;
  doc: InsightDoc | null | undefined;
  theme: Theme;
  isMobile: boolean;
  /** Version 2 uses larger type and more space */
  open: boolean;
  onBack: () => void;
  onContact: () => void;
}

/* The same closing paragraph the firm's own white papers end with */
const ABOUT =
  "Continuum Alternative Services provides operational, treasury, credit, and technology advisory services to private equity sponsors and alternative investment managers. We specialize in operating-model reviews, institutional readiness, credit facility workflows, and platform scalability—delivering clear, actionable insight built for decision-makers.";

const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** **bold**, *italic* and [text](address) inside a line of text */
function inline(text: string, linkColor: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let from = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > from) parts.push(text.slice(from, match.index));
    if (match[1]) {
      parts.push(
        <a
          key={match.index}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: linkColor, overflowWrap: "anywhere" }}
        >
          {match[1]}
        </a>,
      );
    } else if (match[3]) parts.push(<strong key={match.index}>{match[3]}</strong>);
    else parts.push(<em key={match.index}>{match[4]}</em>);
    from = match.index + match[0].length;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

export default function InsightArticle({ title, kind, date, pdfUrl, doc, theme, isMobile, open, onBack, onContact }: Props) {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1100px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1100px)");
    const update = () => setWide(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const size = (v1: number, v2: number) => `${open ? v2 : v1}px`;
  const bodyStyle: CSSProperties = {
    fontSize: isMobile ? "16px" : size(16, 17),
    lineHeight: 1.7,
    color: theme.ink,
    margin: "0 0 16px 0",
  };
  const h2Style: CSSProperties = {
    fontFamily: theme.serif,
    fontSize: isMobile ? "22px" : size(24, 28),
    lineHeight: 1.25,
    color: theme.navy,
    margin: isMobile ? "34px 0 12px 0" : "44px 0 14px 0",
    scrollMarginTop: "110px",
  };
  const h3Style: CSSProperties = {
    fontSize: isMobile ? "17px" : size(17, 19),
    lineHeight: 1.35,
    fontWeight: 700,
    color: theme.navy,
    margin: "26px 0 8px 0",
  };
  const linkButton: CSSProperties = {
    background: "none",
    border: "none",
    padding: 0,
    color: theme.blue,
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "left",
  };
  const button = (primary: boolean): CSSProperties => ({
    display: "inline-block",
    padding: "11px 22px",
    borderRadius: open ? "999px" : "5px",
    border: `1px solid ${theme.navy}`,
    backgroundColor: primary ? theme.navy : theme.white,
    color: primary ? theme.white : theme.navy,
    fontSize: "15px",
    fontWeight: 600,
    textDecoration: "none",
    cursor: "pointer",
  });

  const sections = (doc?.blocks ?? []).filter((b) => b.t === "h2") as { t: "h2"; x: string }[];
  const showContents = wide && !isMobile && sections.length >= 4;

  return (
    <main style={{ backgroundColor: theme.white }}>
      <div
        style={{
          maxWidth: showContents ? "1180px" : "800px",
          margin: "0 auto",
          padding: isMobile ? "24px 20px 40px 20px" : "40px 32px 72px 32px",
          boxSizing: "border-box",
        }}
      >
        <button onClick={onBack} style={{ ...linkButton, marginBottom: isMobile ? "18px" : "26px" }}>
          ← All insights
        </button>

        <header style={{ maxWidth: "800px", borderBottom: `1px solid ${theme.border}`, paddingBottom: "24px" }}>
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: theme.blue,
              marginBottom: "12px",
            }}
          >
            {kind} · {date}
          </div>
          <h1
            style={{
              fontFamily: theme.serif,
              fontSize: isMobile ? "28px" : size(36, 42),
              lineHeight: 1.16,
              color: theme.navy,
              margin: "0 0 12px 0",
            }}
          >
            {title}
          </h1>
          {doc?.subtitle && (
            <p style={{ fontSize: isMobile ? "17px" : size(19, 21), lineHeight: 1.45, color: theme.muted, margin: "0 0 18px 0" }}>
              {doc.subtitle}
            </p>
          )}
          <a href={pdfUrl} target="_blank" rel="noopener noreferrer" style={{ ...button(false), marginTop: "6px" }}>
            Download the PDF ↗
          </a>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: showContents ? "minmax(0, 800px) 260px" : "minmax(0, 1fr)",
            gap: "56px",
            alignItems: "start",
          }}
        >
          <article style={{ minWidth: 0, paddingTop: "24px" }}>
            {!!doc?.facts.length && (
              <dl
                style={{
                  backgroundColor: theme.grayBg,
                  border: `1px solid ${theme.border}`,
                  borderRadius: open ? "14px" : "5px",
                  padding: isMobile ? "16px 18px" : "20px 24px",
                  margin: "0 0 8px 0",
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "150px 1fr",
                  gap: isMobile ? "2px 0" : "10px 20px",
                }}
              >
                {doc.facts.map(([label, value]) => [
                  <dt
                    key={label}
                    style={{ fontSize: "13.5px", fontWeight: 700, color: theme.navy, marginTop: isMobile ? "10px" : 0 }}
                  >
                    {label}
                  </dt>,
                  <dd key={label + "v"} style={{ margin: 0, fontSize: "15px", lineHeight: 1.55, color: theme.ink }}>
                    {value}
                  </dd>,
                ])}
              </dl>
            )}

            {!doc && <p style={bodyStyle}>Loading…</p>}

            {doc?.blocks.map((block, index) => {
              if (block.t === "h2")
                return (
                  <h2 key={index} id={slugOf(block.x)} style={index === 0 && !doc.facts.length ? { ...h2Style, marginTop: "8px" } : h2Style}>
                    {block.x}
                  </h2>
                );
              if (block.t === "h3")
                return (
                  <h3 key={index} style={h3Style}>
                    {block.x}
                  </h3>
                );
              if (block.t === "p")
                return (
                  <p key={index} style={bodyStyle}>
                    {inline(block.x, theme.blue)}
                  </p>
                );
              if (block.t === "note")
                return (
                  <p
                    key={index}
                    style={{
                      ...bodyStyle,
                      fontSize: "14.5px",
                      color: theme.muted,
                      borderLeft: `3px solid ${theme.border}`,
                      paddingLeft: "14px",
                      marginTop: "28px",
                    }}
                  >
                    {block.x}
                  </p>
                );
              if (block.t === "ul" || block.t === "ol") {
                const List = block.t;
                return (
                  <List key={index} style={{ ...bodyStyle, paddingLeft: "22px" }}>
                    {block.items.map((item) => (
                      <li key={item} style={{ marginBottom: "7px" }}>
                        {inline(item, theme.blue)}
                      </li>
                    ))}
                  </List>
                );
              }
              if (block.t !== "table") return null;
              const [head, ...rows] = block.rows;
              return (
                <div key={index} style={{ overflowX: "auto", margin: "8px 0 20px 0" }}>
                  <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "15px", lineHeight: 1.5 }}>
                    <thead>
                      <tr>
                        {head.map((cell) => (
                          <th
                            key={cell}
                            scope="col"
                            style={{
                              textAlign: "left",
                              padding: "10px 12px",
                              backgroundColor: theme.blueSoft,
                              color: theme.navy,
                              border: `1px solid ${theme.border}`,
                            }}
                          >
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell, c) => (
                            <td key={c} style={{ padding: "10px 12px", border: `1px solid ${theme.border}`, color: theme.ink }}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}

            {doc && (
              <footer style={{ marginTop: isMobile ? "36px" : "52px", borderTop: `1px solid ${theme.border}`, paddingTop: "24px" }}>
                <h2 style={{ ...h2Style, marginTop: 0 }}>About Continuum Alternative Services</h2>
                <p style={bodyStyle}>{ABOUT}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "20px" }}>
                  <button onClick={onContact} style={button(true)}>
                    Start a Conversation →
                  </button>
                  <a href={pdfUrl} target="_blank" rel="noopener noreferrer" style={button(false)}>
                    Download the PDF ↗
                  </a>
                </div>
              </footer>
            )}
          </article>

          {showContents && (
            <nav
              aria-label="On this page"
              style={{ position: "sticky", top: "118px", paddingTop: "32px", maxHeight: "calc(100vh - 150px)", overflowY: "auto" }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: theme.navy,
                  marginBottom: "12px",
                }}
              >
                On this page
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, borderLeft: `1px solid ${theme.border}` }}>
                {sections.map((section) => (
                  <li key={section.x} style={{ margin: 0 }}>
                    <a
                      href={`#${slugOf(section.x)}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(slugOf(section.x))?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      style={{
                        display: "block",
                        padding: "6px 0 6px 14px",
                        fontSize: "14px",
                        lineHeight: 1.4,
                        color: theme.muted,
                        textDecoration: "none",
                      }}
                    >
                      {section.x}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
