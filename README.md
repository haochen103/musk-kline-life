# musk-kline-life

A Remotion re-creation of the 1080×1920 vertical short **“把马斯克的一生画成K线”** — a stock-terminal style explainer that turns a life story into a yearly candlestick chart.

Everything on screen is code: no screen recording, no stock templates, no bitmap overlays. The chart is hand-built SVG, the terminal chrome is HTML/CSS, and the whole 142-second piece renders from a single `Composition`.

```
1080 × 1920 · 30 fps · 4260 frames (142.0 s) · composition id: MuskKlineLife
```

## Quick start

```bash
npm install
npm run dev            # Remotion Studio, scrub the timeline
npm run typecheck      # tsc --noEmit
npm run render         # -> out/musk-kline-life.mp4
npm run still -- --frame=4000   # single frame, useful when tuning layout
```

Requires Node 18+ and a Chromium that Remotion can download/launch.

## Timeline

| Time (s) | Frames | Scene |
| --- | --- | --- |
| 0 – 4.2 | 0 – 126 | Title card: three lines, gold trace in the background |
| 4.2 – 7.0 | 126 – 210 | Listing profile card (`人物档案`, 2×3 grid) |
| 6.3 – 12.6 | 168 – 378 | Call auction panel: converging price, depth bars, `撮合中` |
| 12.6 – 130.0 | 378 – 3900 | 18 yearly beats on the terminal |
| 130.0 – 142.0 | 3900 – 4260 | Full-cycle review, six-cell report, closing couplet |

Each yearly beat is ~6–7.6 s and re-renders the same terminal: header, quote row, MA strip, chart, stage tabs, identity, four-row timeline, ticker tape.

## Project layout

```
src/
  index.ts            registerRoot
  Root.tsx            <Composition id="MuskKlineLife" />
  Main.tsx            timeline: which scene runs when, plus axis/domain math
  theme.ts            colours, font stacks, every y-coordinate of the layout
  data.ts             yearly OHLC, MA helpers, stages, the 18 beats and their events
  components/
    Common.tsx        backdrop, logo mark, hairline rules, ticker tape, watermark
    Chart.tsx         grid, candles, MA5/MA20, price line and tag, callouts
  scenes/
    Intro.tsx         title card
    Opening.tsx       profile card + call auction
    Terminal.tsx      the recurring stock-terminal layout
    Review.tsx        full-cycle chart, review report, closing couplet
```

`theme.ts` is the single place to change the palette or move the layout: every scene reads its coordinates from `L`.

## Design notes

**Palette** (sampled from the reference frames)

| Token | Value | Use |
| --- | --- | --- |
| `bg0` | `#07070A` | page background |
| `gold` | `#EDB85F` | brand, MA5, key numbers |
| `red` | `#FF3F34` | up candles, price, alerts |
| `green` | `#00D48F` | down candles |
| `blue` | `#4B7BFF` | MA20 |
| `cream` | `#F6E9CF` | converging-price gradient |

**Candles.** Red rising candles are hollow (dark fill + red stroke), green falling candles are solid — the A-share convention the reference uses. Only the active candle gets a blur filter for glow; the rest use plain strokes so 56 candles stay cheap to render.

**Scale.** The price axis is logarithmic (`100 → 8,848.88`), with 1‑2‑5 ticks. This is what makes the 2008 drawdown (-81.8%) and the 2019–2026 melt-up fit in one frame without squashing either.

**Data.** `src/data.ts` anchors the closing level to the levels the video states (1971 = 100.00, 2002 = 679.19, 2008 = 151.94, 2026 = 8,848.88) and interpolates the years in between in log space, then derives open/high/low deterministically. **It is a narrative device, not market data** — the piece says so on screen: `人生指数并非真实股票价格`.

**Fonts.** The reference uses a heavy CJK sans. To keep the repo free of font licences the project relies on the system stack (`Microsoft YaHei UI → PingFang SC → Noto Sans SC`) at weights 800/900. On a machine without any CJK fallback the glyphs will box out.

**Audio.** The reference has a music bed. None is shipped here: the repository is a pure visual re-creation, so `render` outputs video only. Add a track with `--audio=...` or in your NLE if you need one.

## Editing

- **Change wording / years / events** → `src/data.ts` (`beats`, `stages`, `ANCHORS`).
- **Change pacing** → each beat's `dur` (seconds) in `data.ts`; `Main.tsx` converts to frames and derives the sequence offsets. Keep the total under the composition's `durationInFrames` (4260) or bump it in `Root.tsx`.
- **Change the look** → `src/theme.ts`, then re-check with `npm run still -- --frame=4000`.

## Disclaimer

Personal biography told as an analogy with a stock chart. Not investment advice, not real price data, not affiliated with any company or person depicted.