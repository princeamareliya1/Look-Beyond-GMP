const MAX = { qib: 30, valuation: 20, financials: 20, anchor: 10, governance: 10, market: 10 };
const LABELS = {
    qib: "QIB subscription",
    valuation: "Valuation vs peers",
    financials: "Financials and cash flow",
    anchor: "Anchor investors",
    governance: "Debt, governance and use of money",
    market: "Market and sector trend"
};
const $ = id => document.getElementById(id);

const input = (id, label, type = "number", extra = 'step="any"') =>
    `<input id="${id}" type="${type}" aria-label="${label}" ${extra}>`;
const field = ([id, label, type, extra]) => `<label>${label}${input(id, label, type, extra)}</label>`;
const rowsOf = list => list.map(r => `<div class="row">${r.map(field).join("")}</div>`).join("");
const section = (heading, body) => `<section><h2>${heading}</h2>${body}</section>`;
const dateAttrs = 'required placeholder="dd/mm/yyyy" pattern="\\d{2}/\\d{2}/\\d{4}"';

const subscription = '<div class="scroll"><table class="sub"><thead><tr><th>Category</th><th>Day 1</th><th>Day 2</th><th>Day 3</th></tr></thead><tbody>' +
    [["QIB", "q"], ["NII", "n"], ["Retail", "r"], ["Total", "t"]].map(([label, k]) =>
        `<tr><td>${label}</td>${[1, 2, 3].map(d => `<td>${input(k + d, `${label}, day ${d}`)}</td>`).join("")}</tr>`
    ).join("") + "</tbody></table></div>";

$("fields").innerHTML =
    section("Issue details", rowsOf([
        [["name", "Company name", "text", 'required list="saved-names" autocomplete="off"']],
        [["open", "Opening date", "text", dateAttrs], ["close", "Closing date", "text", dateAttrs]],
        [["price", "Issue price (₹)"], ["lot", "Lot size (shares)"]]])) +
    '<datalist id="saved-names"></datalist>' +
    section("Subscription (times)", subscription) +
    section("Financials (₹ crore)", rowsOf([
        [["rev0", "Revenue, previous year"], ["rev", "Revenue, latest year"]],
        [["pat0", "Net profit, previous year"], ["pat", "Net profit, latest year"]],
        [["ebitda", "EBITDA"], ["ebit", "EBIT"]],
        [["cfo", "Operating cash flow"], ["debt", "Total debt"]],
        [["eq0", "Equity, previous year"], ["eq", "Equity, latest year"]],
        [["cap", "Capital employed"]]])) +
    section("Valuation", rowsOf([
        [["shares", "Shares after IPO (crore)"], ["eps", "EPS (₹), calculated", "number", 'step="any" readonly']],
        [["pe1", "Peer 1 P/E"], ["pe2", "Peer 2 P/E"]],
        [["pe3", "Peer 3 P/E"], ["peer", "Peer average P/E, calculated", "number", 'step="any" readonly']]])) +
    section("Score Points", rowsOf(
        [["qib", "valuation"], ["financials", "anchor"], ["governance", "market"]].map(pair =>
            pair.map(k => [k, `${LABELS[k]} (0 to ${MAX[k]})`, "number", `min="0" max="${MAX[k]}" step="1"`])))) +
    section("Notes", rowsOf([[["flag", "Red flag", "text", ""], ["listing", "Listing price (₹), after listing"]]]));

const ids = [...$("fields").querySelectorAll("input")].map(i => i.id);
const num = id => $(id).value === "" ? NaN : Number($(id).value);
const fmt = (v, unit = "") => Number.isFinite(v) ? v.toFixed(2) + unit : "–";
const div = (a, b) => b > 0 ? a / b : NaN;
const put = (id, v) => $(id).value = Number.isFinite(v) ? v.toFixed(2) : "";
const toISO = s => s.split("/").reverse().join("-");
const toDMY = s => s ? s.split("-").reverse().join("/") : "";
const validDate = s => {
    const dt = new Date(s);
    return !isNaN(dt) && dt.toISOString().startsWith(s);
};

let rows = [];
let data = {};
let authToken = sessionStorage.getItem("lbg_token") || null;

