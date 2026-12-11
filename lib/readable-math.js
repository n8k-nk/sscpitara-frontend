const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", theta: "θ", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", phi: "φ", omega: "ω", Delta: "Δ", perp: "⟂", angle: "∠", triangle: "△" };
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

// Fractions and roots can sit inside each other, so the innermost ones are rewritten until none is left.
function fractionsAndRoots(text) {
  const next = text
    .replace(/\\(?:d|t)?frac\{(\w+)\}\{(\w+)\}/g, "$1/$2")
    .replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  return next === text ? text : fractionsAndRoots(next);
}

// Titles and descriptions are plain text, so common LaTeX becomes readable characters.
export function readableMath(text) {
  const flat = text
    .replace(/\\(?:left|right)\b/g, "")
    .replace(/\\([%&#_])/g, "$1")
    .replace(/\\(?:text|mathrm|mathbf|bar|vec|hat|overline)\{([^{}]*)\}/g, "$1")
    // Powers and subscripts go first, so a root or fraction that contains one has no nested braces left.
    .replace(/\^\s*\{?\\circ\}?/g, "°")
    .replace(/\^\{?(\d)\}?(?!\d)/g, (m, d) => SUP[d])
    .replace(/([_^])\{([^{}]*)\}/g, "$1$2");
  return fractionsAndRoots(flat)
    .replace(/\\(?:d|t)?frac\s*(\w)(\w)/g, "$1/$2")
    .replace(/\\circ/g, "°").replace(/\\cdot/g, "·").replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\pm/g, "±")
    .replace(/\\(?:le|leq)\b/g, "≤").replace(/\\(?:ge|geq)\b/g, "≥").replace(/\\neq?\b/g, "≠")
    .replace(/\\([A-Za-z]+)/g, (m, name) => GREEK[name] ?? name)
    .replace(/[{}]/g, "");
}
