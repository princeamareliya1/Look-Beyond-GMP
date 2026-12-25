// Mainboard IPOs only: [company, open date, close date]
let scores = {};
const ipos = [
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
    ["Maharashtra Oil Extractions", "18 Dec"],
    ["T.C.Terrytex", "10 Dec"],
    ["Assetgro Fintech (StockGro)", "07 Dec"],
    ["Tablespace Technologies", "07 Dec"],
    ["Gemini Edibles & Fats India", "02 Dec"],
    ["Madhur Iron & Steel (India)", "02 Dec"]
];

// Today's date in India, as YYYY-MM-DD
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const status = (o, c) => today < o ? "Upcoming" : today > c ? "Closed" : "Open";
const show = d => {
    const dt = new Date(d);
    return isNaN(dt) ? d : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
};

function makeGainCell(tr, gainText) {
    const td = tr.insertCell();
    td.className = "num";
    const text = gainText && gainText !== "–" ? gainText : "–";
    td.textContent = text;
    const val = parseFloat(text);
    if (Number.isFinite(val)) {
        td.classList.add(val >= 0 ? "gain-pos" : "gain-neg");
    }
}

function updateStats() {
    let open = 0, upcoming = 0, closed = 0, scored = 0;
    ipos.forEach(([name, o, c]) => {
        const s = status(o, c);
        if (s === "Open") open++;
        else if (s === "Upcoming") upcoming++;
        else closed++;
        if (scores[name]?.total != null) scored++;
    });
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("stat-open", open);
    set("stat-upcoming", upcoming);
    set("stat-scored", scored);
    set("stat-closed", closed);
}

function renderPast() {
    const pastBody = document.getElementById("pastRows");
    pastBody.textContent = "";
    const entries = Object.entries(scores).filter(([, x]) => {
        const g = x.calc?.["Listing gain"];
        return (g && g !== "–") || (x.inputs?.listing && x.inputs?.listing !== "");
    });

    if (!entries.length) {
        const tr = pastBody.insertRow();
        const td = tr.insertCell();
        td.colSpan = 5;
        td.className = "note";
        td.textContent = "No listed IPOs recorded yet. Add a listing price in admin.html after listing day to track score accuracy.";
        return;
    }

    entries.forEach(([name, x]) => {
        const tr = pastBody.insertRow();
        tr.insertCell().textContent = name;

        const scoreCell = tr.insertCell();
        scoreCell.className = "num";
        const link = document.createElement("a");
        link.href = `ipo.html?name=${encodeURIComponent(name)}`;
        link.textContent = x.total ?? "Not scored";
        scoreCell.append(link);

        const priceCell = tr.insertCell();
        priceCell.className = "num";
        priceCell.textContent = x.inputs?.price || "–";

        const listCell = tr.insertCell();
        listCell.className = "num";
        listCell.textContent = x.inputs?.listing || "–";

        makeGainCell(tr, x.calc?.["Listing gain"]);
    });
}

function render() {
    const filter = document.querySelector('button[data-f][aria-pressed="true"]').dataset.f;
    const query = document.getElementById("search").value.trim().toLowerCase();
    const sortBy = document.getElementById("sort").value;

    const filtered = ipos
        .filter(([name, o, c]) => (filter === "All" || status(o, c) === filter) && name.toLowerCase().includes(query))
        .sort((a, b) => {
            if (sortBy === "date-asc") return a[1].localeCompare(b[1]);
            if (sortBy === "name-asc") return a[0].localeCompare(b[0]);
            if (sortBy === "score-desc") {
                const sa = scores[a[0]]?.total ?? -1;
                const sb = scores[b[0]]?.total ?? -1;
                return sb - sa || b[1].localeCompare(a[1]);
            }
            return b[1].localeCompare(a[1]);
        });

    const tbody = document.getElementById("rows");
    tbody.textContent = "";

    if (!filtered.length) {
        const tr = tbody.insertRow();
        const td = tr.insertCell();
        td.colSpan = 6;
        td.className = "note";
        td.textContent = "No matching IPOs right now. Try “All” or clear the search.";
        return;
    }

    filtered.forEach(([name, o, c]) => {
        const s = status(o, c);
        const tr = tbody.insertRow();
        if (s === "Open") tr.className = "open";

        tr.insertCell().textContent = name;
        tr.insertCell().textContent = `${show(o)} to ${show(c)}`;

        const statusCell = tr.insertCell();
        const badge = document.createElement("span");
        badge.className = `badge ${s.toLowerCase()}`;
        badge.textContent = s;
        statusCell.append(badge);

        const scoreCell = tr.insertCell();
        scoreCell.className = "num";
        const link = document.createElement("a");
        link.href = `ipo.html?name=${encodeURIComponent(name)}`;
        link.textContent = scores[name]?.total ?? "Not scored";
        scoreCell.append(link);

        tr.insertCell().append(createDot(scores[name]));
        makeGainCell(tr, scores[name]?.calc?.["Listing gain"]);
    });
}

document.querySelectorAll("button[data-f]").forEach(b => b.onclick = () => {
    document.querySelectorAll("button[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b));
    render();
});

document.getElementById("search").addEventListener("input", render);
document.getElementById("sort").addEventListener("change", render);

const approvedBody = document.getElementById("approvedRows");
approved.forEach(([n, d]) => {
    const tr = approvedBody.insertRow();
    tr.insertCell().textContent = n;
    tr.insertCell().textContent = d;
});

loadAllIpos()
    .then(d => {
        scores = d;
        if (isSupabaseEnabled()) {
            // In live Supabase mode, the database is the single source of truth (so deletes appear immediately).
            ipos.length = 0;
        }
        for (const [n, x] of Object.entries(d)) {
            if (!x.inputs?.open || !x.inputs?.close) continue;
            const i = ipos.findIndex(r => r[0] === n);
            const row = [n, x.inputs.open, x.inputs.close];
            if (i < 0) ipos.push(row); else ipos[i] = row;
        }
        const latestUpdate = Object.values(d)
            .map(x => x.updated_at)
            .filter(Boolean)
            .sort()
            .pop();
        if (latestUpdate) {
            const el = document.getElementById("last-updated");
            const dt = new Date(latestUpdate);
            if (el && !isNaN(dt)) {
                el.textContent = dt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Asia/Kolkata"
                });
            }
        }
    })
    .catch(() => { })
    .finally(() => {
        updateStats();
        render();
        renderPast();
    });

// Live IST clock in hero and footer
function updateClock() {
    const t = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
    const h = document.getElementById("live-clock");
    const f = document.getElementById("footer-clock");
    if (h) h.textContent = t;
    if (f) f.textContent = t;
}
updateClock();
setInterval(updateClock, 30000);

// Public visitor counter (total only)
const visitorEl = document.getElementById("total-visitors");
if (visitorEl && typeof trackAndFetchTotalVisits === "function") {
    trackAndFetchTotalVisits()
        .then(total => {
            if (total != null && Number.isFinite(Number(total))) {
                visitorEl.textContent = Number(total).toLocaleString("en-IN");
            }
        })
        .catch(() => { });
}
