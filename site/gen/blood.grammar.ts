import type { LanguageRegistration } from "shiki"

/** Blood, as far as the inks of gen/draw.ts tell its words apart. */
export default {
  name: "blood",
  scopeName: "source.blood",
  patterns: [{ include: "#all" }],
  repository: {
    // What ${ } holds, with braces of its own.
    braces: { begin: "\\{", end: "\\}", patterns: [{ include: "#braces" }, { include: "#all" }] },
    all: {
      patterns: [
        { name: "comment.line", match: "//.*$" },
        { name: "string.quoted.raw", begin: "\\br(#*)\"", end: "\"\\1" },
        {
          name: "string.quoted.double", begin: "\"", end: "\"",
          patterns: [
            { name: "constant.character.escape", match: "\\\\(u\\{[^}]*\\}|.)|\\$\\$" },
            { name: "meta.interpolation", match: "\\$[A-Za-z_]\\w*" },
            { name: "meta.interpolation", begin: "\\$\\{", end: "\\}", patterns: [{ include: "#braces" }, { include: "#all" }] },
          ],
        },
        { name: "string.quoted.single", match: "'(\\\\(u\\{[^}]*\\}|.)|[^\\\\'])'" },
        { name: "entity.other.attribute-name", match: "@[\\w.]+" },
        { name: "variable.other", match: "\\br#\\w+" },
        // A field may be called what a keyword is.
        { name: "variable.other.property", match: "(?<=[\\w)\\]]\\.)[a-z_]\\w*\\b(?!\\s*(<[^()\\n]*?>)?\\()" },
        { name: "keyword.control", match: "^\\s*(test|bench)(?=\\s+\")" },
        { name: "keyword.control", match: "(?<!\\.)\\b(as|assert|break|catch|const|continue|defer|else|enum|errdefer|extern|fails|fn|for|if|impl|in|is|let|loop|match|move|mut|namespace|needs|priv|provide|pub|return|service|struct|trait|try|type|where|while)\\b(?!\\s*[:(]\\s*[A-Za-z]*\\s*,)" },
        { name: "constant.language", match: "\\b(true|false)\\b" },
        { name: "constant.numeric", match: "\\b\\d\\w*(\\.\\d\\w*)?\\b" },
        { name: "constant.other", match: "(?<![\\w)\\]>])\\.[A-Z]\\w*|\\b[A-Z][A-Z0-9_]+\\b" },
        { name: "support.type", match: "\\b([ui](8|16|32|64|128|size)|f(32|64)|bool|char|str|String|Self)\\b|\\b[A-Z]\\w*" },
        { name: "entity.name.function", match: "\\b[a-z_]\\w*(?=(<[^()\\n]*?>)?\\()" },
      ],
    },
  },
} satisfies LanguageRegistration