function calculate() {
    const price = num("price");
    const lot = num("lot");
    const rev0 = num("rev0"), rev = num("rev");
    const pat0 = num("pat0"), pat = num("pat");
    const ebitda = num("ebitda"), ebit = num("ebit");
    const cfo = num("cfo"), debt = num("debt");
    const eq0 = num("eq0"), eq = num("eq"), cap = num("cap");
    const shares = num("shares");
    const listing = num("listing");

    const eps = div(pat, shares);
    const peers = ["pe1", "pe2", "pe3"].map(num).filter(v => v > 0);
    const peer = div(peers.reduce((a, b) => a + b, 0), peers.length);
    const pe = eps > 0 ? price / eps : NaN;

    put("eps", eps);
    put("peer", peer);

    const scoreVals = Object.keys(MAX).map(num);
    const filledScores = scoreVals.filter(Number.isFinite);
    const totalPreview = filledScores.length === Object.keys(MAX).length
        ? `${filledScores.reduce((a, b) => a + b, 0)} / 100`
        : `${filledScores.length} of 6 factors entered`;

    rows = [
        ["Amount for one lot", fmt(price * lot, " ₹")],
        ["Revenue growth", fmt(div(rev - rev0, rev0) * 100, "%")],
        ["Profit growth", fmt(div(pat - pat0, pat0) * 100, "%")],
        ["EBITDA margin", fmt(div(ebitda, rev) * 100, "%")],
        ["Net margin", fmt(div(pat, rev) * 100, "%")],
        ["Cash flow ÷ profit", fmt(div(cfo, pat), " times")],
        ["Debt-to-equity", fmt(div(debt, eq))],
        ["ROE", fmt(div(pat, (eq + eq0) / 2) * 100, "%")],
        ["ROCE", fmt(div(ebit, cap) * 100, "%")],
        ["EPS", fmt(eps, " ₹")],
        ["P/E", fmt(pe, " times")],
        ["Peer average P/E", fmt(peer, " times")],
        ["Discount to peers", fmt(div(peer - pe, peer) * 100, "%")],
        ["Listing gain", fmt(div(listing - price, price) * 100, "%")]
    ];

    const calcBody = $("calc");
    calcBody.textContent = "";
    rows.forEach(([k, v]) => {
        const tr = calcBody.insertRow();
        tr.insertCell().textContent = k;
        tr.insertCell().textContent = v;
    });
    const totalRow = calcBody.insertRow();
    totalRow.className = "total-row";
    totalRow.insertCell().textContent = "Score total";
    totalRow.insertCell().textContent = totalPreview;

    const warnings = [];
    [["QIB", "q"], ["NII", "n"], ["Retail", "r"], ["Total", "t"]].forEach(([label, k]) => {
        const d1 = num(k + 1), d2 = num(k + 2), d3 = num(k + 3);
        if ((Number.isFinite(d1) && Number.isFinite(d2) && d2 < d1) ||
            (Number.isFinite(d2) && Number.isFinite(d3) && d3 < d2)) {
            warnings.push(`${label} subscription drops between days — check for a typo.`);
        }
    });
    const warnEl = $("sub-warn");
    if (warnEl) {
        warnEl.hidden = warnings.length === 0;
        warnEl.textContent = warnings.join(" ");
    }
}

function updateSavedNames() {
    const dl = $("saved-names");
    dl.textContent = "";
    Object.keys(data).forEach(n => {
        const opt = document.createElement("option");
        opt.value = n;
        dl.append(opt);
    });
    updateDeleteVisibility();
}

function updateDeleteVisibility() {
    const name = $("name").value.trim();
    const canEdit = !isSupabaseEnabled() || Boolean(authToken);
    $("delete-btn").hidden = !(name && data[name] && canEdit);
}

function downloadJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ipos.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function syncAuthUI() {
    if (!isSupabaseEnabled()) {
        $("auth-box").hidden = true;
        $("admin-header").hidden = false;
        $("admin-panel").hidden = false;
        $("admin-footer").hidden = false;
        $("logout-btn").hidden = true;
        $("save").textContent = "Save and download ipos.json";
        return;
    }
    const signedIn = Boolean(authToken);
    $("auth-box").hidden = signedIn;
    $("admin-header").hidden = !signedIn;
    $("admin-panel").hidden = !signedIn;
    $("admin-footer").hidden = !signedIn;
    $("logout-btn").hidden = !signedIn;
    $("save").textContent = "Save to live site";
    $("save").disabled = !signedIn;
    if (!signedIn) $("auth-status").textContent = "";
    updateDeleteVisibility();
}

async function refreshData() {
    syncAuthUI();
    data = await loadAllIpos();
    updateSavedNames();
    if (!isSupabaseEnabled()) {
        $("save").disabled = false;
        $("msg").textContent = "Local mode (data/ipos.json). Type a saved name to edit or delete it.";
    } else {
        $("msg").textContent = "Signed in. Changes save directly to your live site.";
        if (authToken) refreshVisitors();
    }
    syncAuthUI();
}

// ---------- Visitor Analytics (Admin Only) ----------
let dailyVisits = [];

