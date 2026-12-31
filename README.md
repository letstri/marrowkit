# MarrowKit

Everything around your [Blood](https://github.com/anomalyco/blood) app, from the first line to the first release.

Take one library, or take them all. With Blood and [marrow](https://marrowkit.com/install) installed:

```sh
marrow new notes
cd notes
blood run
./marrow build
```

- **Build.** [Components](kit): unstyled primitives, whose look is yours. [Router](route): screens with addresses, and the way back.
  [Async](async): what an app loads, beside the window. [Data](flow): the small files it keeps.
  [Form](form): each error at the right time.
  [Valid](valid): what is wrong with a value, in words and typed. [Hotkeys](keys): shortcuts, right on every keyboard layout.
- **The system.** [Native](native): menus, notifications, secrets, files.
- **Test.** [Testing](probe): press, type and read a window with none open.
  [Devtools](devtools): what goes on in your window while you work on it.
- **Ship.** [CLI](marrow): starts an app, builds it, signs it. [MarrowKit Release](https://release.marrowkit.com): the same from a page.
- **Keep it up to date.** [Updater](update): an app that updates itself.

For macOS 15 or newer on Apple silicon and for Linux. Windows is early: [what works there](docs/SHIPPING.md#windows).

[Documentation](https://marrowkit.com) · [Every component in one window](examples/everything) · [What is known to be missing](docs/PACKAGES.md#known-limits) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE), with [what it carries of others](THIRD_PARTY_NOTICES.md)
