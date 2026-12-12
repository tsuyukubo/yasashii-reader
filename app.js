// Yasashii Reader UI. All processing is local; no network calls.
(function () {
"use strict";
const $ = (id) => document.getElementById(id);
const CAT = { city: "🏛 City hall", school: "🏫 School", health: "🏥 Health", life: "🌱 Everyday", tech: "💻 Tech"};

const SAMPLES = {
city: "児童手当の申請について\n対象となる世帯の保護者の方は、申請書に必要事項を記入し、期限までに窓口へ提出してください。提出期限は12月25日必着です。所得の証明書を添付してください。手数料は不要です。期限を過ぎた場合、給付が遅れる場合があります。お問い合わせは福祉担当までお願いします。",
school: "授業参観と懇談会のお知らせ\n来週の金曜日に授業参観を実施します。児童は給食の後、下校します。欠席する場合は連絡帳でお知らせください。奨学金の申請を希望する生徒は、提出物を担任へ提出してください。教材費の納付期限は今月末です。",
health: "\n発熱や咳などの症状がある方は、受付で保険証を提示し、受診してください。処方された薬は食後に服用してください。副作用が出た場合は、すぐに病院へ連絡してください。ワクチンの接種を希望する方は、予約が必要です。休診日は日曜日です。",
};

let currentText = "";
let readSize = 21;

function esc(s) { return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));}

function render() {
const text = $("input").value.trim();
currentText = text;
const out = $("output");
if (!text) { out.innerHTML = '<p class="empty">Paste some Japanese text first — or tap a sample above.</p>'; return;}
const segs = YasashiiEngine.annotate(text, DICT);
out.innerHTML = segs.map((s, i) => s.type === "text"
? esc(s.text)
: `<span class="term" tabindex="0" role="button" data-i="${i}" aria-label="${esc(s.text)}: ${esc(s.en)}"><ruby>${esc(s.text)}<rt>${esc(s.reading)}</rt></ruby></span>`
).join("");
out.querySelectorAll(".term").forEach((el) => {
const seg = segs[Number(el.dataset.i)];
const show = () => showCard(seg, el);
el.addEventListener("click", show);
el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show();}});
});

const r = YasashiiEngine.readability(text, segs);
$("meter").hidden = false;
$("scoreNum").textContent = r.score + " / 100";
$("scoreLabel").textContent = "Readability of the original: " + r.label;
$("barFill").style.width = r.score + "%";
$("stats").textContent = `${r.total} characters · ${Math.round(r.kanjiRatio * 100)}% kanji · avg sentence ${r.avgSentence} chars · ${r.termCount} hard words explained (${r.uniqueTerms} unique)`;

const words = YasashiiEngine.wordList(segs);
$("words").innerHTML = words.length? words.map((w) =>
`<button class="flash" aria-label="Flashcard ${esc(w.text)}"><span class="w">${esc(w.text)}</span> <span class="r">${esc(w.reading)}</span><span class="back">${esc(w.plain)}<br><em>${esc(w.en)}</em></span><br><span class="tap">tap to flip</span></button>`
).join(""): '<p class="empty">No dictionary words found — try a sample notice.</p>';
$("words").querySelectorAll(".flash").forEach((f) => f.addEventListener("click", () => f.classList.toggle("flipped")));
$("copyWords").hidden =!words.length;
$("copyWords").onclick = () => {
const list = words.map((w) => `${w.text}（${w.reading}）— ${w.plain} / ${w.en}`).join("\n");
if (navigator.clipboard) navigator.clipboard.writeText(list);
$("copyWords").textContent = "Copied ✓";
setTimeout(() => ($("copyWords").textContent = "Copy word list"), 1600);
};
if (words.length) showCard(words[0], null);
}

function showCard(seg, el) {
document.querySelectorAll(".term.active").forEach((t) => t.classList.remove("active"));
if (el) el.classList.add("active");
const card = $("card");
card.hidden = false;
card.innerHTML = `<span class="cat">${CAT[seg.cat] || seg.cat}</span>
<span class="word" lang="ja">${esc(seg.text)}</span><span class="reading" lang="ja">${esc(seg.reading)}</span>
<p lang="ja">やさしい日本語：${esc(seg.plain)}</p>
<p>English: <strong>${esc(seg.en)}</strong></p>`;
}

$("go").addEventListener("click", render);
document.querySelectorAll("[data-sample]").forEach((b) => b.addEventListener("click", () => {
$("input").value = SAMPLES[b.dataset.sample];
render();
}));
$("listen").addEventListener("click", () => {
if (!currentText ||!("speechSynthesis" in window)) return;
speechSynthesis.cancel();
const u = new SpeechSynthesisUtterance(currentText);
u.lang = "ja-JP"; u.rate = 0.85;
speechSynthesis.speak(u);
});
$("furi").addEventListener("click", (e) => {
const off = document.body.classList.toggle("no-furi");
e.currentTarget.setAttribute("aria-pressed", String(!off));
});
$("contrast").addEventListener("click", (e) => {
const on = document.body.classList.toggle("contrast");
e.currentTarget.setAttribute("aria-pressed", String(on));
});
const setSize = (d) => { readSize = Math.max(16, Math.min(34, readSize + d)); document.documentElement.style.setProperty("--read-size", readSize + "px");};
$("bigger").addEventListener("click", () => setSize(2));
$("smaller").addEventListener("click", () => setSize(-2));

// Start with the city-hall sample so the first screen already demonstrates the idea.
$("input").value = SAMPLES.city;
render();
})();
