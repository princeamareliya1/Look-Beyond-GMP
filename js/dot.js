function dot(ipo) {
    const [color, text] = !ipo || ipo.total == null ? ["grey", "Not scored"]
        : ipo.red_flag || ipo.total < 70 ? ["red", "Does not meet my criteria"]
        : ["green", "Meets my criteria"];
    return `<span class="dot ${color}" role="img" aria-label="${text}" title="${text}"></span>`;
}