// Mainboard IPOs only: [company, open date, close date]
let scores = {};
const ipos = [
    ["Sample Company", "2026-12-22", "2026-12-24"],
    ["Oswal Cables", "2026-12-28", "2026-12-30"],
    ["Shriram Food Industry", "2026-12-28", "2026-12-30"],
    ["Transline Technologies", "2026-12-28", "2026-12-30"],
    ["Sagar Defence Engineering", "2026-12-22", "2026-12-24"],
    ["Krishna Buildspace", "2026-12-22", "2026-12-24"],
    ["Supreet Chemicals", "2026-12-22", "2026-12-24"],
    ["Anjali Labtech", "2026-12-18", "2026-12-22"],
    ["Carlsberg India", "2026-12-17", "2026-12-21"],
    ["Ujin Pharma", "2026-12-17", "2026-12-21"],
    ["Hotel Polo Towers", "2026-12-17", "2026-12-21"],
    ["Appl Containers", "2026-12-17", "2026-12-21"],
    ["Svatantra Microfin", "2026-12-16", "2026-12-18"],
    ["Sillverton Industries", "2026-12-16", "2026-12-18"]
];
const approved = [
    ["Maharashtra Oil Extractions", "18 Dec"], ["T.C.Terrytex", "10 Dec"],
    ["Assetgro Fintech (StockGro)", "07 Dec"], ["Tablespace Technologies", "07 Dec"],
    ["Gemini Edibles & Fats India", "02 Dec"], ["Madhur Iron & Steel (India)", "02 Dec"]
];

// Today's date in India, as YYYY-MM-DD
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const status = (o, c) => today < o ? "Upcoming" : today > c ? "Closed" : "Open";
const show = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

function render(filter) {
    document.getElementById("rows").innerHTML = ipos
        .filter(([, o, c]) => filter === "All" || status(o, c) === filter)
        .map(([name, o, c]) => {
            const s = status(o, c);
            return `<tr class="${s === "Open" ? "open" : ""}"><td>${name}</td><td>${show(o)} to ${show(c)}</td><td>${s}</td><td><a href="ipo.html?name=${encodeURIComponent(name)}">${scores[name]?.total ?? "Not scored"}</a></td><td>${dot(scores[name])}</td></tr>`;
        }).join("") || '<tr><td colspan="5">No IPOs here right now. Choose “All”.</td></tr>';
}

document.querySelectorAll("button[data-f]").forEach(b => b.onclick = () => {
    document.querySelectorAll("button[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b));
    render(b.dataset.f);
});
document.getElementById("approvedRows").innerHTML =
    approved.map(([n, d]) => `<tr><td>${n}</td><td>${d}</td></tr>`).join("");
fetch("data/ipos.json")
    .then(r => r.json())
    .then(d => {
        scores = d;
        for (const [n, x] of Object.entries(d)) {
            if (!x.inputs?.open || !x.inputs?.close) continue;
            const i = ipos.findIndex(r => r[0] === n);
            const row = [n, x.inputs.open, x.inputs.close];
            if (i < 0) ipos.push(row); else ipos[i] = row;
        }
    })
    .catch(() => { })
    .finally(() => render(document.querySelector('[aria-pressed="true"]').dataset.f));