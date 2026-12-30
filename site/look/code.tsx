import { useRef, useState } from "react"

/** Code with the file it is from, already coloured as HTML (spans of the classes c, s, n, k, t, f, a). Its lines scroll in their own room. */
export function Code({ code, lang, file }: { code: string; lang: string; file?: string }) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = () => void navigator.clipboard.writeText(pre.current!.textContent!.trimEnd()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })
  return (
    <figure className="code">
      {file && <figcaption>{file}</figcaption>}
      <pre ref={pre} className="scroll" tabIndex={0} aria-label={file ?? "Code"}><code data-lang={lang} dangerouslySetInnerHTML={{ __html: code }} /></pre>
      <button type="button" className="copy" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
    </figure>
  )
}
