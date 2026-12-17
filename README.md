# BeamCOAST.github.io

BeamCOAST website, built with [Zensical](https://zensical.org) and deployed to
GitHub Pages via GitHub Actions: https://beamcoast.github.io/

## Local development

Dependencies are managed with [pixi](https://pixi.sh):

```bash
pixi run serve   # live preview at http://localhost:8000
pixi run build   # build the static site into ./site
pixi run clean   # remove build output
```

Content lives in `docs/`, site configuration in `zensical.toml`.
