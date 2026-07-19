# Color and honest scales

## Color — match palette type to data type

Color encodes *type*. The wrong palette family is a correctness defect, not a style choice.

### Categorical (≤ 8 categories)
**Okabe-Ito** — colorblind-safe across all common deficiencies:

```
#E69F00 #56B4E9 #009E73 #F0E442 #0072B2 #D55E00 #CC79A7 #000000
```

Beyond 8 categories: you don't have a color problem, you have a *grouping* problem — consolidate.

### Sequential (low → high)
**Viridis** or **Cividis**, or ColorBrewer single-hue ramps (Blues, Greens). **Never rainbow / jet.**

### Diverging (with a natural midpoint)
For profit/loss, above/below target: **ColorBrewer RdBu** or **PiYG**. Avoid RdYlGn (red-green is the most common colorblind axis).

### Rules
- **Always pair color with a second channel** — shape, line style, pattern, direct label, glyph (↑/↓, ±).
- **Semantic color** (red=bad, green=good): Western financial context only, and *always* add a +/− glyph. Reverse in some Asian markets.
- **Highlight by desaturation.** Gray-out everything irrelevant, let one bright color carry the focus (Knaflic).

---

## Honest scales

The visual must not encode more (or less) effect than the data warrants.

- **Bar / column y-axes start at zero.** Always. Length encoding requires it.
- **Line chart y-axes may start above zero** when zero is meaningless (temperature, stock price) or when action is in a narrow range. *Always signal truncation* with a broken-axis glyph.
- **Dual y-axis: forbidden by default.** Replace with stacked panels, indexed lines (both rebased to 100 at t₀), or a **connected scatter**.
- **Log scales** when data spans ≥ 2 orders of magnitude or the question is "rate of change". Label every power-of-ten tick (1, 10, 100, …) AND show minor ticks — without them viewers misread it as linear.
- **Area encodings (bubbles, treemaps): scale by area, not radius.** Readers underestimate area when radius is the encoding.
- **Compare like-for-like windows.** If two charts share an x-axis time range, they share refresh time too — display it once, top-right.
