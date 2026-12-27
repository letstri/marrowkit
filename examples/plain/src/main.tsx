import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@ui-sdk/core/layer.css"
import "geist/css/sans.css"
import "../../../web/registry/styles/marrowkit.plain.css"
import "./app.css"
import { App } from "./app"

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>)
