const IGNORED_FLAGS = new Set(["", "none", "n/a", "na", "nil", "-", "–"]);

function hasRedFlag(ipo) {
    const flag = (ipo?.red_flag ?? "").trim();
    return !IGNORED_FLAGS.has(flag.toLowerCase());
}

function dot(ipo) {
    const [color, text] = !ipo || ipo.total == null ? ["grey", "Not scored"]
        : hasRedFlag(ipo) || ipo.total < 70 ? ["red", "Does not meet my criteria"]
        : ["green", "Meets my criteria"];
    return `<span class="dot ${color}" role="img" aria-label="${text}" title="${text}"></span>`;
}

function createDot(ipo) {
    const [color, text] = !ipo || ipo.total == null ? ["grey", "Not scored"]
        : hasRedFlag(ipo) || ipo.total < 70 ? ["red", "Does not meet my criteria"]
        : ["green", "Meets my criteria"];
    const span = document.createElement("span");
    span.className = `dot ${color}`;
    span.setAttribute("role", "img");
    span.setAttribute("aria-label", text);
    span.title = text;
    return span;
}
