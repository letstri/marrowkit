---
title: Test it
line: At the end one command uses the app as a person would and says whether it still works.
section: Build
order: 8
step: yes
---

You can come back to this page later. Nothing after it depends on it.

## Add the package

`probe` finds a control by its name, presses it and types, with no window on the screen. `--test` keeps it out of the app itself.

```sh typed=step
blood pkg add https://github.com/wannabespace/marrowkit.git --path=probe --branch=main --test
```

## Write a test

```blood file=examples/path/7-tests/app_tests.blood region="a note is added by typing and Enter"
```

The test draws the app as `run` holds it, and `page_of` opens it with the notes a test needs:

```blood file=examples/path/7-tests/app_tests.blood line="impl ui.App<Msg> for Hosted" to="}"
```

```blood file=examples/path/7-tests/app_tests.blood line="priv fn page_of" until='test "a note is added'
```

Deleting is worth a test, since it cannot be undone:

```blood file=examples/path/7-tests/app_tests.blood region="a note is deleted only after the question"
```

What has no screen is tested as any Blood code is:

```blood file=examples/path/7-tests/app_tests.blood region="the notes' file is read back as it was written, and another text is not taken for one"
```

## Run them

{{files 7-tests}}

```sh typed=step
blood test
```

The last line it prints ends with `failed=0`. A test cannot tell you how the app looks: for that, open it.
