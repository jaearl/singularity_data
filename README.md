# Singularity data

The data behind RisingHive's singularity tracker. The page reads this repo directly, so a push here shows on the site
within about ten minutes, with no deploy. A GitHub check runs on every push; if it fails, the page keeps showing the
last good data.

## Layout

One file per chart, in `charts/`. The page shows them in the order of their `order` field.

| File | Chart |
| --- | --- |
| `task-horizon.json` | How long a task AI can do on its own |
| `benchmarks.json` | Benchmarks reaching human level |
| `firsts.json` | Firsts: machines matching the best people (a timeline) |
| `training-compute.json` | Training compute of notable models |
| `compute-per-dollar.json` | Computing power per $1,000, since 1945 |
| `cost-of-intelligence.json` | The cost of a fixed level of intelligence |
| `time-to-100m-users.json` | Time to 100 million users |
| `world-gdp.json` | World output over 2,000 years |

## A chart file

```json
{
  "id": "task-horizon",
  "order": 1,
  "title": "How long a task AI can do on its own",
  "about": "One or two sentences: what is measured, and why it matters.",
  "kind": "series",
  "unit": "minutes",
  "scale": "log",
  "headline": "doubling",
  "sources": [{ "name": "METR", "url": "https://..." }],
  "series": [
    {
      "name": "Frontier models",
      "points": [
        { "date": "2025-02-24", "value": 59, "label": "Claude 3.7 Sonnet", "source": "https://...", "estimate": true }
      ]
    }
  ]
}
```

- `kind`: `series` (lines or dots over time), `events` (a timeline) or `bars` (one bar per item).
- `scale`: `log` or `linear`, for the value axis.
- `headline`: what the doubling-times panel shows for this chart. `doubling` (grows), `halving` (falls) or `none`.
  The page fits it from the points, so nobody types it in.
- `short`: a few words naming the measure in the pace panel, e.g. "Task length" ("Task length doubles every ...").
- A series can also have `released` (when a benchmark was published), `human` (the human baseline, drawn as a line,
  with its own `human_source` link, and optionally `human_label` naming who set it, e.g. "PhD physicists"), `hue` (0 to 5: a colour, so a cloud of models can share the colour of the line tracing its records), `better: "lower"` (when a lower value is better, such as an error rate) and
  `style: "dots"` (a scatter of separate things, such as models: no line joins the points, and only points marked
  `highlight` are named on the chart).

### A point (`series` and `bars`)

| Field | Required | |
| --- | --- | --- |
| `date` | yes | `YYYY-MM-DD`, or `YYYY-MM` or `YYYY` for history where the day isn't known |
| `value` | yes | a number, in the chart's `unit` |
| `source` | yes | a link to where the number comes from: the paper, the dataset, the company's own post |
| `label` | no | what the point is, e.g. a model's name |
| `estimate` | no | `true` when the source estimates it rather than reports it |
| `note` | no | anything a reader needs, in one sentence |
| `highlight` | no | `true` to name the point on a scatter (`style: "dots"`) |

### An event (`events`)

`{ "date": "2025-07-21", "title": "...", "detail": "one sentence", "source": "https://..." }`

## Rules for adding data

1. Every point has a source link, and the number must appear at that link (or be read off its chart, marked
   `estimate`). No source, no point.
2. Prefer the original: the paper, the dataset or the organisation's own announcement over a news story about it.
3. Add, don't rewrite. Correct a wrong point in place and say why in the commit message.
4. Keep points in date order within a series.
5. One commit per day's update is fine: "2026-12-08: METR horizon for X, cost point for Y".

Each chart lists where its data comes from in `sources`. The big series (task length, training compute, computing
power per dollar, world GDP) are taken whole from published datasets; the rest were checked by hand against each source.

## Check before pushing

```
node scripts/check.mjs
```
