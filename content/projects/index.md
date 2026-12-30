+++
title = "Projects"
description = "Side projects by Shengtuo Hu: rllvm and rules_rllvm for whole-program LLVM bitcode, Grammar-Mutator for AFL++, Chromatron Remake, MacRemote, dotptr, dotfiles, my-resume, cairn, HTB notes and pwnable."
template = "projects.html"

# Everything below is rendered by templates/projects.html. Cards appear in
# this order and pack into a three-column grid (`wide` cards take two). A card
# shows its `banner` if it has one, otherwise its `icon`, an SVG in this
# directory that is inlined so its parts can animate, plus an optional
# `mascot` SVG sitting beside it. `tags` drive the filter.
# `url`s starting with "@/" are internal and resolved with get_url.
[extra]
# Share card, from `uv run --with pillow --with fonttools --with brotli --with resvg-py tools/og-card/projects.py`.
card = "card.png"
intro = "Things I build on the side: compiler tooling, fuzzing, agent plugins, a game I loved as a kid, an iPhone slide remote, and notes from breaking things on purpose."
filters = [
  { id = "tools", label = "Tools" },
  { id = "security", label = "Security" },
  { id = "games", label = "Games" },
]
more = { url = "https://github.com/h1994st", title = "More on GitHub", text = "My playground, CTF scripts and older research code" }

[[extra.projects]]
id = "rllvm"
featured = true
name = "rllvm & rules_rllvm"
years = "2022 – now"
brand = "#2a7bff"
tags = ["tools"]
wide = true
banner = "rllvm-banner.png"
banner_fit = "contain"
term = { cmd = "$ rllvm-get-bc ./server", out = "→ server.bc" }
summary = "Extract whole-program LLVM bitcode from any build: compiler wrappers for Make, CMake and Cargo, and Bazel rules that need no wrapper at all."
links = [
  { label = "rllvm", url = "https://shengtuo.me/rllvm/", primary = true },
  { label = "rules_rllvm", url = "https://shengtuo.me/rules_rllvm/", primary = true },
  { label = "Demo", url = "https://youtu.be/sFTaJmZRYGc" },
]
[extra.projects.detail]
kicker = "Rust · Starlark · 2022 – now"
body = "Static analysis wants the whole program as one LLVM module, but a real build spreads it across hundreds of compile commands. These two get it back out without changing how you build."
parts = [
  { name = "rllvm", text = "Compiler wrappers for any build system. On Homebrew and crates.io, with a Claude Code plugin.", links = [
    { label = "Site", url = "https://shengtuo.me/rllvm/" },
    { label = "Demo", url = "https://youtu.be/sFTaJmZRYGc" },
    { label = "Code", url = "https://github.com/h1994st/rllvm" },
  ] },
  { name = "rules_rllvm", text = "Bazel rules: one lazy bitcode action per translation unit, no wrapper.", links = [
    { label = "Site", url = "https://shengtuo.me/rules_rllvm/" },
    { label = "Code", url = "https://github.com/h1994st/rules_rllvm" },
  ] },
]

[[extra.projects]]
id = "grammar-mutator"
featured = true
name = "Grammar-Mutator"
years = "2020 – now"
brand = "#5b45d6"
tags = ["tools", "security"]
icon = "grammar-mutator.svg"
stars = 276
summary = "Grammar-based mutator for AFL++. My Google Summer of Code 2020 project, which I still maintain."
links = [
  { label = "Code", url = "https://github.com/AFLplusplus/Grammar-Mutator" },
]
[extra.projects.detail]
kicker = "C · AFL++ · 2020 – now"
body = "A custom mutator that lets AFL++ fuzz highly structured inputs, like JSON or Ruby, by mutating parse trees instead of bytes."
facts = [
  "Tree-based mutation and trimming, after Nautilus and F1",
  "An ANTLR4 shim that parses test cases at runtime",
  "Started in Google Summer of Code 2020, mentored by Marc Heuse and Andrea Fioraldi",
]

[[extra.projects]]
id = "my-resume"
name = "my-resume"
years = "2026"
brand = "#64748b"
tags = ["tools"]
icon = "my-resume.svg"
mascot = "duna.svg"
summary = "A résumé you can `git diff`, tailored per job with Claude Code."
links = [
  { label = "Site", url = "https://shengtuo.me/my-resume/", primary = true },
  { label = "Code", url = "https://github.com/h1994st/my-resume" },
]
[extra.projects.detail]
kicker = "XeLaTeX · Claude Code · 2026"
image = "my-resume.jpg"
image_alt = "Three sample resume pages from the template"
body = "One canonical LaTeX resume, tailored variants per job, facts defined once so they can't drift, and a template tested like code."

[[extra.projects]]
id = "chromatron"
featured = true
name = "Chromatron Remake"
years = "2026"
brand = "#ff2a55"
tags = ["games"]
wide = true
banner = "@/blog/chromatron-remake/banner.jpg"
sweep = true
summary = "Chromatron 1–4, rebuilt in Rust for Apple Silicon and the browser. The game I played with my dad in 2006."
links = [
  { label = "Play", url = "https://shengtuo.me/chromatron-remake/", primary = true },
  { label = "Code", url = "https://github.com/h1994st/chromatron-remake" },
  { label = "Blog post", url = "@/blog/chromatron-remake/index.md" },
]
[extra.projects.detail]
kicker = "Rust · WebAssembly · Ghidra · 2026"
image = "@/blog/chromatron-remake/chromatron1-modern.jpg"
image_alt = "Chromatron, level 46 solved, in the modern look"
body = "Sean Barrett's laser puzzle games, rebuilt from a decompilation of the PowerPC originals. Four native Mac apps and the browser share one engine."

