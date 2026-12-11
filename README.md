<div align="center">

<img src="examples/banner.svg" alt="codling: a pixel fish that lives in your GitHub profile and eats your commits" width="100%">

<br>

[![Stars](https://img.shields.io/github/stars/BryanB-Dev/codling?style=for-the-badge&logo=github&color=ffd23f&labelColor=0b2944)](https://github.com/BryanB-Dev/codling/stargazers)
[![Tests](https://img.shields.io/github/actions/workflow/status/BryanB-Dev/codling/test.yml?style=for-the-badge&label=tests&labelColor=0b2944)](https://github.com/BryanB-Dev/codling/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-3fb950?style=for-the-badge&labelColor=0b2944)](LICENSE)

### Your profile has stats, streaks and trophies.<br>Now it can have a **pet**.

**You commit → it eats.** **You stop → it gets hungry.** **14 days → 💀**

[**🥚 Adopt yours in 2 minutes**](#-adopt-one-in-2-minutes) · [**🧱 The wall of codlings**](https://bryanb-dev.github.io/codling/) · [**✨ Show off yours**](https://github.com/BryanB-Dev/codling/issues/new?template=show-off.yml)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/adult-dark.svg">
  <img alt="An adult codling swimming in its tank, with its fullness and growth" src="examples/adult.svg">
</picture>

</div>

## 🐣 It grows with you

Every contribution is a food pellet: commits, pull requests, issues and reviews.

<p align="center"><img src="examples/lifecycle.svg" alt="Egg on day 1, fry at 3 contributions, juvenile at 60, adult at 300" width="100%"></p>

## 🎨 It takes after you

Its colour comes from the language you use the most. Team TypeScript blue or team Rust orange?

<p align="center"><img src="examples/species.svg" alt="Codlings coloured after twelve programming languages" width="100%"></p>

## 🧬 Every codling is unique

When it hatches, your codling rolls its own DNA: a **pattern** (plain, striped, spotted, shaded or two-tone), **fins** (classic, forked, spiky or round), **eyes** (classic, sparkly or sleepy) and a **mouth** (classic, smile or pout). That's 180 looks, times your language colour. It keeps them for life, and its card shows what it got.

<p align="center"><img src="examples/dna.svg" alt="Twelve codlings, each with its own pattern, fins, eyes and mouth, including an albino and a rainbow one" width="100%"></p>

## 💀 It can die (sorry)

Stop coding and it gets hungry. After **14 days** without a single contribution, it floats belly-up. A few days later, it gets a gravestone on your profile for everyone to see.

| Hungry | Belly-up | RIP |
|:-:|:-:|:-:|
| <img src="examples/hungry.svg" width="320" alt="A hungry codling dreaming of food"> | <img src="examples/dead.svg" width="320" alt="A codling floating belly-up"> | <img src="examples/grave.svg" width="320" alt="A gravestone in the tank"> |

Contribute again and **a new egg is laid**. Your codling keeps count of the generations, so everyone knows how many came before. 🪦

## ✨ Some are rare

| Rarity | Odds | Looks |
|---|---|---|
| ✦ **Shiny** | 1 in 64 | Golden, with sparkles |
| ✦ **Albino** | 1 in 256 | White, with red eyes |
| ✦ **Rainbow** | 1 in 512 | Every colour at once |

You can't choose, and you can't reroll: it's decided when the egg is laid. If you get one, [show it off](https://github.com/BryanB-Dev/codling/issues/new?template=show-off.yml).

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/shiny-dark.svg">
  <img alt="A golden shiny codling with sparkles" src="examples/shiny.svg">
</picture>
</p>

## 🎄 It dresses up for the seasons

The tank follows the calendar: snow in winter, petals in spring, sunbeams in summer, falling leaves in autumn. On holidays, your codling dresses up.

| Winter | Spring | Summer |
|:-:|:-:|:-:|
| <img src="examples/season-winter.svg" width="320" alt="Snow falling in the tank"> | <img src="examples/season-spring.svg" width="320" alt="Pink petals and flowers"> | <img src="examples/season-summer.svg" width="320" alt="Sunbeams, a shell and a starfish"> |
| **Autumn** | **Christmas** | **New Year** |
| <img src="examples/season-autumn.svg" width="320" alt="Autumn leaves falling"> | <img src="examples/season-christmas.svg" width="320" alt="A Santa hat, fairy lights and a tree"> | <img src="examples/season-newyear.svg" width="320" alt="A party hat and fireworks"> |

- 🎅 **Christmas** (December 1 to 26): Santa hat, blinking fairy lights and a little tree.
- 🎆 **New Year** (December 31 to January 2): party hat and fireworks.
- 🎂 **Birthdays**: a party hat and a cake every 100 days, and on each anniversary of the egg.

Down under? Set `hemisphere: south` and your summer will be in December.

## 🪦 It remembers

Every codling that died stays in a little memorial under the tank, with its name, generation and how long it lived.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/memorial-dark.svg">
  <img alt="A codling of the 4th generation, with three gravestones below its tank" src="examples/memorial.svg">
</picture>
</p>

## 🥚 Adopt one in 2 minutes

**1.** In your profile repository (the special one named like your username), create `.github/workflows/codling.yml`:

```yaml
name: codling

on:
  schedule:
    - cron: "23 */6 * * *" # every 6 hours
  workflow_dispatch:

permissions:
  contents: write

jobs:
  feed:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: BryanB-Dev/codling@v1
```

**2.** Run it once from the **Actions** tab (**codling** → **Run workflow**). Your egg is laid in a `codling/` folder.

**3.** Add it to your profile `README.md`:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="codling/codling-dark.svg">
  <img alt="My codling" src="codling/codling.svg">
</picture>
```

Done. Now keep it alive. 🐟

## 🧱 The wall of codlings

Every codling whose owner signed up swims on **[the wall](https://bryanb-dev.github.io/codling/)**. Sort them by size, age or generations, and find the rare ones.

Want yours there? [**Add my codling to the wall**](https://github.com/BryanB-Dev/codling/issues/new?template=wall.yml). The wall refreshes every 6 hours.

## ⚙️ Options

| Input | Default | What it does |
|---|---|---|
| `name` | a random one | Your codling's name, 12 characters at most |
| `starve_days` | `14` | Days without food before it dies, from 3 to 365 |
| `color` | your top language | Body colour, as a hex code like `#ff6b6b` |
| `seasons` | `true` | Seasonal decorations, holidays and birthdays. `false` for a plain tank |
| `hemisphere` | `north` | `south` flips the seasons |
| `github_user` | repository owner | Whose contributions feed the codling |
| `path` | `codling` | Folder for the SVGs and `state.json` |
| `commit` | `true` | Commit and push the updated tank |
| `github_token` | `github.token` | Token used to read your contributions |

```yaml
      - uses: BryanB-Dev/codling@v1
        with:
          name: Glouglou
          starve_days: 30   # a more forgiving fish
          color: "#ff6b6b"
          hemisphere: south # summer at Christmas
```

## ❓ FAQ

<details>
<summary><b>I'm going on holiday. Will it die?</b></summary>

If you don't contribute for 14 days, yes. Set `starve_days: 30` (or more) before you leave. It's a fish, not a cat. Or don't, and let your profile tell the story.
</details>

<details>
<summary><b>Can't the action's own commits feed it?</b></summary>

No. Its commits are made by `github-actions[bot]`, which doesn't count on your contribution graph. No cheating.
</details>

<details>
<summary><b>Do private contributions count?</b></summary>

Yes, if *Private contributions* is turned on in your GitHub profile settings. Only the daily counts are read, never your code.
</details>

<details>
<summary><b>Is my data sent anywhere?</b></summary>

No. There's no server. The action runs in your own repository, reads your contribution calendar from GitHub and writes two SVGs. That's all.
</details>

<details>
<summary><b>What if the action doesn't run for a few days?</b></summary>

Nothing is lost. The codling's whole life is replayed from your contribution history, starting on the day the first egg was laid (saved in `codling/state.json`). A missed run changes nothing.
</details>

<details>
<summary><b>How do names work?</b></summary>

Every codling gets a random name when it hatches. Give yours a real one with the `name` input: it goes to the codling alive today, and the ones in the memorial keep theirs. Use the same name again after a death and you start a dynasty: *Glouglou II*, *Glouglou III*…
</details>

<details>
<summary><b>Can people cheat to get a shiny?</b></summary>

On their own profile, anyone can draw whatever they like. It's their README. On [the wall](https://bryanb-dev.github.io/codling/), no: the wall never trusts `state.json`. It replays every codling from its owner's public contribution calendar, pins the egg date the first time it sees it (only if it matches the first run of the codling action, so you can't pick a lucky date), and marks a codling **✎ edited** when its `state.json` was changed by hand.
</details>

<details>
<summary><b>Can I bring a dead one back?</b></summary>

No, it's gone. But your next contribution lays a new egg, and the generation counter goes up.
</details>

## 🗺️ Coming next

- [ ] More species and rare variants
- [ ] Night-owl mood if you commit at 3 a.m.
- [ ] Hats and decorations you unlock with milestones
- [x] A wall of everyone's codlings

Got an idea? [Open one here](https://github.com/BryanB-Dev/codling/issues/new?template=idea.yml). Pixel artists are very welcome.

## 🛠️ Run it locally

```bash
npm test
npm run preview   # renders every stage and mood into examples/
```

<div align="center">

<br>

**If your codling made you smile, a ⭐ keeps the tank clean.**

[MIT](LICENSE) · made with 🐟 by [@BryanB-Dev](https://github.com/BryanB-Dev)

</div>