function getIstTodayParts() {
    const iso = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const [y, m, d] = iso.split("-").map(Number);
    return { iso, y, m, d, utc: new Date(Date.UTC(y, m - 1, d)) };
}

function addDaysUTC(dt, days) {
    const copy = new Date(dt.getTime());
    copy.setUTCDate(copy.getUTCDate() + days);
    return copy;
}

function toIsoUTC(dt) {
    return dt.toISOString().slice(0, 10);
}

function shortDateUTC(dt) {
    return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

function renderVisitors() {
    const tbody = $("visitor-rows");
    const msg = $("visitor-msg");
    const totalEl = $("admin-total-visitors");
    if (!tbody) return;

    const visitMap = new Map(dailyVisits.map(r => [r.visit_date, Number(r.count) || 0]));
    const totalAll = dailyVisits.reduce((s, r) => s + (Number(r.count) || 0), 0);
    totalEl.textContent = isSupabaseEnabled() ? totalAll.toLocaleString("en-IN") : "–";

    tbody.textContent = "";
    if (!isSupabaseEnabled()) {
        msg.textContent = "Connect Supabase to view live visitor analytics.";
        return;
    }

    const range = $("visitor-range").value;
    const { y, m, utc: todayUtc } = getIstTodayParts();
    const dow = todayUtc.getUTCDay(); // 0 = Sunday
    const thisSunday = addDaysUTC(todayUtc, -dow);
    const items = [];

    if (range === "days") {
        // Sunday -> Today
        for (let i = 0; i <= dow; i++) {
            const d = addDaysUTC(thisSunday, i);
            const iso = toIsoUTC(d);
            const dayName = d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
            items.push([`${dayName}, ${shortDateUTC(d)}`, visitMap.get(iso) || 0]);
        }
        msg.textContent = `Current week: ${shortDateUTC(thisSunday)} to ${shortDateUTC(todayUtc)} (IST).`;
    } else if (range === "weeks") {
        // 4 full weeks before this Sunday (oldest to newest)
        for (let w = 4; w >= 1; w--) {
            const start = addDaysUTC(thisSunday, -w * 7);
            const end = addDaysUTC(start, 6);
            let sum = 0;
            for (let i = 0; i < 7; i++) {
                sum += visitMap.get(toIsoUTC(addDaysUTC(start, i))) || 0;
            }
            items.push([`${shortDateUTC(start)} – ${shortDateUTC(end)}`, sum]);
        }
        msg.textContent = "Last 4 completed weeks before this Sunday.";
    } else if (range === "months") {
        // January to previous month of this year
        if (m === 1) {
            msg.textContent = `No completed previous months in ${y} yet.`;
        } else {
            for (let mo = 1; mo < m; mo++) {
                const prefix = `${y}-${String(mo).padStart(2, "0")}-`;
                let sum = 0;
                dailyVisits.forEach(r => {
                    if (r.visit_date.startsWith(prefix)) sum += Number(r.count) || 0;
                });
                const label = new Date(Date.UTC(y, mo - 1, 1))
                    .toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
                items.push([label, sum]);
            }
            msg.textContent = `Completed months of ${y} (January to previous month).`;
        }
    }

    if (!items.length) {
        const tr = tbody.insertRow();
        const td = tr.insertCell();
        td.colSpan = 3;
        td.className = "note";
        td.textContent = "No data for this period yet.";
        return;
    }

    const max = Math.max(1, ...items.map(([, c]) => c));
    items.forEach(([label, count]) => {
        const tr = tbody.insertRow();
        tr.insertCell().textContent = label;
        const cCell = tr.insertCell();
        cCell.className = "num";
        cCell.textContent = count.toLocaleString("en-IN");
        const barCell = tr.insertCell();
        const track = document.createElement("div");
        track.className = "vbar-track";
        const fill = document.createElement("div");
        fill.className = "vbar-fill";
        fill.style.width = `${Math.round((count / max) * 100)}%`;
        track.append(fill);
        barCell.append(track);
    });
}

async function refreshVisitors() {
    if (!isSupabaseEnabled() || !authToken) return;
    try {
        dailyVisits = await loadDailyVisits(authToken);
        renderVisitors();
    } catch {
        $("visitor-msg").textContent = "Run supabase/visitors.sql in Supabase SQL Editor to enable visitor analytics.";
    }
}

$("visitor-range")?.addEventListener("change", renderVisitors);

$("login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("auth-email").value.trim();
    const password = $("auth-pass").value;
    if (!email || !password) { $("auth-status").textContent = "Enter email and password."; return; }
    $("login-btn").disabled = true;
    $("auth-status").textContent = "Signing in…";
    try {
        const url = `${window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "")}/auth/v1/token?grant_type=password`;
        const res = await fetch(url, {
            method: "POST",
            headers: {
                apikey: window.SITE_CONFIG.SUPABASE_ANON_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });
        const body = await res.json();
        if (!res.ok || !body.access_token) throw new Error(body.error_description || body.msg || "Login failed");
        authToken = body.access_token;
        sessionStorage.setItem("lbg_token", authToken);
        $("auth-pass").value = "";
        syncAuthUI();
        $("msg").textContent = "Signed in. Changes save directly to your live site.";
        refreshVisitors();
    } catch (err) {
        $("auth-status").textContent = err.message;
    } finally {
        $("login-btn").disabled = false;
    }
});

$("logout-btn").addEventListener("click", () => {
    authToken = null;
    dailyVisits = [];
    sessionStorage.removeItem("lbg_token");
    syncAuthUI();
    $("msg").textContent = "Signed out.";
});

$("form").addEventListener("input", () => {
    calculate();
    updateDeleteVisibility();
});

$("name").addEventListener("change", () => {
    const old = data[$("name").value.trim()];
    updateDeleteVisibility();
    if (!old || !confirm("Load saved details? Unsaved entries will be replaced.")) return;
    ids.filter(id => id !== "name").forEach(id => $(id).value = old.inputs?.[id] ?? old.points?.[id] ?? "");
    ["open", "close"].forEach(id => $(id).value = toDMY($(id).value));
    if (!$("flag").value) $("flag").value = old.red_flag ?? "";
    calculate();
});

$("delete-btn").addEventListener("click", async () => {
    const name = $("name").value.trim();
    if (!name || !data[name]) return;
    if (!confirm(`Delete "${name}" permanently?`)) return;

    if (isSupabaseEnabled()) {
        try {
            const url = `${window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/ipos?name=eq.${encodeURIComponent(name)}`;
            const res = await fetch(url, {
                method: "DELETE",
                headers: getSupabaseHeaders(authToken)
            });
            if (!res.ok) throw new Error("Delete failed (check your login session).");
            delete data[name];
            updateSavedNames();
            $("form").reset();
            calculate();
            $("msg").textContent = `Deleted "${name}" from live site.`;
        } catch (err) {
            $("msg").textContent = err.message;
        }
        return;
    }

    delete data[name];
    updateSavedNames();
    $("form").reset();
    calculate();
    downloadJson();
    $("msg").textContent = `Deleted "${name}". Move downloaded ipos.json into data/ to replace the old file.`;
});

$("form").addEventListener("submit", async e => {
    e.preventDefault();
    calculate();
    const name = $("name").value.trim();
    const o = toISO($("open").value), c = toISO($("close").value);
    if (!validDate(o) || !validDate(c) || c < o) {
        alert("Check the opening and closing dates (dd/mm/yyyy, closing date cannot be before opening date).");
        return;
    }

    const inputs = Object.fromEntries(ids.filter(id => id !== "name").map(id => [id, $(id).value]));
    inputs.open = o;
    inputs.close = c;

    const filledCount = Object.keys(MAX).filter(k => inputs[k] !== "").length;
    if (filledCount > 0 && filledCount < Object.keys(MAX).length) {
        if (!confirm(`Only ${filledCount} of 6 score factors are filled. Save this IPO as "Not scored"?`)) return;
    }

    const scored = filledCount === Object.keys(MAX).length;
    const points = scored ? Object.fromEntries(Object.keys(MAX).map(k => [k, Number(inputs[k])])) : {};
    const total = scored ? Object.values(points).reduce((a, b) => a + b, 0) : null;
    const record = { points, total, red_flag: inputs.flag.trim(), inputs, calc: Object.fromEntries(rows) };

    if (isSupabaseEnabled()) {
        try {
            const url = `${window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/ipos`;
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    ...getSupabaseHeaders(authToken),
                    Prefer: "resolution=merge-duplicates"
                },
                body: JSON.stringify({
                    name,
                    open_date: o,
                    close_date: c,
                    points,
                    total,
                    red_flag: record.red_flag,
                    inputs,
                    calc: record.calc,
                    updated_at: new Date().toISOString()
                })
            });
            if (!res.ok) throw new Error("Save failed (check your login session).");
            data[name] = record;
            updateSavedNames();
            $("msg").textContent = `Saved "${name}" directly to live site.`;
        } catch (err) {
            $("msg").textContent = err.message;
        }
        return;
    }

    data[name] = record;
    updateSavedNames();
    downloadJson();
    $("msg").textContent = "Downloaded. Move it into the data folder and replace the old file.";
});

refreshData().catch(() => {
    $("msg").textContent = "Could not load IPO data. Use the local server.";
});
calculate();
