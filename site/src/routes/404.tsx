import { createFileRoute } from "@tanstack/react-router"
import { Missing } from "../missing"

export const Route = createFileRoute("/404")({ component: Missing, head: () => ({ meta: [{ title: "Not found · MarrowKit" }, { name: "robots", content: "noindex" }] }) })
