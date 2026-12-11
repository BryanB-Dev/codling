<div align="center">

# 🐟 codling

**A tiny pixel fish that lives in your GitHub profile and eats your contributions.**

Commit and it grows. Stop coding and it gets hungry.
Leave it alone for two weeks and it goes belly-up.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/adult-dark.svg">
  <img alt="An adult codling swimming in its tank" src="examples/adult.svg">
</picture>

</div>

## Its life

Every contribution (commits, PRs, issues, reviews) is a food pellet.

| Egg | Fry | Juvenile | Adult |
|:-:|:-:|:-:|:-:|
| <img src="examples/egg.svg" width="240"> | <img src="examples/fry.svg" width="240"> | <img src="examples/juvenile.svg" width="240"> | <img src="examples/adult.svg" width="240"> |
| You install it | 3 contributions | 60 contributions | 300 contributions |

- 🎨 **It takes after you.** Its colour comes from the language you use most.
- 😋 **It has moods.** Happy, thriving, peckish, hungry, starving…
- 💀 **It can die.** After 14 days without a single contribution, it floats belly-up. Then it gets a gravestone.
- 🥚 **It comes back.** Contribute again and a new egg is laid. Your profile keeps count of the generations.
- ✨ **Some are shiny.** About one egg in 64 hatches golden. Show it off if you get one.

| Hungry | Belly-up | RIP |
|:-:|:-:|:-:|
| <img src="examples/hungry.svg" width="320"> | <img src="examples/dead.svg" width="320"> | <img src="examples/grave.svg" width="320"> |

## Adopt one in 2 minutes

**1.** In your profile repository (the one named like your username), create `.github/workflows/codling.yml`:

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

**2.** Run it once from the **Actions** tab. Your egg is laid in a `codling/` folder.

**3.** Put it in your `README.md`:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="codling/codling-dark.svg">
  <img alt="My codling" src="codling/codling.svg">
</picture>
```

That's it. Now keep it alive. 🐟

## Options

| Input | Default | What it does |
|---|---|---|
| `github_user` | repository owner | Whose contributions feed the codling |
| `starve_days` | `14` | Days without food before it dies (minimum 3) |
| `color` | your top language | Body colour, as a hex code like `#ff6b6b` |
| `path` | `codling` | Folder for the SVGs and `state.json` |
| `commit` | `true` | Commit and push the updated tank |
| `github_token` | `github.token` | Token used to read your contributions |

```yaml
      - uses: BryanB-Dev/codling@v1
        with:
          starve_days: 30   # a more forgiving fish
          color: "#ff6b6b"
```

> **Private contributions** only count if *Private contributions* is turned on in your GitHub profile settings.

## How it works

No server, no tracking, no cost. A scheduled GitHub Action reads your public contribution calendar, replays every day since your egg was laid, and draws an animated SVG into your repository.

The whole life is derived from your history, so a missed run never changes anything. `codling/state.json` only remembers the day the first egg was laid, along with a summary you can read.

## Run it locally

```bash
npm test
npm run preview   # renders every stage and mood into examples/
```

## Contributing

New species, moods and pixel art are very welcome. Open an issue to share an idea, or show off your shiny. ✨

## License

[MIT](LICENSE)
