// Whether everything public in the kit says what it is, for the pages of the site are made of it:
//
//     node release/said.ts        prints what does not, and fails
//
// A function, a kind and each of its names, an option and each of its fields has a line of `///` over it,
// and a function's names all its own parameters in it, in backticks. What every component has is said once,
// in the kit's README: the view, `key`, `name`, the root, the theme, `w` and `h`, `msg`, the options and the
// block after the call. What a method is called on is not said either.

import { readdirSync, readFileSync } from "node:fs"

const EVERY = new Set(["v", "key", "r", "t", "_t", "o", "body", "name", "w", "h", "msg"])
const out: string[] = []

for (const file of readdirSync("kit").filter((f) => f.endsWith(".blood") && !f.endsWith("_tests.blood"))) {
	const lines = readFileSync(`kit/${file}`, "utf8").split("\n")
	/** The words of `///` just over the line `i`. */
	const over = (i: number) => {
		const said: string[] = []
		let k = i - 1
		while (k >= 0 && /^\s*(@|\/\/\/)/.test(lines[k])) {
			if (/^\s*\/\/\//.test(lines[k])) said.unshift(lines[k].trim().slice(3))
			k -= 1
		}
		return said.join("\n")
	}
	const miss = (i: number, what: string) => out.push(`kit/${file}:${i + 1}: ${what}`)
	for (let i = 0; i < lines.length; i++) {
		const l = lines[i]
		const named = l.match(/^pub (fn|enum|struct|const) ([\w.]+)/)
		if (!named) continue
		const [, sort, name] = named
		const doc = over(i)
		// A row of constants under one line of words is said by it.
		if (sort === "const") {
			let k = i
			while (k > 0 && /^pub const/.test(lines[k - 1])) k -= 1
			if (!over(k)) miss(i, `${name} says nothing`)
			continue
		}
		if (!doc) miss(i, `${name} says nothing`)
		if (sort === "fn") {
			let sign = l
			for (let k = i; !/\{\s*(\}|.*)$/.test(lines[k].replace(/\{ *\w* *\}(?=[,)])/g, "")) && k < i + 24; ) sign += ` ${lines[++k]}`
			for (const [n, p] of params(sign).entries()) if (!(n === 0 && name.includes(".")) && !EVERY.has(p) && !new RegExp(`\`${p}(:|\`|\\b)`).test(doc)) miss(i, `${name}: \`${p}\` is not said`)
		} else {
			const one = l.match(/\{(.*)\}\s*$/)
			if (one) {
				for (const p of split(one[1])) {
					const n = p.trim().match(/^\w+/)?.[0]
					if (n) miss(i, `${name}.${n} has no line of its own`)
				}
				continue
			}
			for (let k = i + 1; k < lines.length && !/^\}/.test(lines[k]); k++) {
				const n = lines[k].match(/^    (\w+)( *[:,({]| *$)/)?.[1]
				if (n && !over(k)) miss(k, `${name}.${n} says nothing`)
			}
		}
	}
}

/** `text` cut at the commas that are in no bracket. */
function split(text: string): string[] {
	const parts = [""]
	let deep = 0
	let bars = false
	for (const c of text.replaceAll("->", "  ")) {
		if ("([{<".includes(c)) deep += 1
		if (")]}>".includes(c)) deep -= 1
		if (c === "|") bars = !bars
		if (c === "," && deep === 0 && !bars) parts.push("")
		else parts[parts.length - 1] += c
	}
	return parts
}

/** The names of a signature's parameters. */
function params(sign: string): string[] {
	const text = sign.replaceAll("->", "  ")
	let from = text.indexOf("(")
	const angle = text.indexOf("<")
	if (angle >= 0 && angle < from) {
		let deep = 0
		for (let k = angle; k < text.length; k++) {
			if (text[k] === "<") deep += 1
			if (text[k] === ">" && --deep === 0) { from = text.indexOf("(", k); break }
		}
	}
	let deep = 0
	for (let k = from; k < text.length; k++) {
		if (text[k] === "(") deep += 1
		if (text[k] === ")" && --deep === 0) return split(text.slice(from + 1, k)).map((p) => p.trim().replace(/^(move|mut) /, "").match(/^\w+/)?.[0] ?? "").filter(Boolean)
	}
	return []
}

if (out.length > 0) {
	console.log(out.join("\n"))
	console.log(`${out.length} public things of the kit do not say what they are`)
	process.exit(1)
}
