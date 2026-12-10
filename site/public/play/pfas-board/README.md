# PFAS Extraction Board (demo)

A wall-TV production board for an EPA Method 1633 PFAS extraction lab. From across the room it shows each analyst's current step, a live timer against that step's target, whether the batch is on pace, at risk or behind, and which extracts are waiting in the fridge for the instruments team. Nobody touches it: it rotates through its boards by itself.

Live: <https://jellyman552.github.io/play/pfas-board/>

**All data is made up**: analysts, batch IDs, project numbers, sample IDs and lot numbers.

## Boards

- **Overview** (30 s): one card per analyst, the fridge queue and LC-MS/MS 1.
- **Analyst detail** (15 s each): the 8-step table with actual and target times, batch pace, every sample with its QC (LCS, LLCS, MB) and the latest eBR / LIMS entries.
- **Fridge & instruments** (15 s): batches waiting for pickup (amber after 2 hours) and instrument status.

## URL parameters

| Parameter | Effect |
| --- | --- |
| `?board=overview\|priya\|marcus\|elena\|fridge` | Pin one board, no rotation |
| `?main=30&sub=15` | Seconds for the overview and for each other board |
| `?seconds=0` | Hide seconds on clocks and timers |
| `?demo=1` | Run the clock 20× and loop one lab hour, so batches visibly move and land in the fridge |
| `?at=HH:MM` | Lab time the demo starts at (default `11:00`). `?at=now` uses the real clock |

Parameters combine, for example `?board=fridge&demo=1`.

## How it works

One self-contained `index.html`: plain HTML, CSS and JavaScript, no build step, no dependencies besides Google Fonts. The demo data sits in one block at the top, shaped like a LIMS / eBR export, and everything on screen is worked out from a single clock, so hidden boards keep counting.

- **Step status:** at risk at 85% of the step's target, behind at 100%.
- **Batch pace:** sum of (actual − target) over finished steps, plus the current step's minutes over target. Behind if the step is over target or the batch is more than 10 minutes behind plan.
- **Time to fridge:** now + what's left of the current step's target + the targets of the remaining steps.

## Making it real

- A small read-only backend that reads step entries from LIMS / eBR and serves them in the same shape as the demo block.
- A Teams webhook that posts to the instruments team when a batch is logged into the fridge.
- A private, read-only link for the TV, with `?at=now`.
