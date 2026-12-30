# Everything

Every component and every call of Native in one window, each in a section with a number.

```sh
cd examples/everything
blood run
```

Look at the switch of looks at the top: the same components, plain, as a terminal and near macOS. The list at the side shows one section
alone, and its number is how to name it when something is wrong. Nothing touches your Mac before you press its button.

Notifications, links and starting at login need the application: `./marrow build --app`, then `open dist/Everything.app`.
