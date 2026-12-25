const name = new URLSearchParams(location.search).get("name");
const summary = document.getElementById("summary");
document.getElementById("name").textContent = name || "IPO details";

const LABELS = {
    qib: "QIB subscription",
    valuation: "Valuation vs peers",
    financials: "Financials and cash flow",
    anchor: "Anchor investors",
    governance: "Debt, governance and use of money",
    market: "Market and sector trend"
};

const showDate = d => {
    if (!d) return "–";
    const dt = new Date(d);
    return isNaN(dt) ? d : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

function addTable(title, rows, headerRow = null) {
    if (!rows.length) return;
    const section = document.createElement("section");
    const h2 = document.createElement("h2");
    h2.textContent = title;
    const wrap = document.createElement("div");
    wrap.className = "scroll";
    const tbl = document.createElement("table");

    if (headerRow) {
        const thead = tbl.createTHead();
        const tr = thead.insertRow();
        headerRow.forEach(text => {
            const th = document.createElement("th");
            th.textContent = text;
            tr.append(th);
        });
    }

    const tbody = tbl.createTBody();
    rows.forEach(cells => {
        const tr = tbody.insertRow();
        cells.forEach(c => {
            tr.insertCell().textContent = c === "" || c == null ? "–" : c;
        });
    });

    wrap.append(tbl);
    section.append(h2, wrap);
    document.querySelector("main").append(section);
}

fetch("data/ipos.json", { cache: "no-store" })
    .then(r => {
        if (!r.ok) throw new Error("Failed to load data/ipos.json");
        return r.json();
    })
    .then(data => {
        const ipo = data[name];
        if (!ipo) {
            summary.textContent = "Not scored yet.";
            return;
        }
        const x = ipo.inputs || {};
        summary.textContent = "";
        summary.append(createDot(ipo));
        const flagText = (ipo.red_flag ?? "").trim() || "none recorded";
        const totalText = ipo.total != null ? `${ipo.total}/100` : "not scored";
        summary.append(` Total: ${totalText}. Red flag: ${flagText}`);

        const calcEntries = Object.entries(ipo.calc || {});
        const missingCalc = calcEntries.filter(([, v]) => v === "–").length;
        if (missingCalc > 0) {
            const warn = document.createElement("p");
            warn.className = "note warn";
            warn.textContent = `Note: ${missingCalc} of ${calcEntries.length} calculated metrics are missing data (shown as “–”). Verify the RHP before relying on this score.`;
            document.querySelector("main").append(warn);
        }

        if (x.open || x.close || x.price || x.lot) {
            addTable("Issue details", [
                ["Opens", showDate(x.open)],
                ["Closes", showDate(x.close)],
                ["Issue price (₹)", x.price],
                ["Lot size", x.lot]
            ]);
        }

        const subCats = [["QIB", "q"], ["NII", "n"], ["Retail", "r"], ["Total", "t"]];
        const hasSub = subCats.some(([, k]) => x[k + 1] || x[k + 2] || x[k + 3]);
        if (hasSub) {
            addTable(
                "Subscription (times)",
                subCats.map(([label, k]) => [label, x[k + 1], x[k + 2], x[k + 3]]),
                ["Category", "Day 1", "Day 2", "Day 3"]
            );
        }

        addTable("Calculations", calcEntries);

        const pointEntries = Object.entries(ipo.points || {})
            .map(([k, v]) => [LABELS[k] || (k[0].toUpperCase() + k.slice(1)), v]);
        addTable("Score by factor", pointEntries, ["Factor", "Points"]);
    })
    .catch(() => {
        summary.textContent = "Could not load the details.";
    });
