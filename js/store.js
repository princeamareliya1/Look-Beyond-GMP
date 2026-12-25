// Shared data layer: uses Supabase when js/config.js is filled in,
// otherwise falls back seamlessly to local data/ipos.json.

function isSupabaseEnabled() {
    const c = window.SITE_CONFIG || {};
    return Boolean(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
}

function getSupabaseHeaders(token = null) {
    const key = window.SITE_CONFIG.SUPABASE_ANON_KEY;
    const headers = {
        apikey: key,
        "Content-Type": "application/json"
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
}

function rowToIpo(r) {
    const inputs = { ...(r.inputs || {}), open: r.open_date, close: r.close_date };
    return {
        points: r.points || {},
        total: r.total ?? null,
        red_flag: r.red_flag || "",
        inputs,
        calc: r.calc || {},
        updated_at: r.updated_at || null
    };
}

async function loadAllIpos() {
    if (isSupabaseEnabled()) {
        const url = `${window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/ipos?select=*&order=open_date.desc`;
        const res = await fetch(url, {
            headers: getSupabaseHeaders(),
            cache: "no-store"
        });
        if (!res.ok) throw new Error("Failed to load IPOs from Supabase");
        const rows = await res.json();
        const map = {};
        rows.forEach(r => { map[r.name] = rowToIpo(r); });
        return map;
    }

    const res = await fetch("data/ipos.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load data/ipos.json");
    return res.json();
}

async function trackAndFetchTotalVisits() {
    if (!isSupabaseEnabled()) return null;
    const base = window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "");
    const counted = sessionStorage.getItem("lbg_counted");
    const rpc = counted ? "get_total_visits" : "record_visit";
    const res = await fetch(`${base}/rest/v1/rpc/${rpc}`, {
        method: "POST",
        headers: getSupabaseHeaders(),
        body: "{}"
    });
    if (!res.ok) throw new Error("Visitor counter unavailable");
    if (!counted) sessionStorage.setItem("lbg_counted", "1");
    return res.json();
}

async function loadDailyVisits(token) {
    if (!isSupabaseEnabled() || !token) return [];
    const base = window.SITE_CONFIG.SUPABASE_URL.replace(/\/$/, "");
    const res = await fetch(`${base}/rest/v1/daily_visits?select=visit_date,count&order=visit_date.asc`, {
        headers: getSupabaseHeaders(token),
        cache: "no-store"
    });
    if (!res.ok) throw new Error("Failed to load visitor analytics");
    return res.json();
}
