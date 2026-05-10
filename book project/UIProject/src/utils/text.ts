const decodeHtmlEntities = (value: string) => {
  if (typeof document === "undefined") {
    return value;
  }

  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
};

const stripApiHtmlTags = (value: string) =>
  value.replace(
    /<\/?(?:p|strong|b|span|div|br|em|i|u|font|sub|sup|table|tbody|thead|tr|td|th|ul|ol|li|section|article|blockquote|h[1-6])\b[^>]*>/gi,
    " ",
  );

const escapeHtmlText = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export const decodeApiHtml = (value: string) =>
  decodeHtmlEntities(value).replace(/\u00a0/g, " ").trim();

export const normalizeApiText = (value: string) => {
  const withoutTags = stripApiHtmlTags(value);
  const decoded = decodeApiHtml(withoutTags);
  return decoded.replace(/\s+/g, " ").trim();
};

export const normalizeApiMathText = (value: string) => {
  const withoutTags = stripApiHtmlTags(value);
  const decoded = decodeApiHtml(withoutTags);
  const normalizedEscapes = decoded
    .replace(/\\\$/g, "$")
    .replace(/\$([^$]+)\${2,}/g, (_match, math: string) => `$${math}$`);

  const commonTexCommands = [
    "Rightarrow",
    "rightarrow",
    "leftarrow",
    "underbrace",
    "overbrace",
    "subseteq",
    "supseteq",
    "left",
    "right",
    "sqrt",
    "frac",
    "tfrac",
    "dfrac",
    "pi",
    "sin",
    "cos",
    "tan",
    "cot",
    "log",
    "ln",
    "lim",
    "to",
    "infty",
    "times",
    "cdot",
    "mu",
    "leq",
    "geq",
    "neq",
    "bigcup",
    "bigcap",
    "not",
    "begin",
    "end",
  ];

  const addMissingBackslash = (input: string) => {
    const commandPattern = new RegExp(
      `(^|[^\\\\A-Za-z])(${commonTexCommands.join("|")})(?=\\s|\\{|\\}|\\(|\\)|\\[|\\]|\\$|[+\\-*/,.;:^_=]|$)`,
      "g",
    );
    return input.replace(commandPattern, "$1\\\\$2");
  };

  const normalizeUnsupportedTexBlocks = (input: string) => {
    const cleanupLimitTarget = (target: string) =>
      target
        .replace(/\\\\/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const toStandardLimit = (_match: string, target: string) =>
      `\\lim_{${cleanupLimitTarget(target)}}`;

    return input
      .replace(
        /\\begin\{matrix\}\s*\\begin\{align\}\s*&\s*\\lim[\s\\]*&\s*([\s\S]*?)\s*\\\\\s*\\end\{align\}\s*\\end\{matrix\}/g,
        toStandardLimit,
      )
      .replace(
        /\\begin\{align\}\s*&\s*\\lim[\s\\]*&\s*([\s\S]*?)\s*\\\\\s*\\end\{align\}/g,
        toStandardLimit,
      )
      .replace(
        /\\begin\{matrix\}\s*(\\lim_\{[^}]+\})\s*\\end\{matrix\}/g,
        "$1",
      )
      .replace(
        /\\begin\{matrix\}\s*([\s\S]*?)\s*\\end\{matrix\}/g,
        (_match, content: string) => content.trim(),
      );
  };

  const wrapMathChunksOutsideExistingDelimiters = (input: string) => {
    // Keep already-delimited math intact: $...$, \(...\), \[...\]
    const safeSegments = input.split(/(\$[^$]*\$|\\\([^]*?\\\)|\\\[[^]*?\\\])/g);

    return safeSegments
      .map((segment) => {
        if (
          /^\$[^$]*\$$/.test(segment) ||
          /^\\\([^]*\\\)$/.test(segment) ||
          /^\\\[[^]*\\\]$/.test(segment)
        ) {
          return segment;
        }

        return segment.replace(/[^\u0600-\u06FF]+/g, (chunk) => {
          const trimmed = chunk.trim();
          if (!trimmed) {
            return chunk;
          }

          const hasTexCommand = /\\[A-Za-z]+/.test(trimmed);
          const hasMathSymbols = /[\^_{}=+\-*/]/.test(trimmed);
          const hasScientificNotation = /(?:\d+\s*[x×*]\s*10)/i.test(trimmed);

          if (!hasTexCommand && !hasMathSymbols && !hasScientificNotation) {
            return chunk;
          }

          return ` $${trimmed}$ `;
        });
      })
      .join("");
  };

  const normalizedTex = normalizeUnsupportedTexBlocks(
    addMissingBackslash(normalizedEscapes),
  );
  const normalizedMath = wrapMathChunksOutsideExistingDelimiters(
    normalizedTex,
  );

  const normalizedOutput = normalizeUnsupportedTexBlocks(
    addMissingBackslash(normalizedMath),
  )
    .replace(/\\\\([a-zA-Z])/g, "\\$1")
    .replace(/\\-/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  return escapeHtmlText(normalizedOutput);
};
