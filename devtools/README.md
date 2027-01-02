# MarrowKit Devtools

What a window shows, read while you work on the app: its elements, what is wrong with them, its shortcuts, and the line of your source each comes from.

```blood
namespace app

fn told<Msg>(scene: ui.Scene<Msg>, sources: devtools.Sources, at: ui.Id) -> str {
    let look = devtools.look(scene, true, { _m => false })
    sources.find(look.chain(at)).0.text()
}
```

The panel that shows it is a file of the kit, and has no part in an app you build for people.

Works in: any Blood app with a window.

[How to use it](https://marrowkit.com/packages/devtools)
