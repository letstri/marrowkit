---
title: Install
line: From an empty folder to a window, then to an app you can give to people.
section: Start
order: 2
---

MarrowKit's repository is private: this works today for GitHub accounts that were given access. You need a Mac with Apple silicon.

## 1. Get Apple's tools and sign in to GitHub

`gh` is [GitHub's command line](https://cli.github.com).

```sh typed=once
xcode-select --install
gh auth login
gh auth setup-git
```

## 2. Get MarrowKit and Blood

```sh typed=once
git clone https://github.com/wannabespace/marrowkit.git
cd marrowkit
sh install.sh --version {{figure blood}}
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
```

`install.sh` brings Blood, the language, at the version MarrowKit needs. The last line ends with `verified dependencies`. Put the `export` line in `~/.zshrc` too.

## 3. Make an app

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
        Dep { name: "marrowkit", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", rev: "<commit>", path: "all" }, caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
        Dep { name: "motion", source: .Blood }
        Dep { name: "html", source: .Blood }
        Dep { name: "md", source: .Blood }
    ]
    grants: [
        Grant { via: ["marrowkit", "flow"], caps: [.Fs, .Process] }
        Grant { via: ["marrowkit", "snap"], caps: [.Fs] }
        Grant { via: ["marrowkit", "marrow"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Grant { via: ["marrowkit", "update"], caps: [.Fs, .Process, .Env, .Clock, .Random, .Stdio] }
        Grant { via: ["marrowkit", "native"], caps: [.Process, .Env] }
    ]
}
```

`<commit>` is the clone's own. A `Grant` lets a package that came with another touch files or start programs.

## 4. Open its window

```sh typed=step
./marrow dev
```

A task list opens. Cmd+Q ends it.

{{window}}

## 5. Add a component

`kit/` has them all, so adding one is calling it. Add the `+` line:

```diff typed=step name=screens.blood
@@ -17,3 +17,4 @@
             }
             button(mut v, "go", "", "Add", .Primary, .Default, if m.can_add { .Some(does(Act.Add)) } else { .None }, t)
+            tooltip(mut v, "Or press Return")
         }
```

Run `./marrow dev` again and rest the pointer on Add: the words appear. A menu or a dialog needs a few lines more, all on its page. [A small program with a menu](/guides/your-components#starting-an-app-on-it).

## 6. Change a component

Edit its file in `kit/`. This makes the blue violet, and the kit's tests check that words on it have enough contrast:

```sh typed=step
sed -i '' 's/0x006eff/0x7a3cff/' kit/theme.blood
blood test
```

It prints `failed=0`.

## 7. Build the application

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

It opens on your Mac. For other people's it has to be signed, which takes an Apple Developer account: `./marrow doctor` says what is missing.

## 8. Release it

{{columns}}
### On GitHub

```sh typed=once
git init -b main
git add -A
git commit -m "Notes"
gh repo create notes --private --source . --push
gh secret set KIT_TOKEN
gh workflow run build.yml
```

The app came with `build.yml`, so GitHub builds the same files. [The token, and signing](/guides/github)

### With MarrowKit Cloud

The same build, started from a page, with a download address. Only logins that were let in can enter. [MarrowKit Cloud](/cloud)
{{end}}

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

Two files in an empty folder:

```blood typed=step name=package.blood
Package {
    name: "hello"
    entry: "hello.main"
    toolchain: "{{figure blood}}"
    deps: [
        Dep { name: "rx", source: .Git { url: "https://github.com/wannabespace/marrowkit.git", branch: "main", path: "rx" } }
    ]
}
```

```blood typed=step name=main.blood
namespace hello

pub fn main() -> u8 {
    let r = rx.Reactor.new()
    let price = r.signal(300u64)
    let total = r.memo(0u64)
    let _ = price.set(mut r, 450)
    let sum = total.get(mut r) { mut r => price.get(mut r) * 2 }.get(mut r)
    provide { std.sys.Host } { std.sys.Stdio.eprintln("$sum") }
    0
}
```

```sh typed=step
blood pkg lock
blood run
```

It prints `900`. Each package's page has its own `Dep` line.

## When a step fails

| It says | Do this |
|---|---|
| `already installed`, for Apple's tools | Go on |
| `Repository not found`, `could not read Username` | Step 1 again, with the account that has access |
| `blood: command not found`, `not on the PATH` | The `export` line of step 2, in this terminal |
| `missing or invalid package provenance receipt` | `blood pkg fetch` in the clone |
| `is there already` | Another folder name |
| macOS will not open the app on another Mac | It is not signed: step 7 |
