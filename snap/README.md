# snap

Draws a window's frame to a file: one frame of a Blood `ui` view as static HTML, for a kit's
documentation, for a gallery of its states, and for a test to read. The same draw function that draws
your window draws the file, so a picture in a document cannot differ from the app.

```blood
@derive(Eq, Show, Copy)
priv enum Site { Home, Docs }

impl route.Route for Site {
    fn path(r: Site) -> str {
        match r {
            .Home => "/",
            .Docs => "/docs",
        }
    }

    fn parse(at: route.Location) -> Option<Site> {
        let segs = at.segments()
        if segs.is_empty() { return .Some(.Home) }
        if segs.len() == 1 && segs[0] == "docs" { return .Some(.Docs) }
        .None
    }
}

@derive(Copy, Eq) priv enum Never { Nothing }

priv fn draw(at: Site, mut v: ui.View<Never>) {
    let page = v.style(ui.Style { bg: .Some(ui.Color.srgb(250u8, 250u8, 250u8, 1.0)), pad: ui.Insets.all(24.0) })
    let ink = v.style(ui.Style { color: .Some(ui.Color.srgb(20u8, 20u8, 20u8, 1.0)) })
    v.col("page", ui.Box { h: .Fill, gap: 12.0, style: page }) { mut v =>
        v.text("title", if at == Site.Home { "Welcome" } else { "Docs" }, ink)
    }
}

priv fn render(at: Site) -> html.Html {
    let scene = still(at, 800.0, 600.0, mono_text(), draw)
    page(scene, Options { title: if at == Site.Home { "Welcome" } else { "Docs" }, theme: ui.tokens.Theme.Light, font: MONO, crop: true })
}

test "the README's site" {
    provide { std.sys.MemFs } {
        let files = site([Site.Home, Site.Docs], "dist", render)?
        assert files == ["dist/index.html", "dist/docs/index.html"]
        let docs = std.sys.Fs.read_text("dist/docs/index.html")?
        assert docs.contains("<title>Docs</title>") && docs.contains(">Docs</div>") && docs.contains("color-scheme:light")
        assert audit(still(Site.Home, 800.0, 600.0, mono_text(), draw), Options {}).is_empty()
    }
}
```

**What it is not.** A frame is a picture with real text. It holds no events and no script, and nothing on it
presses. `snap.fragment` is a piece to put into a document, `snap.page` a document of its own, and
`snap.site` a folder of them, one for each address of the app.

## What it gives

- `still(state, w, h, text, draw)`: a headless scene with `draw` run to a settled frame.
- `page(scene, options)`: a whole document. `fragment(scene, options)`: a piece for a page
  of your own. `page_pair(dark, light, options)`: both themes, the reader's system picking.
- `site(routes, dir, render)`: a file a route, `<dir>/<path>/index.html`. Every address is
  checked first; none can name a file outside `dir` (`file_of`), and a route that cannot be
  placed fails the site before anything is written: a malformed address, the file of another
  route (names that differ only in case are one, as on a Mac's disk), or a symbolic link among
  the folders on its way. `dir` itself may be a link.
- `audit(scene, options)`: what the page cannot show as the window does, a line a kind.
  Empty means nothing it knows of is missing. Assert it in a test.

## What is drawn

Boxes with their fills, radii, borders, shadows and gradients; text, escaped, in its size,
weight, ink and place; lines, curves, arcs, dashes and triangles as inline SVG; clips; opacity;
scale; overlays over everything else, in the order the GPU paints.

## Limits

| What | Then |
|---|---|
| Text is set by the browser's own font | for an exact fit step with `snap.mono_text()` and set `font: snap.MONO` |
| See-through inks are computed for one paper | give `Options.paper`; leave it out with `page_pair` |
| Icons and images are not in a frame | give `Options.icons` and `Options.images`, or an empty labelled place is left |
| Only what the viewport shows is written | step the scene as tall as its content, or taller with `crop: true` |
| Glass, vibrancy, glow, shaded triangles, rotation, faded edges, part of an image | flat, sharp, upright, whole or missing; `audit` names each |
| Squircle corners, letter spacing, equal-width digits, `group_opacity`, motion | round, left out, part by part, one frame; **`audit` does not name these** |
| The page is a picture | it has text and labelled images, no headings, buttons or landmarks |
| File names | two spellings of one letter are not seen as one name, nor are Windows' rules. Old pages are not removed |

No browser is in the tests: how close a shadow or a line of text comes is for your eye. `page.blood` reads what `ui` does not promise (the
frame it laid out and its GPU buffers), so an upgrade of Blood can break that file.

## Safety

Everything your view drew is escaped. `Options` that land in CSS or SVG (a font list, an
icon's path) are checked against a whitelist and dropped when they are anything else; an image
address must pass `html.is_safe_url` (relative, `http`, `https`; never `javascript:` or
`data:`), and one on another host is loaded from there by whoever opens the page. The page holds
no script. Tests give hostile text to every one of these and read the page back tag by tag ("no
word of a view leaves its element or its attribute", "no option leaves its element, its
attribute or its rule").
