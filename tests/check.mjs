// Self-checks for Algo Lab. Run: node tests/check.mjs
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const A = require(join(root, "algorithms.js"));

let failures = 0;
function check(name, ok, extra) {
  if (ok) console.log("ok   - " + name);
  else { failures++; console.log("FAIL - " + name + (extra ? " :: " + extra : "")); }
}
function sortedCopy(a) { return a.slice().sort((x, y) => x - y); }
function lastBars(id, input, target) {
  const steps = A.generate(id, input, target);
  return { steps, last: steps[steps.length - 1] };
}

const samples = [[42, 7, 19, 73, 5, 58, 31], [9], [3, 2, 1], [5, 5, 1, 9]];
for (const id of ["bubble", "selection", "insertion", "merge", "quick"]) {
  for (const s of samples) {
    const { steps, last } = lastBars(id, s);
    check(id + " ends sorted for " + JSON.stringify(s), JSON.stringify(last.values) === JSON.stringify(sortedCopy(s)), JSON.stringify(last.values));
    check(id + " has >1 step for n>1 (" + s.length + ")", s.length < 2 || steps.length > 1);
    check(id + " steps never lose elements", steps.every(st => JSON.stringify(sortedCopy(st.values)) === JSON.stringify(sortedCopy(s))));
  }
}

{ // linear search
  const hit = lastBars("linear", [10, 30, 20, 40], 20).last;
  check("linear finds target", hit.found === 2, JSON.stringify(hit));
  const miss = lastBars("linear", [10, 30], 99).last;
  check("linear reports missing target", miss.found === null && /not in the array/.test(miss.message));
}
{ // binary search
  const hit = lastBars("binary", [50, 10, 30, 20, 40], 30).last;
  check("binary sorts input then finds", hit.found === 2 && hit.values[2] === 30, JSON.stringify(hit.values));
  const miss = lastBars("binary", [10, 20, 30], 25).last;
  check("binary reports missing target", miss.found === null);
  const many = lastBars("binary", Array.from({length: 100}, (_, i) => 100 - i), 37);
  check("binary on 100 elements is logarithmic-ish", many.steps.length <= 12, String(many.steps.length));
}
{ // BFS / DFS visit every node exactly once in order array
  for (const id of ["bfs", "dfs"]) {
    const { steps, last } = lastBars(id, []);
    check(id + " visits all 7 graph nodes", last.order.length === 7 && new Set(last.order).size === 7, JSON.stringify(last.order));
    check(id + " starts at A", last.order[0] === 0);
  }
  const bfs = lastBars("bfs", []).last;
  check("bfs visits B and C (neighbours of A) before deeper nodes", bfs.order.indexOf(1) < bfs.order.indexOf(3) && bfs.order.indexOf(2) < bfs.order.indexOf(5), JSON.stringify(bfs.order));
}
{ // BST in-order is sorted
  const { last } = lastBars("bst", []);
  check("bst inorder output is sorted", JSON.stringify(last.order) === JSON.stringify(sortedCopy(A.TREE_VALUES)), JSON.stringify(last.order));
  const layout = A.treeLayout();
  check("tree layout has one node per value", layout.nodes.length === A.TREE_VALUES.length);
  check("tree layout x positions unique", new Set(layout.nodes.map(n => n.x)).size === layout.nodes.length);
}
{ // every algorithm has metadata + Java, and line numbers clamp inside Java
  for (const [id, meta] of Object.entries(A.ALGORITHMS)) {
    check(id + " has Java snippet", Array.isArray(A.JAVA[id]) && A.JAVA[id].length >= 4);
    check(id + " has complexities", !!(meta.best && meta.avg && meta.worst && meta.space));
    const { steps } = lastBars(id, [42, 7, 19, 73, 5, 58, 31], 19);
    check(id + " step lines stay within Java length", steps.every(st => st.line === null || (st.line >= 0 && st.line < A.JAVA[id].length)), JSON.stringify(steps.map(s => s.line)));
    check(id + " every step has a message", steps.every(st => typeof st.message === "string" && st.message.length > 3));
  }
}
{ // page wiring: required ids + scripts present, no framework scripts
  const html = readFileSync(join(root, "index.html"), "utf8");
  for (const id of ["algo-tabs", "bars", "svg-stage", "step-message", "btn-play", "btn-step", "btn-back", "btn-restart", "btn-shuffle", "speed", "size", "target", "code-view", "step-progress"]) {
    check("index.html has #" + id, html.includes('id="' + id + '"'));
  }
  check("loads algorithms.js then app.js", html.indexOf("algorithms.js") < html.indexOf("app.js") && html.indexOf("algorithms.js") !== -1);
  check("no build step / no package.json needed", !existsSync(join(root, "package.json")));
  const css = readFileSync(join(root, "style.css"), "utf8");
  check("css uses Orbitron", css.includes("Orbitron"));
  check("css respects prefers-reduced-motion", css.includes("prefers-reduced-motion"));
  check("html is keyboard friendly (buttons + aria-live)", html.includes('aria-live="polite"') && html.includes("<button"));
  check("LICENSE exists", existsSync(join(root, "LICENSE")));
}
console.log(failures ? "\n" + failures + " check(s) failed" : "\nall checks passed");
process.exit(failures ? 1 : 0);
