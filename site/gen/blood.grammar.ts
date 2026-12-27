import type { LanguageRegistration } from "shiki"

/** Blood, as far as three inks need it. */
export default {
  name: "blood",
  scopeName: "source.blood",
  patterns: [{ include: "#all" }],
  repository: {
    all: {
      patterns: [
        { name: "comment.line", match: "//.*$" },
        { name: "string.quoted.raw", begin: "r(#*)\"", end: "\"\\1" },
        {
          name: "string.quoted.double", begin: "\"", end: "\"",
          patterns: [
            { name: "constant.character.escape", match: "\\\\." },
            { name: "source.blood", begin: "\\$\\{", end: "\\}", patterns: [{ include: "#all" }] },
          ],
        },
        { name: "keyword.other.attribute", match: "@[\\w.]+" },
        { name: "keyword.control", match: "\\b(as|break|catch|const|continue|defer|else|enum|fails|fn|for|if|impl|in|is|let|loop|match|move|mut|namespace|needs|priv|pub|return|struct|test|trait|try|type|where|while)\\b" },
        { name: "constant.language", match: "\\b(true|false)\\b" },
        { name: "constant.numeric", match: "\\b\\d[\\w.]*\\b" },
        { name: "entity.name.function", match: "\\b[a-z_]\\w*(?=(<[^()\\n]*?>)?\\()" },
      ],
    },
  },
} satisfies LanguageRegistration
