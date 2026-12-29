/* Algo Lab - pure step generators. No DOM here, so tests can run it in Node. */
(function (root) {
  "use strict";

  function snap(arr, o) {
    o = o || {};
    return {
      kind: "bars", values: arr.slice(),
      compare: o.compare || [], swap: o.swap || [], sorted: o.sorted || [],
      range: o.range || null,
      pivot: typeof o.pivot === "number" ? o.pivot : null,
      mid: typeof o.mid === "number" ? o.mid : null,
      found: typeof o.found === "number" ? o.found : null,
      message: o.message || "", line: (typeof o.line === "number" ? o.line : null)
    };
  }
  function gsnap(o) {
    return {
      kind: o.kind || "graph", visited: (o.visited || []).slice(),
      current: (typeof o.current === "number" ? o.current : null),
      frontier: (o.frontier || []).slice(),
      order: (o.order || []).slice(),
      message: o.message || "", line: (typeof o.line === "number" ? o.line : null)
    };
  }

  function bubbleSteps(input) {
    const a = input.slice(), steps = [], done = [];
    steps.push(snap(a, { message: "Bubble sort walks left to right and swaps neighbours that are out of order. The largest value bubbles to the end each pass.", line: 1 }));
    for (let end = a.length - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        steps.push(snap(a, { compare: [i, i + 1], sorted: done.slice(), message: "Compare " + a[i] + " and " + a[i + 1] + ".", line: 3 }));
        if (a[i] > a[i + 1]) {
          const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
          steps.push(snap(a, { swap: [i, i + 1], sorted: done.slice(), message: a[i] + " < " + a[i + 1] + " after the swap, so they are in the right order now.", line: 3 }));
        }
      }
      done.push(end);
      steps.push(snap(a, { sorted: done.slice(), message: a[end] + " has bubbled into its final place.", line: 6 }));
    }
    if (a.length) done.push(0);
    steps.push(snap(a, { sorted: done.slice().sort(function(x,y){return x-y;}), message: "Sorted. Every pass pushed one more value to its final spot.", line: 7 }));
    return steps;
  }

  function selectionSteps(input) {
    const a = input.slice(), steps = [], done = [];
    steps.push(snap(a, { message: "Selection sort scans the unsorted part for its smallest value, then swaps it into place.", line: 1 }));
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        steps.push(snap(a, { compare: [min, j], sorted: done.slice(), message: "Is " + a[j] + " smaller than the current minimum " + a[min] + "?", line: 4 }));
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        const t = a[i]; a[i] = a[min]; a[min] = t;
        steps.push(snap(a, { swap: [i, min], sorted: done.slice(), message: "Swap the minimum " + a[i] + " into position " + i + ".", line: 6 }));
      } else {
        steps.push(snap(a, { compare: [i], sorted: done.slice(), message: a[i] + " is already the smallest here, no swap needed.", line: 6 }));
      }
      done.push(i);
      steps.push(snap(a, { sorted: done.slice(), message: "Positions 0 to " + i + " are final now.", line: 7 }));
    }
    if (a.length) done.push(a.length - 1);
    steps.push(snap(a, { sorted: done.slice(), message: "Sorted. Selection sort does at most n-1 swaps, but still checks every pair.", line: 8 }));
    return steps;
  }

  function insertionSteps(input) {
    const a = input.slice(), steps = [], done = [0];
    if (a.length) steps.push(snap(a, { sorted: [0], message: "Insertion sort keeps a sorted left part and inserts each new value into its place, like sorting playing cards.", line: 1 }));
    for (let i = 1; i < a.length; i++) {
      let j = i;
      steps.push(snap(a, { compare: [j], sorted: done.slice(), message: "Take " + a[i] + " and slide it left until it fits.", line: 3 }));
      while (j > 0 && a[j - 1] > a[j]) {
        const t = a[j]; a[j] = a[j - 1]; a[j - 1] = t; j--;
        steps.push(snap(a, { swap: [j, j + 1], sorted: done.slice(), message: "Shifted " + a[j + 1] + " one step right.", line: 4 }));
      }
      done.push(i);
      steps.push(snap(a, { sorted: done.slice(), message: "The first " + (i + 1) + " values are sorted.", line: 6 }));
    }
    steps.push(snap(a, { sorted: a.map(function(_, i){ return i; }), message: "Sorted. Nearly-sorted input is where insertion sort really shines.", line: 7 }));
    return steps;
  }

  function mergeSteps(input) {
    const a = input.slice(), steps = [], tmp = new Array(a.length);
    steps.push(snap(a, { message: "Merge sort splits the array in half again and again, then merges the pieces back in order.", line: 1 }));
    function merge(lo, mid, hi) {
      let i = lo, j = mid + 1, k = lo;
      while (i <= mid && j <= hi) {
        steps.push(snap(a, { range: [lo, hi], compare: [i, j], message: "Merge " + lo + "-" + mid + " and " + (mid + 1) + "-" + hi + ": take the smaller of " + a[i] + " and " + a[j] + ".", line: 8 }));
        if (a[i] <= a[j]) tmp[k++] = a[i++]; else tmp[k++] = a[j++];
      }
      while (i <= mid) tmp[k++] = a[i++];
      while (j <= hi) tmp[k++] = a[j++];
      for (let p = lo; p <= hi; p++) a[p] = tmp[p];
      steps.push(snap(a, { range: [lo, hi], message: "Merged segment " + lo + "-" + hi + " is sorted: " + a.slice(lo, hi + 1).join(", ") + ".", line: 11 }));
    }
    function sort(lo, hi) {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      steps.push(snap(a, { range: [lo, hi], message: "Split " + lo + "-" + hi + " at " + mid + ".", line: 4 }));
      sort(lo, mid); sort(mid + 1, hi); merge(lo, mid, hi);
    }
    sort(0, a.length - 1);
    steps.push(snap(a, { sorted: a.map(function(_, i){ return i; }), message: "Sorted. Merge sort costs extra space for the temp array, but its time is n log n every time.", line: 13 }));
    return steps;
  }

  function quickSteps(input) {
    const a = input.slice(), steps = [], done = [];
    steps.push(snap(a, { message: "Quick sort picks a pivot, then moves smaller values left of it and bigger values right. We use the last element as the pivot here.", line: 1 }));
    function partition(lo, hi) {
      const pivot = hi; let i = lo;
      steps.push(snap(a, { range: [lo, hi], pivot: pivot, message: "Pivot is " + a[pivot] + " (last element). Scan everything before it.", line: 3 }));
      for (let j = lo; j < hi; j++) {
        steps.push(snap(a, { range: [lo, hi], pivot: pivot, compare: [j, pivot], message: "Is " + a[j] + " <= pivot " + a[pivot] + "?", line: 5 }));
        if (a[j] <= a[pivot]) {
          if (i !== j) {
            const t = a[i]; a[i] = a[j]; a[j] = t;
            steps.push(snap(a, { range: [lo, hi], pivot: pivot, swap: [i, j], message: "Swap " + a[j] + " into the smaller side.", line: 5 }));
          }
          i++;
        }
      }
      const t = a[i]; a[i] = a[pivot]; a[pivot] = t;
      done.push(i);
      steps.push(snap(a, { range: [lo, hi], pivot: i, swap: [i, pivot], sorted: done.slice(), message: "Pivot " + a[i] + " lands at index " + i + ". That spot is final.", line: 7 }));
      return i;
    }
    function sort(lo, hi) {
      if (lo >= hi) return;
      const p = partition(lo, hi);
      sort(lo, p - 1); sort(p + 1, hi);
    }
    sort(0, a.length - 1);
    steps.push(snap(a, { sorted: a.map(function(_, i){ return i; }), message: "Sorted. Quick sort is usually the fastest in practice, but bad pivots can make it quadratic.", line: 10 }));
    return steps;
  }

  function linearSteps(input, target) {
    const a = input.slice(), steps = [];
    steps.push(snap(a, { message: "Linear search checks every element from the left until it finds " + target + ". Simple, and it works on any order.", line: 1 }));
    for (let i = 0; i < a.length; i++) {
      steps.push(snap(a, { compare: [i], message: "Check index " + i + ": " + a[i] + (a[i] === target ? " - that is it!" : " is not " + target + "."), line: 3 }));
      if (a[i] === target) {
        steps.push(snap(a, { found: i, message: "Found " + target + " at index " + i + " after " + (i + 1) + " checks.", line: 4 }));
        return steps;
      }
    }
    steps.push(snap(a, { message: target + " is not in the array. Linear search had to check all " + a.length + " elements.", line: 6 }));
    return steps;
  }

  function binarySteps(input, target) {
    const a = input.slice().sort(function(x, y){ return x - y; }), steps = [];
    let lo = 0, hi = a.length - 1;
    steps.push(snap(a, { range: [0, hi], message: "Binary search needs a sorted array. The answer is somewhere in the highlighted range; check the middle each time.", line: 1 }));
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      steps.push(snap(a, { range: [lo, hi], mid: mid, compare: [mid], message: "Middle of " + lo + "-" + hi + " is index " + mid + " (value " + a[mid] + ").", line: 3 }));
      if (a[mid] === target) {
        steps.push(snap(a, { range: [lo, hi], mid: mid, found: mid, message: "Found " + target + " at index " + mid + ". Each step halved the search space.", line: 4 }));
        return steps;
      }
      if (a[mid] < target) {
        lo = mid + 1;
        steps.push(snap(a, { range: [lo, hi], mid: mid, message: a[mid] + " is smaller than " + target + ", so drop the left half.", line: 5 }));
      } else {
        hi = mid - 1;
        steps.push(snap(a, { range: [lo, hi], mid: mid, message: a[mid] + " is bigger than " + target + ", so drop the right half.", line: 6 }));
      }
    }
    steps.push(snap(a, { message: target + " is not in the array. The range closed to empty.", line: 8 }));
    return steps;
  }

  const GRAPH = {
    labels: ["A", "B", "C", "D", "E", "F", "G"],
    pos: [[70,180],[210,80],[210,280],[380,60],[380,190],[380,310],[540,150]],
    edges: [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[3,4],[4,6],[5,6]],
    adj: [[1,2],[0,3,4],[0,5,6],[1,4],[1,3,6],[2,6],[2,4,5]]
  };

  function bfsSteps(adj, start) {
    adj = adj || GRAPH.adj; start = (typeof start === "number" ? start : 0);
    const steps = [], visited = new Set([start]), queue = [start], order = [];
    steps.push(gsnap({ visited: [], frontier: queue.slice(), current: start, message: "BFS explores level by level using a queue. Start at " + GRAPH.labels[start] + ".", line: 1 }));
    while (queue.length) {
      const u = queue.shift(); visited.add(u); order.push(u);
      steps.push(gsnap({ visited: Array.from(visited), frontier: queue.slice(), current: u, order: order.slice(), message: "Visit " + GRAPH.labels[u] + " (front of the queue).", line: 3 }));
      for (const v of adj[u]) {
        if (!visited.has(v)) {
          visited.add(v); queue.push(v);
          steps.push(gsnap({ visited: Array.from(visited), frontier: queue.slice(), current: u, order: order.slice(), message: "Neighbour " + GRAPH.labels[v] + " is new, so add it to the back of the queue.", line: 5 }));
        }
      }
    }
    steps.push(gsnap({ visited: Array.from(visited), frontier: [], order: order.slice(), message: "Visit order: " + order.map(function(i){ return GRAPH.labels[i]; }).join(" -> ") + ". BFS finds the closest neighbours first.", line: 7 }));
    return steps;
  }

  function dfsSteps(adj, start) {
    adj = adj || GRAPH.adj; start = (typeof start === "number" ? start : 0);
    const steps = [], visited = new Set(), stack = [start], order = [];
    steps.push(gsnap({ visited: [], frontier: stack.slice(), current: start, message: "DFS goes as deep as it can before backtracking, using a stack. Start at " + GRAPH.labels[start] + ".", line: 1 }));
    while (stack.length) {
      const u = stack.pop();
      if (visited.has(u)) continue;
      visited.add(u); order.push(u);
      steps.push(gsnap({ visited: Array.from(visited), frontier: stack.slice(), current: u, order: order.slice(), message: "Visit " + GRAPH.labels[u] + " (top of the stack).", line: 6 }));
      const fresh = adj[u].filter(function(v){ return !visited.has(v); }).reverse();
      for (const v of fresh) stack.push(v);
      if (fresh.length) steps.push(gsnap({ visited: Array.from(visited), frontier: stack.slice(), current: u, order: order.slice(), message: "Push unvisited neighbours of " + GRAPH.labels[u] + " onto the stack.", line: 8 }));
    }
    steps.push(gsnap({ visited: Array.from(visited), frontier: [], order: order.slice(), message: "Visit order: " + order.map(function(i){ return GRAPH.labels[i]; }).join(" -> ") + ". DFS dives down one path first.", line: 10 }));
    return steps;
  }

  function buildBST(values) {
    let root = null;
    function insert(node, v) {
      if (!node) return { v: v, l: null, r: null };
      if (v < node.v) node.l = insert(node.l, v); else node.r = insert(node.r, v);
      return node;
    }
    for (const v of values) root = insert(root, v);
    return root;
  }
  const TREE_VALUES = [42, 18, 65, 9, 27, 55, 82, 14, 22, 31];
  function treeLayout() {
    const root = buildBST(TREE_VALUES), nodes = [], links = [];
    let idx = 0;
    (function inorder(n) { if (!n) return; inorder(n.l); n._x = idx++; inorder(n.r); })(root);
    (function walk(n, depth, parent) {
      const node = { v: n.v, x: 50 + n._x * 84, y: 54 + depth * 92, id: nodes.length };
      nodes.push(node);
      if (parent !== null) links.push([parent, node.id]);
      if (n.l) walk(n.l, depth + 1, node.id);
      if (n.r) walk(n.r, depth + 1, node.id);
    })(root, 0, null);
    return { nodes: nodes, links: links, width: 50 + 10 * 84 + 50 };
  }

  function bstInorderSteps() {
    const root = buildBST(TREE_VALUES), layout = treeLayout();
    const idByValue = {}; layout.nodes.forEach(function(n){ idByValue[n.v] = n.id; });
    const steps = [], visited = [], order = [];
    steps.push(gsnap({ kind: "tree", visited: [], message: "In-order traversal: left subtree, then the node, then the right subtree. On a BST that prints values in sorted order.", line: 1 }));
    (function walk(n) {
      if (!n) return;
      walk(n.l);
      visited.push(idByValue[n.v]); order.push(n.v);
      steps.push(gsnap({ kind: "tree", visited: visited.slice(), current: idByValue[n.v], order: order.slice(), message: "Visit " + n.v + ". Output so far: " + order.join(", ") + ".", line: 3 }));
      walk(n.r);
    })(root);
    steps.push(gsnap({ kind: "tree", visited: visited.slice(), order: order.slice(), message: "Done: " + order.join(" -> ") + ". Notice it came out sorted - that is the BST property doing the work.", line: 5 }));
    return steps;
  }

  const JAVA = {
    bubble: ["void bubbleSort(int[] a) {", "  for (int end = a.length - 1; end > 0; end--) {", "    for (int i = 0; i < end; i++) {", "      if (a[i] > a[i + 1]) {", "        int t = a[i];", "        a[i] = a[i + 1]; a[i + 1] = t;", "      }", "    }", "  }", "}"],
    selection: ["void selectionSort(int[] a) {", "  for (int i = 0; i < a.length - 1; i++) {", "    int min = i;", "    for (int j = i + 1; j < a.length; j++) {", "      if (a[j] < a[min]) min = j;", "    }", "    int t = a[i]; a[i] = a[min]; a[min] = t;", "  }", "}"],
    insertion: ["void insertionSort(int[] a) {", "  for (int i = 1; i < a.length; i++) {", "    int j = i;", "    while (j > 0 && a[j - 1] > a[j]) {", "      int t = a[j];", "      a[j] = a[j - 1]; a[j - 1] = t; j--;", "    }", "  }", "}"],
    merge: ["void mergeSort(int[] a, int[] tmp, int lo, int hi) {", "  if (lo >= hi) return;", "  int mid = (lo + hi) / 2;", "  mergeSort(a, tmp, lo, mid);", "  mergeSort(a, tmp, mid + 1, hi);", "  // merge the two halves using tmp,", "  // always taking the smaller front value.", "  int i = lo, j = mid + 1, k = lo;", "  while (i <= mid && j <= hi) {", "    tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];", "  }", "  while (j <= hi) tmp[k++] = a[j++];", "  while (i <= mid) tmp[k++] = a[i++];", "  for (int p = lo; p <= hi; p++) a[p] = tmp[p];", "}"],
    quick: ["void quickSort(int[] a, int lo, int hi) {", "  if (lo >= hi) return;", "  int pivot = hi, i = lo;", "  for (int j = lo; j < hi; j++) {", "    if (a[j] <= a[pivot]) {", "      int t = a[i]; a[i] = a[j]; a[j] = t; i++;", "    }", "  }", "  int t = a[i]; a[i] = a[pivot]; a[pivot] = t;", "  quickSort(a, lo, i - 1);", "  quickSort(a, i + 1, hi);", "}"],
    linear: ["int linearSearch(int[] a, int target) {", "  for (int i = 0; i < a.length; i++) {", "    if (a[i] == target) {", "      return i;", "    }", "  }", "  return -1;", "}"],
    binary: ["int binarySearch(int[] a, int target) {", "  int lo = 0, hi = a.length - 1;", "  while (lo <= hi) {", "    int mid = (lo + hi) / 2;", "    if (a[mid] == target) return mid;", "    if (a[mid] < target) lo = mid + 1;", "    else hi = mid - 1;", "  }", "  return -1;", "}"],
    bfs: ["void bfs(int[][] adj, int start) {", "  Queue<Integer> q = new ArrayDeque<>();", "  q.add(start); seen[start] = true;", "  while (!q.isEmpty()) {", "    int u = q.poll();", "    for (int v : adj[u])", "      if (!seen[v]) { seen[v] = true; q.add(v); }", "  }", "}"],
    dfs: ["void dfs(int[][] adj, int start) {", "  Deque<Integer> st = new ArrayDeque<>();", "  st.push(start);", "  while (!st.isEmpty()) {", "    int u = st.pop();", "    if (seen[u]) continue;", "    seen[u] = true; visit(u);", "    for (int v : adj[u])", "      if (!seen[v]) st.push(v);", "  }", "}"],
    bst: ["void inorder(TreeNode root) {", "  if (root == null) return;", "  inorder(root.left);", "  visit(root.val);", "  inorder(root.right);", "}"]
  };

  const ALGORITHMS = {
    bubble:    { title: "Bubble Sort",    cat: "Sorting",  kind: "bars", best: "O(n)",      avg: "O(n^2)",    worst: "O(n^2)",   space: "O(1)",      blurb: "Swaps neighbours until the biggest values bubble to the end. Slow, but it is the friendliest way to see comparisons and swaps." },
    selection: { title: "Selection Sort", cat: "Sorting",  kind: "bars", best: "O(n^2)",    avg: "O(n^2)",    worst: "O(n^2)",   space: "O(1)",      blurb: "Finds the smallest unsorted value and swaps it home. Few swaps, still a lot of comparisons." },
    insertion: { title: "Insertion Sort", cat: "Sorting",  kind: "bars", best: "O(n)",      avg: "O(n^2)",    worst: "O(n^2)",   space: "O(1)",      blurb: "Builds a sorted left side by inserting each new value into place. Great on nearly-sorted data." },
    merge:     { title: "Merge Sort",     cat: "Sorting",  kind: "bars", best: "O(n log n)", avg: "O(n log n)", worst: "O(n log n)", space: "O(n)",      blurb: "Divide, sort the halves, merge them back in order. Steady n log n, at the cost of extra space." },
    quick:     { title: "Quick Sort",     cat: "Sorting",  kind: "bars", best: "O(n log n)", avg: "O(n log n)", worst: "O(n^2)",   space: "O(log n)",  blurb: "Partition around a pivot, then recurse on each side. Usually the fastest of these in practice." },
    linear:    { title: "Linear Search",  cat: "Searching", kind: "bars", best: "O(1)",     avg: "O(n)",      worst: "O(n)",      space: "O(1)",      blurb: "Checks elements one by one from the left. No sorting needed, no shortcuts either." },
    binary:    { title: "Binary Search",  cat: "Searching", kind: "bars", best: "O(1)",     avg: "O(log n)",  worst: "O(log n)",  space: "O(1)",      blurb: "Halves a sorted range every step. For 1,000,000 elements that is about 20 checks, not a million." },
    bfs:       { title: "BFS - Graph",    cat: "Traversal", kind: "graph", best: "O(V + E)", avg: "O(V + E)",  worst: "O(V + E)",  space: "O(V)",      blurb: "Breadth-first search explores level by level with a queue. Closest nodes first, so it finds shortest paths in unweighted graphs." },
    dfs:       { title: "DFS - Graph",    cat: "Traversal", kind: "graph", best: "O(V + E)", avg: "O(V + E)",  worst: "O(V + E)",  space: "O(V)",      blurb: "Depth-first search dives down one path as far as it goes, then backtracks. The stack is the whole trick." },
    bst:       { title: "BST In-order",   cat: "Traversal", kind: "tree", best: "O(n)",      avg: "O(n)",      worst: "O(n)",      space: "O(h)",      blurb: "Left, root, right. On a binary search tree an in-order walk always prints values in sorted order." }
  };

  function generate(id, input, target) {
    switch (id) {
      case "bubble": return bubbleSteps(input);
      case "selection": return selectionSteps(input);
      case "insertion": return insertionSteps(input);
      case "merge": return mergeSteps(input);
      case "quick": return quickSteps(input);
      case "linear": return linearSteps(input, target);
      case "binary": return binarySteps(input, target);
      case "bfs": return bfsSteps();
      case "dfs": return dfsSteps();
      case "bst": return bstInorderSteps();
      default: throw new Error("unknown algorithm: " + id);
    }
  }

  const api = {
    ALGORITHMS: ALGORITHMS, JAVA: JAVA, GRAPH: GRAPH, TREE_VALUES: TREE_VALUES,
    generate: generate, treeLayout: treeLayout, buildBST: buildBST,
    bubbleSteps: bubbleSteps, selectionSteps: selectionSteps, insertionSteps: insertionSteps,
    mergeSteps: mergeSteps, quickSteps: quickSteps, linearSteps: linearSteps,
    binarySteps: binarySteps, bfsSteps: bfsSteps, dfsSteps: dfsSteps, bstInorderSteps: bstInorderSteps
  };
  root.AlgoLab = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
