const name = new URLSearchParams(location.search).get("name");
const summary = document.getElementById("summary");
document.getElementById("name").textContent = name || "IPO details";

function table(title, rows) {
    const section = document.createElement("section");
    section.innerHTML = '<h2></h2><div class="scroll"><table></table></div>';
    section.querySelector("h2").textContent = title;
    rows.forEach(cells => {
        const tr = section.querySelector("table").insertRow();
        cells.forEach(c => tr.insertCell().textContent = c === "" || c == null ? "–" : c);
    });
    document.querySelector("main").append(section);
}

fetch("data/ipos.json", { cache: "no-store" })
    .then(r => r.json())
    .then(data => {
        const ipo = data[name];
        if (!ipo) { summary.textContent = "Not scored yet."; return; }
        const x = ipo.inputs || {};
        summary.innerHTML = dot(ipo);
        summary.append(` Total: ${ipo.total ?? "not scored"}. Red flag: ${ipo.red_flag || "none recorded"}`);
        table("Issue details", [["Opens", x.open], ["Closes", x.close], ["Issue price (₹)", x.price], ["Lot size", x.lot]]);
        table("Subscription (times)", [["Category", "Day 1", "Day 2", "Day 3"],
        ...[["QIB", "q"], ["NII", "n"], ["Retail", "r"], ["Total", "t"]]
            .map(([label, k]) => [label, x[k + 1], x[k + 2], x[k + 3]])]);
        table("Calculations", Object.entries(ipo.calc || {}));
        table("Score by factor", Object.entries(ipo.points || {})
            .map(([k, v]) => [k === "qib" ? "QIB" : k[0].toUpperCase() + k.slice(1), v]));
    })
    .catch(() => summary.textContent = "Could not load the details.");