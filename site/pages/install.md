---
title: Install
line: From an empty folder to a window, then to an app you can give to people.
section: Start
order: 2
---

You need a Mac with Apple silicon.

## 1. Get Apple's tools

```sh typed=once
xcode-select --install
```

## 2. Get Blood

Blood is the language apps are written in.

```sh typed=once
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
```

It brings the newest Blood; MarrowKit is made with {{figure blood}}. Put the `export` line in `~/.zshrc` too, so that the next terminal finds Blood.

## 3. Get MarrowKit

```sh typed=once
git clone https://github.com/wannabespace/marrowkit.git
cd marrowkit
blood pkg fetch
```

The last line it prints ends with `verified dependencies`.

## 4. Make an app

```sh typed=step
examples/tasks/marrow new ../notes --name Notes --id com.example.notes
cd ../notes
```

The last line it prints says where the app is. In it:

```text typed=tree
main.blood       opens the window
app.blood        what is in it
core.blood       what the app keeps and does
screens.blood    how it is drawn
panels.blood     its sidebar and menus
kit/             the components, yours to change
package.blood    what is fetched
ship.blood       name, icon, identifier
marrow           the builder
```

```blood typed=made fold=package.blood
Package {
    name: "notes"
    version: "0.1.0"
    entry: "notes.main"
    toolchain: "{{figure blood}}"
    deps: [
        Dep { name: "rx", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "rx" } }
        Dep { name: "route", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "route" } }
        Dep { name: "flow", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "flow" }, caps: [.Fs, .Process] }
        Dep { name: "prim", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "prim" } }
        Dep { name: "native", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "native" }, caps: [.Process, .Env] }
        Dep { name: "update", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "update" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "marrow", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "marrow" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
        Dep { name: "motion", source: .Blood }
        Dep { name: "md", source: .Blood }
    ]
    test_deps: [Dep { name: "probe", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "probe" } }]
}
```

`<commit>` is the clone's own. A package your code names has a line here, and `caps` is what the app lets it touch.

## 5. Open its window

```sh typed=step
./marrow dev
```

A task list opens. Cmd+Q ends it.

{{window}}

## 6. Add a component

`kit/` has them all, so adding one is calling it. Add the marked line under the button:

```blood typed=add name=screens.blood add="tooltip("
button(mut v, "go", "", "Add", .Primary, .Default, if m.can_add { .Some(does(Act.Add)) } else { .None }, t)
tooltip(mut v, "Or press Return")
```

Run `./marrow dev` again and rest the pointer on Add: the words appear. A menu or a dialog needs a few lines more, all on its page. [A small program with a menu](/guides/your-components#starting-an-app-on-it).

## 7. Change a component

Edit its file in `kit/`. This makes the blue violet, and the kit's tests check that words on it have enough contrast:

```sh typed=step
sed -i '' 's/0x006eff/0x7a3cff/' kit/theme.blood
blood test
```

It prints `failed=0`.

## 8. Build the application

```sh typed=step
./marrow release
```

```text typed=tree
dist/Notes.app                  the application
dist/Notes-0.1.0-arm64.dmg      a disk image to download
dist/Notes-0.1.0-arm64.zip      what installed copies update from
dist/latest-mac-arm64.json      tells them of it
dist/SHA256SUMS.txt             checksums
```

It opens on your Mac. For other people's it has to be [signed](/guides/release#4-sign-it), which takes an Apple Developer account.

{{cloud}}

## 9. Release it

```sh typed=once
git init -b main
git add -A
git commit -m "Notes"
gh repo create notes --private --source . --push
gh workflow run build.yml
```

The app came with `build.yml`, so GitHub builds the same files. `gh` is [GitHub's command line](https://cli.github.com); `gh auth login` signs it in. [More](/guides/github)

From your own Mac: [Build and release, step by step](/guides/release).

## Start another way

In the clone, for an app you have: the builder and its `ship.blood`, no components.

```sh typed=once
examples/tasks/marrow add ~/code/myapp --id com.example.myapp
```

A new app with none of the components:

```sh typed=step
examples/tasks/marrow new ../plain --bare --name Plain --id com.example.plain
```

The components in an app you have: [copy the kit](/guides/your-components#starting-an-app-on-it).

## Take one package alone

It needs no clone. A new program with `rx` in it:

```sh typed=step
blood new hello
cd hello
blood pkg add https://github.com/wannabespace/marrowkit.git --path=rx --branch=main
```

Put this in `main.blood`:

```blood typed=step name=main.blood
namespace hello

pub fn main() {
    let r = rx.Reactor.new()
    let price = r.signal(300u64)
    let total = r.memo(0u64)
    let _ = price.set(mut r, 450)
    let sum = total.get(mut r) { mut r => price.get(mut r) * 2 }.get(mut r)
    provide { std.sys.Host } { std.sys.Stdio.eprintln("$sum") }
}
```

```sh typed=step
blood run
```

It prints `900`. [What packages are](/packages), and the command for each.

## When a step fails

| It says | Do this |
|---|---|
| `already installed`, for Apple's tools | Go on |
| `blood: command not found`, `not on the PATH` | The `export` line of step 2, in this terminal |
| `missing or invalid package provenance receipt` | `blood pkg fetch` in the clone |
| `pins Blood`, `raise the pin` | Your Blood is another than MarrowKit's: in step 2, end the first line with `sh -s -- --version {{figure blood}}` |
| `is there already` | Another folder name |
| macOS will not open the app on another Mac | It is not signed: step 8 |
