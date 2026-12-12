// Yasashii Reader engine — pure text processing, no DOM, no network.
// Longest-match dictionary annotation + readability scoring.
// Runs in the browser and under Node (tests/engine.test.js).
(function (root) {
  "use strict";

  function buildIndex(dict) {
    const byFirst = new Map();
    let maxLen = 0;
    for (const e of dict) {
      const w = e[0];
      if (!byFirst.has(w[0])) byFirst.set(w[0], []);
      byFirst.get(w[0]).push(e);
      if (w.length > maxLen) maxLen = w.length;
    }
    for (const list of byFirst.values()) list.sort((a, b) => b[0].length - a[0].length);
    return { byFirst, maxLen };
  }

  const isKanji = (ch) => /[一-鿿々]/.test(ch);

  // annotate(text, dict) -> [{type:'text',text} | {type:'term',text,reading,plain,en,cat}]
  function annotate(text, dict) {
    const { byFirst } = buildIndex(dict);
    const out = [];
    let buf = "";
    let i = 0;
    const flush = () => { if (buf) { out.push({ type: "text", text: buf }); buf = ""; } };
    while (i < text.length) {
      const cands = byFirst.get(text[i]);
      let hit = null;
      if (cands) {
        for (const e of cands) {
          if (text.startsWith(e[0], i)) { hit = e; break; }
        }
      }
      if (hit) {
        flush();
        out.push({ type: "term", text: hit[0], reading: hit[1], plain: hit[2], en: hit[3], cat: hit[4] });
        i += hit[0].length;
      } else {
        buf += text[i];
        i += 1;
      }
    }
    flush();
    return out;
  }

  // Readability: share of kanji, average sentence length, hard-term density.
  // Score 0 (very hard) .. 100 (very easy), with a plain-language label.
  function readability(text, segments) {
    const chars = [...text.replace(/\s/g, "")];
    const total = chars.length || 1;
    const kanji = chars.filter(isKanji).length;
    const sentences = text.split(/[。！？!?\n]+/).map((s) => s.trim()).filter(Boolean);
    const avgSentence = sentences.length ? total / sentences.length : total;
    const terms = segments.filter((s) => s.type === "term");
    const uniqueTerms = new Set(terms.map((t) => t.text)).size;
    const kanjiRatio = kanji / total;
    const termDensity = terms.length / Math.max(1, total / 100); // terms per 100 chars
    let score = 100
      - Math.max(0, (kanjiRatio - 0.15)) * 105
      - Math.max(0, avgSentence - 25) * 0.5
      - Math.min(18, termDensity * 1.3);
    score = Math.max(2, Math.min(98, Math.round(score)));
    const label = score >= 75 ? "Easy to read" : score >= 55 ? "Mostly readable"
      : score >= 35 ? "Hard — many difficult words" : "Very hard — official / technical";
    return { score, label, total, kanji, kanjiRatio, sentences: sentences.length,
             avgSentence: Math.round(avgSentence * 10) / 10,
             termCount: terms.length, uniqueTerms };
  }

  function wordList(segments) {
    const seen = new Map();
    for (const s of segments) if (s.type === "term" && !seen.has(s.text)) seen.set(s.text, s);
    return [...seen.values()];
  }

  const api = { annotate, readability, wordList, buildIndex, isKanji };
  if (typeof module !== "undefined") module.exports = api;
  root.YasashiiEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
