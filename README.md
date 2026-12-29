# Algo Lab - DSA Visualizer

**Live demo: https://the-sparsh-shukla.github.io/dsa-visualizer/**

![Algo Lab screenshot](docs/screenshot.png)

Sorting, searching and traversal are easy to memorise as tables and surprisingly hard to actually *see*.
Algo Lab animates each algorithm step by step - comparisons, swaps, queue and stack moves, tree visits -
with a plain-English note for the current step and the matching Java solution right beside the animation,
the running line lit up as it executes. Play it once for the shape of it, then step through it slowly
until the code and the picture are saying the same thing.

No framework, no build step, no dependencies. Plain HTML, CSS and JavaScript.

## What problem this solves

Most visualizers either show bars with no code, or code with no animation, so you end up flipping tabs and
losing the link between the two. Here the animation, the explanation and the exact Java line are on one
screen and move together, including stepping backwards. That is the part that made these algorithms finally
stick for me while practising DSA in Java.

## Algorithms included

| Category | Algorithms |
| --- | --- |
| Sorting | Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort |
| Searching | Linear Search, Binary Search |
| Traversal | BFS and DFS on a graph, in-order traversal on a binary search tree |

For every algorithm: best / average / worst time and space complexity, the Java implementation, and
play, pause, step forward, step back, restart, shuffle, speed (0.25x-4x) and array-size controls.
Searching lets you pick the target value. Direct links work too, e.g.
`?algo=binary`, `?algo=bfs`, `?algo=bst`.

Keyboard: `Space` play/pause, `ArrowLeft` / `ArrowRight` step, `R` restart.
The layout adapts to mobile, controls are real buttons with labels, the current step is announced
to screen readers, and `prefers-reduced-motion` disables animation transitions.

## Quick start

Just open it:

```bash
git clone https://github.com/the-sparsh-shukla/dsa-visualizer.git
cd dsa-visualizer
```

Then either open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

That is it - there is nothing to install.

## How it works

- `algorithms.js` - pure step generators. Each algorithm returns a list of steps (values, which indices are
  being compared/swapped/found, a message, and the Java line index) instead of mutating the page with timers.
  Because steps are precomputed data, scrubbing backwards is trivial and the logic can be unit-tested in Node.
- `app.js` - the player: renders bars or SVG graphs/trees for the current step, drives play/pause/step,
  speed, shuffle and keyboard controls, and highlights the running Java line.
- `index.html` / `style.css` - page structure and the dark Orbitron styling.
- `tests/check.mjs` - self-checks: every sort ends sorted and never loses elements, searches find/miss
  correctly, BFS/DFS visit every node, BST in-order comes out sorted, and every step's Java line stays
  inside the snippet it points at.

Run the checks with:

```bash
node tests/check.mjs
```

## Why I built it

I am a 2nd-year B.Tech CSE student practising DSA in Java, one solved problem a day. Big-O tables were not
sticking because I could not picture the processes. So I built the visualizer I wanted: animations I could
step through at my own speed, with the Java right there. Posting it in case it helps anyone else learning
the same way. Corrections and suggestions are welcome - open an issue or a PR.

## License

MIT - see [LICENSE](LICENSE).
