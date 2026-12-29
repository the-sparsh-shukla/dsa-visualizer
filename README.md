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

I practice DSA in Java almost every day and also for placement revision. I could say the time complexity of
merge sort or binary search without thinking much. But if I had to explain what was actually happening
step by step, I got stuck.

That is mainly why I made this. I wanted to see the algorithm move and read the Java code in the same
place. No switching tabs every minute. The line that is running gets highlighted so I can follow it easily.

The step back button is the part I use the most. I play it once fast to get the basic idea. Then I go
slow and step back whenever I miss a swap or a queue move instead of restarting everything.

I built it with plain HTML, CSS and JavaScript. There is nothing to install. It works on my phone also,
which is where I usually check small things.

## How I use it

Before solving questions I run one algorithm and try to guess the next step before pressing forward.
If I cannot guess it then I know that part is not clear to me yet. It is a small check but it helps.

## Still missing

Heap sort and DP are not added yet. I will add them when I revise those topics properly. If any step
looks confusing, please tell me. I am still learning too.

- Sparsh Shukla, B.Tech CSE (2nd year)

## License

MIT - see [LICENSE](LICENSE).
