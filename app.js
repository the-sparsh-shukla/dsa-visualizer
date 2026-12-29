/* Algo Lab UI - step engine over the pure generators in algorithms.js */
(function () {
  "use strict";
  var A = window.AlgoLab;
  var GEL = function (id) { return document.getElementById(id); };

  var tabsEl = GEL("algo-tabs"), titleEl = GEL("algo-title"), blurbEl = GEL("algo-blurb");
  var barsEl = GEL("bars"), svgEl = GEL("svg-stage"), msgEl = GEL("step-message");
  var counterEl = GEL("step-counter"), progressEl = GEL("step-progress");
  var codeEl = GEL("code-view"), codeFileEl = GEL("code-file");
  var btnPlay = GEL("btn-play"), btnStep = GEL("btn-step"), btnBack = GEL("btn-back");
  var btnRestart = GEL("btn-restart"), btnShuffle = GEL("btn-shuffle");
  var playIcon = GEL("play-icon"), playLabel = GEL("play-label");
  var speedEl = GEL("speed"), speedOut = GEL("speed-out");
  var sizeEl = GEL("size"), sizeOut = GEL("size-out"), sizeWrap = GEL("size-wrap");
  var targetEl = GEL("target"), targetWrap = GEL("target-wrap");

  var FILE_NAMES = {
    bubble: "BubbleSort.java", selection: "SelectionSort.java", insertion: "InsertionSort.java",
    merge: "MergeSort.java", quick: "QuickSort.java", linear: "LinearSearch.java",
    binary: "BinarySearch.java", bfs: "GraphBFS.java", dfs: "GraphDFS.java", bst: "BSTInorder.java"
  };

  var state = {
    id: "bubble", input: [], target: 42, steps: [], idx: 0,
    playing: false, timer: null
  };

  function isSearch(id) { return id === "linear" || id === "binary"; }
  function isBars(id) { return A.ALGORITHMS[id].kind === "bars"; }

  function randomArray(n, target) {
    var seen = {}, arr = [];
    while (arr.length < n) {
      var v = 5 + Math.floor(Math.random() * 95);
      if (!seen[v]) { seen[v] = true; arr.push(v); }
    }
    if (isSearch(state.id) && target >= 5 && target <= 99 && arr.indexOf(target) === -1) {
      arr[Math.floor(Math.random() * arr.length)] = target;
    }
    return arr;
  }

  function buildTabs() {
    Object.keys(A.ALGORITHMS).forEach(function (id) {
      var meta = A.ALGORITHMS[id];
      var b = document.createElement("button");
      b.type = "button"; b.className = "tab"; b.dataset.algo = id;
      b.setAttribute("role", "tab");
      b.innerHTML = "<small>" + meta.cat + "</small>" + meta.title;
      b.addEventListener("click", function () { select(id, true); });
      tabsEl.appendChild(b);
    });
  }

  function regenerate(keepArray) {
    stop();
    if (isBars(state.id)) {
      if (!keepArray || state.input.length !== parseInt(sizeEl.value, 10)) {
        state.input = randomArray(parseInt(sizeEl.value, 10), state.target);
      }
    }
    state.steps = A.generate(state.id, state.input, state.target);
    state.idx = 0;
    renderMeta(); render();
  }

  function renderMeta() {
    var meta = A.ALGORITHMS[state.id];
    titleEl.textContent = meta.title;
    blurbEl.textContent = meta.blurb;
    GEL("c-best").textContent = meta.best;
    GEL("c-avg").textContent = meta.avg;
    GEL("c-worst").textContent = meta.worst;
    GEL("c-space").textContent = meta.space;
    codeFileEl.textContent = FILE_NAMES[state.id];
    sizeWrap.hidden = !isBars(state.id);
    targetWrap.hidden = !isSearch(state.id);
    var tabs = tabsEl.querySelectorAll(".tab");
    tabs.forEach(function (t) {
      var on = t.dataset.algo === state.id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    renderCode(null);
  }

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderCode(line) {
    var lines = A.JAVA[state.id] || [];
    var active = (typeof line === "number") ? Math.min(line, lines.length - 1) : -1;
    codeEl.innerHTML = lines.map(function (l, i) {
      return '<span class="code-line' + (i === active ? " active" : "") + '"><span class="ln">' + (i + 1) + '</span>' + esc(l) + "</span>";
    }).join("");
    var el = codeEl.querySelector(".code-line.active");
    if (el) el.scrollIntoView({ block: "nearest" });
  }

  function render() {
    var step = state.steps[state.idx];
    if (!step) return;
    var meta = A.ALGORITHMS[state.id];
    if (step.kind === "bars") renderBars(step);
    else if (step.kind === "graph") renderGraph(step);
    else renderTree(step);
    barsEl.hidden = step.kind !== "bars";
    svgEl.hidden = step.kind === "bars";
    msgEl.textContent = step.message;
    counterEl.textContent = "Step " + (state.idx + 1) + " of " + state.steps.length;
    progressEl.max = Math.max(1, state.steps.length - 1);
    progressEl.value = state.idx;
    btnBack.disabled = state.idx <= 0;
    btnStep.disabled = state.idx >= state.steps.length - 1;
    btnPlay.disabled = state.idx >= state.steps.length - 1 && !state.playing;
    barsEl.setAttribute("aria-label", meta.title + " animation. " + step.message);
    renderCode(step.line);
  }

  function renderBars(step) {
    barsEl.className = "bars" + (isSearch(state.id) ? " is-search" : "");
    var showLabels = step.values.length <= 26;
    var html = "";
    step.values.forEach(function (v, i) {
      var cls = "bar";
      if (step.sorted.indexOf(i) !== -1) cls += " is-sorted";
      if (step.compare.indexOf(i) !== -1) cls += " is-compare";
      if (step.swap.indexOf(i) !== -1) cls += " is-swap";
      if (step.mid === i) cls += " is-mid";
      if (step.pivot === i) cls += " is-pivot";
      if (step.found === i) cls += " is-found";
      if (step.range && i >= step.range[0] && i <= step.range[1]) cls += " is-inrange";
      if (isSearch(state.id) && step.range && (i < step.range[0] || i > step.range[1])) cls += " is-dim";
      var h = Math.max(4, Math.round((v / 99) * 100));
      html += '<div class="bar-wrap"><div class="' + cls + '" style="height:' + h + '%"></div>' +
        (showLabels ? '<span class="bar-label">' + v + "</span>" : "") + "</div>";
    });
    barsEl.innerHTML = html;
  }

  function nodeClass(step, i) {
    if (step.current === i) return "node-current";
    if (step.frontier && step.frontier.indexOf(i) !== -1) return "node-frontier";
    if (step.visited && step.visited.indexOf(i) !== -1) return "node-visited";
    return "node-base";
  }

  function renderGraph(step) {
    const G = A.GRAPH;
    var edges = G.edges.map(function (e) {
      var active = step.current === e[0] || step.current === e[1];
      return '<line class="edge' + (active && step.visited.length ? " active" : "") + '" x1="' + G.pos[e[0]][0] + '" y1="' + G.pos[e[0]][1] + '" x2="' + G.pos[e[1]][0] + '" y2="' + G.pos[e[1]][1] + '"/>';
    }).join("");
    var nodes = G.labels.map(function (label, i) {
      var orderIdx = step.order ? step.order.indexOf(i) : -1;
      var badge = orderIdx !== -1 ? '<text x="' + (G.pos[i][0] + 30) + '" y="' + (G.pos[i][1] - 30) + '" text-anchor="middle" font-size="15" fill="#34d399" font-family="JetBrains Mono,monospace">' + (orderIdx + 1) + "</text>" : "";
      return '<g class="node ' + nodeClass(step, i) + '"><circle cx="' + G.pos[i][0] + '" cy="' + G.pos[i][1] + '" r="30" fill="#8b8fc7" stroke="#3d3d72" stroke-width="3"/>' +
        '<text x="' + G.pos[i][0] + '" y="' + (G.pos[i][1] + 7) + '" text-anchor="middle" font-size="21">' + label + "</text>" + badge + "</g>";
    }).join("");
    var frontierLabel = state.id === "bfs" ? "Queue" : "Stack";
    var frontierText = (step.frontier || []).map(function (i) { return G.labels[i]; }).join("  ");
    var box = '<rect class="queue-box" x="90" y="332" width="460" height="34" rx="9"/>' +
      '<text class="queue-label" x="106" y="355">' + frontierLabel + ": " + (frontierText || "(empty)") + "</text>";
    svgEl.innerHTML = '<svg viewBox="0 0 640 378" role="img" aria-label="Graph with nodes A to G">' + edges + nodes + box + "</svg>";
  }

  function renderTree(step) {
    var layout = A.treeLayout();
    var edges = layout.links.map(function (e) {
      var a = layout.nodes[e[0]], b = layout.nodes[e[1]];
      var active = step.current === e[1];
      return '<line class="edge' + (active ? " active" : "") + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>';
    }).join("");
    var nodes = layout.nodes.map(function (n) {
      var orderIdx = step.order ? step.order.indexOf(n.v) : -1;
      var badge = orderIdx !== -1 ? '<text x="' + (n.x + 32) + '" y="' + (n.y - 30) + '" text-anchor="middle" font-size="14" fill="#34d399" font-family="JetBrains Mono,monospace">' + (orderIdx + 1) + "</text>" : "";
      return '<g class="node ' + nodeClass(step, n.id) + '"><circle cx="' + n.x + '" cy="' + n.y + '" r="29" fill="#8b8fc7" stroke="#3d3d72" stroke-width="3"/>' +
        '<text x="' + n.x + '" y="' + (n.y + 7) + '" text-anchor="middle" font-size="18">' + n.v + "</text>" + badge + "</g>";
    }).join("");
    var h = 54 + 3 * 92 + 60;
    svgEl.innerHTML = '<svg viewBox="0 0 ' + layout.width + " " + h + '" role="img" aria-label="Binary search tree">' + edges + nodes + "</svg>";
  }

  function delay() { return Math.round(780 / parseFloat(speedEl.value)); }

  function stop() {
    state.playing = false;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    playIcon.innerHTML = "&#9654;"; playLabel.textContent = "Play";
    btnPlay.setAttribute("aria-label", "Play"); btnPlay.setAttribute("aria-pressed", "false");
  }

  function play() {
    if (state.idx >= state.steps.length - 1) state.idx = 0;
    state.playing = true;
    playIcon.innerHTML = "&#10074;&#10074;"; playLabel.textContent = "Pause";
    btnPlay.setAttribute("aria-label", "Pause"); btnPlay.setAttribute("aria-pressed", "true");
    btnPlay.disabled = false;
    (function tick() {
      if (!state.playing) return;
      if (state.idx < state.steps.length - 1) {
        state.idx++; render();
        state.timer = setTimeout(tick, delay());
      } else stop();
    })();
  }

  function togglePlay() { if (state.playing) { stop(); render(); } else play(); }

  function select(id, focusStage) {
    if (!A.ALGORITHMS[id]) id = "bubble";
    state.id = id;
    state.input = [];
    regenerate(false);
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("algo", id);
      window.history.replaceState(null, "", url.toString());
    } catch (e) { /* file:// etc */ }
    if (focusStage) GEL("stage-title").focus({ preventScroll: true });
  }

  btnPlay.addEventListener("click", togglePlay);
  btnStep.addEventListener("click", function () {
    stop();
    if (state.idx < state.steps.length - 1) { state.idx++; render(); }
  });
  btnBack.addEventListener("click", function () {
    stop();
    if (state.idx > 0) { state.idx--; render(); }
  });
  btnRestart.addEventListener("click", function () {
    stop(); state.idx = 0; render();
  });
  btnShuffle.addEventListener("click", function () {
    state.input = [];
    regenerate(false);
  });
  speedEl.addEventListener("input", function () {
    speedOut.textContent = parseFloat(speedEl.value) + "x";
    if (state.playing) { stop(); play(); }
  });
  sizeEl.addEventListener("input", function () {
    sizeOut.textContent = sizeEl.value;
    state.input = [];
    regenerate(false);
  });
  targetEl.addEventListener("change", function () {
    var v = parseInt(targetEl.value, 10);
    if (!isNaN(v)) state.target = Math.max(1, Math.min(99, v));
    targetEl.value = state.target;
    regenerate(true);
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.code === "Space" && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault(); togglePlay();
    } else if (e.key === "ArrowRight") {
      e.preventDefault(); stop();
      if (state.idx < state.steps.length - 1) { state.idx++; render(); }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault(); stop();
      if (state.idx > 0) { state.idx--; render(); }
    } else if (e.key === "r" || e.key === "R") {
      stop(); state.idx = 0; render();
    }
  });

  tabsEl.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var ids = Object.keys(A.ALGORITHMS);
    var i = ids.indexOf(state.id);
    i = (i + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length;
    select(ids[i], false);
    var btn = tabsEl.querySelector('[data-algo="' + ids[i] + '"]');
    if (btn) btn.focus();
  });

  buildTabs();
  var initial = "bubble";
  try {
    var q = new URLSearchParams(window.location.search).get("algo");
    if (q && A.ALGORITHMS[q]) initial = q;
  } catch (e) { /* ignore */ }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    speedEl.value = "0.5"; speedOut.textContent = "0.5x";
  }
  select(initial, false);
})();