[[extra.projects]]
id = "macremote"
name = "MacRemote"
years = "2026"
brand = "#2f757c"
tags = ["tools"]
icon = "macremote.svg"
summary = "Your iPhone as a presenter remote for your Mac."
links = [
  { label = "Website", url = "https://macremote.github.io/", primary = true },
  { label = "Code", url = "https://github.com/MacRemote/MacRemote" },
]
[extra.projects.detail]
kicker = "Swift · SwiftUI · Network.framework · 2026"
image = "macremote.jpg"
image_alt = "A drawn iPhone points a red laser at a chart on a drawn Mac, next to the headline Present from your pocket"
body = "An iPhone app and a Mac menu bar app. Change slides with your thumb, point with a laser or a spotlight, or move the real cursor with Air Mouse. It is in development: you build it from source, and it is not on the App Store. The website has a live demo you can play."
facts = [
  "One-thumb gestures with a haptic for each action, so you never look down",
  "Pairs only when you ask, with a 6-digit code that you allow on the Mac",
  "Peer-to-peer Wi-Fi when venue Wi-Fi blocks devices; no account, no cloud",
]

[[extra.projects]]
id = "dotptr"
name = "dotptr"
years = "2026"
brand = "#b0643a"
tags = ["tools"]
icon = "dotptr.svg"
summary = "Dotfiles for the agent era: skills and plugins for Claude Code, Codex and Pi."
links = [
  { label = "Code", url = "https://github.com/h1994st/dotptr" },
]
[extra.projects.detail]
kicker = "Claude Code · Codex · Pi · 2026"
body = "Agents come and go. Workflows stay. dotptr is my collection of agent skills, plugins and configuration. It is a plugin marketplace that Claude Code, Codex and `npx skills` read, and a Pi package for its skills. Each capability has one source of truth and ships through each agent's own distribution, with no custom installer."
facts = [
  "`development`: engineering conventions for commits, branches, PRs, writing, dependencies, formatting and GitHub setup",
  "`rllvm` (from h1994st/rllvm): capture LLVM bitcode and query it through an MCP server",
  "Install in Claude Code: `/plugin marketplace add h1994st/dotptr`",
]

[[extra.projects]]
id = "dotfiles"
name = "dotfiles"
years = "2026"
brand = "#cba6f7"
tags = ["tools"]
icon = "dotfiles.svg"
summary = "My shell, terminal and editor setup for macOS and Linux, linked by one command."
links = [
  { label = "Code", url = "https://github.com/h1994st/dotfiles" },
]
[extra.projects.detail]
kicker = "zsh · tmux · Ghostty · Vim · 2026"
body = "The files in `home/` have the same paths as the files in `$HOME`, and the `dots` command links each one into place. A change to a linked file is a change in the repository. `bootstrap.sh` prepares a new macOS or Linux machine, and you can run it again. Vim uses Catppuccin Mocha to match Ghostty, cmux and tmux."
facts = [
  "`dots update`: pull, link, install plugins and packages, then diagnose the machine",
  "`-n` on each command shows the changes and makes none; `dots link` backs up a file before it replaces it",
  "bats tests run in CI on Linux and macOS",
]

[[extra.projects]]
id = "cairn"
name = "cairn"
years = "2026"
brand = "#a07a55"
tags = ["security"]
icon = "cairn.svg"
summary = "Public CVEs reproduced in Rust, one crate each."
links = [
  { label = "Code", url = "https://github.com/h1994st/cairn" },
]
[extra.projects.detail]
kicker = "Rust · 2026"
body = "A cairn is a stack of stones that marks a route. Each CVE I reproduce is one stone: a self-contained crate with the same layout, notes and verification steps."
facts = [
  "Two reproductions so far, including Copy Fail (CVE-2026-31431)",
  "Public, patched bugs only, credited to the original researchers",
]

[[extra.projects]]
id = "htb"
name = "HTB notes"
years = "2025 – now"
brand = "#6fb300"
tags = ["security"]
icon = "htb.svg"
summary = "Hack The Box machines, written up step by step."
links = [
  { label = "Writeups", url = "@/blog/htb/_index.md", primary = true },
  { label = "Code", url = "https://github.com/h1994st/HTB" },
]
[extra.projects.detail]
kicker = "Writeups · 2025 – now"
body = "Hack The Box machines I've solved, written up step by step on this blog, with the notebooks and scripts on GitHub."

[[extra.projects]]
id = "pwnable"
name = "pwnable"
years = "2021 – now"
brand = "#a34a6b"
tags = ["security"]
icon = "pwnable.svg"
summary = "My exploits for the pwnable.kr and pwnable.tw challenges, in Python."
links = [
  { label = "Writeups", url = "@/blog/pwnable-tw/_index.md", primary = true },
  { label = "Code", url = "https://github.com/h1994st/pwnable" },
]
[extra.projects.detail]
kicker = "Python · pwntools · 2021 – now"
body = "Binary exploitation practice, one script per challenge. It starts with the first buffer overflows on pwnable.kr and goes on to ROP chains and glibc heap attacks on pwnable.tw. Some of the challenges have a writeup on this blog."
facts = [
  "The writeups step through memory: watch each write change the heap, the stack or the GOT",
  "Some challenges are solved more than one way: tcache_tear has four routes to a shell",
]
+++
