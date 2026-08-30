/* ============================================================
   Meru-Prastara — script.js
   Vanilla JS. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Core math ---------- */
  function buildTriangle(rows) {
    // Returns array of arrays of BigInt, row i has i+1 entries.
    const t = [];
    for (let n = 0; n < rows; n++) {
      const row = new Array(n + 1);
      row[0] = 1n;
      row[n] = 1n;
      for (let k = 1; k < n; k++) {
        row[k] = t[n - 1][k - 1] + t[n - 1][k];
      }
      t.push(row);
    }
    return t;
  }

  function binom(n, k) {
    if (k < 0 || k > n) return 0n;
    const t = buildTriangle(n + 1);
    return t[n][k];
  }

  /* ---------- Theme toggle ---------- */
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("meru-theme");
  if (savedTheme) html.setAttribute("data-theme", savedTheme);
  themeToggle.addEventListener("click", () => {
    const current = html.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    if (next === "dark") html.removeAttribute("data-theme");
    else html.setAttribute("data-theme", "light");
    localStorage.setItem("meru-theme", next);
  });

  /* ---------- Generic triangle renderer ---------- */
  function renderTriangle(container, rows, opts) {
    opts = opts || {};
    container.innerHTML = "";
    const data = buildTriangle(rows);
    const maxVal = opts.heatmap ? Number(data[rows - 1][Math.floor((rows - 1) / 2)]) : null;

    data.forEach((row, n) => {
      const rowEl = document.createElement("div");
      rowEl.className = "t-row";
      row.forEach((val, k) => {
        const cell = document.createElement("div");
        cell.className = "t-cell";
        cell.dataset.n = n;
        cell.dataset.k = k;
        cell.textContent = val.toString();
        if (opts.interactive) cell.classList.add("interactive");
        if (opts.animate) {
          cell.classList.add("fade-in");
          cell.style.animationDelay = (n * 0.05 + k * 0.02) + "s";
        }
        if (opts.heatmap) {
          const intensity = Math.min(1, Math.log(Number(val) + 1) / Math.log(maxVal + 1));
          cell.style.background = heatColor(intensity);
          cell.style.borderColor = "transparent";
          cell.style.color = intensity > 0.55 ? "#1A1204" : "var(--text)";
        }
        if (opts.patternFn && opts.patternFn(n, k, row.length, rows)) {
          cell.classList.add("hi-pattern");
        }
        if (opts.onHover) cell.addEventListener("mouseenter", () => opts.onHover(n, k, container, data));
        if (opts.onLeave) cell.addEventListener("mouseleave", () => opts.onLeave(n, k, container, data));
        if (opts.onClick) cell.addEventListener("click", () => opts.onClick(n, k, container, data));
        rowEl.appendChild(cell);
      });
      container.appendChild(rowEl);
    });
    return data;
  }

  function heatColor(t) {
    // interpolate deep navy -> saffron -> gold
    const stops = [
      [16, 24, 46],
      [243, 153, 59],
      [212, 175, 55],
    ];
    let seg = t * (stops.length - 1);
    let i = Math.min(stops.length - 2, Math.floor(seg));
    let f = seg - i;
    const c1 = stops[i], c2 = stops[i + 1];
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * f);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * f);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * f);
    return `rgb(${r},${g},${b})`;
  }

  function clearHighlights(container) {
    container.querySelectorAll(".t-cell").forEach((c) => {
      c.classList.remove("hi-parent", "hi-child");
    });
  }

  function cellAt(container, n, k) {
    return container.querySelector(`.t-cell[data-n="${n}"][data-k="${k}"]`);
  }

  /* ============================================================
     HERO — animated mountain
     ============================================================ */
  (function heroMeru() {
    const el = document.getElementById("heroMeru");
    const rows = buildTriangle(7);
    rows.forEach((row, n) => {
      const rowEl = document.createElement("div");
      rowEl.className = "m-row";
      rowEl.style.animationDelay = (n * 0.12) + "s";
      row.forEach((val) => {
        const cell = document.createElement("div");
        cell.className = "m-cell";
        cell.textContent = val.toString();
        rowEl.appendChild(cell);
      });
      el.appendChild(rowEl);
    });
  })();

  /* ============================================================
     SECTION: Interactive Meru-Prastara (#explore)
     ============================================================ */
  (function explore() {
    const slider = document.getElementById("rowSlider");
    const rowCountLabel = document.getElementById("rowCount");
    const container = document.getElementById("mainTriangle");
    const animateBtn = document.getElementById("animateBtn");
    const resetBtn = document.getElementById("resetTriangleBtn");

    function draw(animate) {
      const rows = parseInt(slider.value, 10);
      rowCountLabel.textContent = rows;
      renderTriangle(container, rows, {
        animate: animate,
        onHover: (n, k, c, data) => {
          clearHighlights(c);
          if (n === 0) return;
          const child = cellAt(c, n, k);
          child.classList.add("hi-child");
          if (k - 1 >= 0) {
            const p1 = cellAt(c, n - 1, k - 1);
            if (p1) p1.classList.add("hi-parent");
          }
          if (k <= n - 1) {
            const p2 = cellAt(c, n - 1, k);
            if (p2) p2.classList.add("hi-parent");
          }
        },
      });
    }

    slider.addEventListener("input", () => draw(false));
    animateBtn.addEventListener("click", () => draw(true));
    resetBtn.addEventListener("click", () => { slider.value = 8; draw(true); });

    draw(true);
  })();

  /* ============================================================
     SECTION: Meru vs Pascal (#vs-pascal)
     ============================================================ */
  (function vsPascal() {
    renderTriangle(document.getElementById("triMeru"), 6, {});
    renderTriangle(document.getElementById("triPascal"), 6, {});
  })();

  /* ============================================================
     SECTION: Recurrence Visualization (#recurrence)
     ============================================================ */
  (function recurrence() {
    const container = document.getElementById("recurTriangle");
    const example = document.getElementById("formulaExample");

    function draw() {
      renderTriangle(container, 8, {
        interactive: true,
        onClick: (n, k, c, data) => {
          clearHighlights(c);
          if (n === 0) return;
          const child = cellAt(c, n, k);
          child.classList.add("hi-child");
          let parts = [];
          if (k - 1 >= 0) {
            const p1 = cellAt(c, n - 1, k - 1);
            if (p1) { p1.classList.add("hi-parent"); parts.push(data[n - 1][k - 1].toString()); }
          }
          if (k <= n - 1) {
            const p2 = cellAt(c, n - 1, k);
            if (p2) { p2.classList.add("hi-parent"); parts.push(data[n - 1][k].toString()); }
          }
          example.textContent = parts.length === 2
            ? `e.g. ${parts[0]} + ${parts[1]} = ${data[n][k]}`
            : `Edge cell — always 1 (base case, no parents to sum)`;
        },
      });
    }
    draw();
  })();

  /* ============================================================
     SECTION: DP overlap example (#dp)
     ============================================================ */
  (function overlap() {
    const container = document.getElementById("overlapTriangle");
    renderTriangle(container, 6, {
      patternFn: (n, k) => (n === 4 && k === 2) || (n === 5 && k === 2) || (n === 5 && k === 3),
    });
  })();

  /* ============================================================
     SECTION: Recursion vs DP text trees (#recursion-vs-dp)
     ============================================================ */
  (function trees() {
    const recEl = document.getElementById("recursionTree");
    const dpEl = document.getElementById("dpTree");
    recEl.textContent =
`C(5,2)
├── C(4,1)
│   ├── C(3,0)
│   └── C(3,1)
│       ├── C(2,0)
│       └── C(2,1)
│           ├── C(1,0)
│           └── C(1,1)
└── C(4,2)
    ├── C(3,1)          ← recomputed from scratch
    │   ├── C(2,0)
    │   └── C(2,1)
    │       ├── C(1,0)
    │       └── C(1,1)
    └── C(3,2)
        ├── C(2,1)      ← recomputed again
        └── C(2,2)

11 calls just for this tiny example — grows as O(2ⁿ)`;

    dpEl.textContent =
`table[0] = [1]
table[1] = [1, 1]
table[2] = [1, 2, 1]
table[3] = [1, 3, 3, 1]
table[4] = [1, 4, 6, 4, 1]
table[5] = [1, 5,10,10, 5, 1]
              ↑
        C(5,2) = 10, read directly.
Each cell computed exactly once,
reused by every row below it.`;
  })();

  /* ============================================================
     SECTION: Memoization Demo (#memoization)
     ============================================================ */
  (function memoDemo() {
    const nSlider = document.getElementById("memoN");
    const kSlider = document.getElementById("memoK");
    const nVal = document.getElementById("memoNVal");
    const kVal = document.getElementById("memoKVal");
    const runBtn = document.getElementById("runMemoBtn");
    const noMemoEl = document.getElementById("noMemoCalls");
    const withMemoEl = document.getElementById("withMemoCalls");
    const resultEl = document.getElementById("memoResult");
    const speedupEl = document.getElementById("memoSpeedup");

    function clampK() {
      const n = parseInt(nSlider.value, 10);
      kSlider.max = n;
      if (parseInt(kSlider.value, 10) > n) kSlider.value = n;
    }

    function countNoMemo(n, k) {
      let calls = 0;
      function rec(n, k) {
        calls++;
        if (k === 0 || k === n) return 1n;
        return rec(n - 1, k - 1) + rec(n - 1, k);
      }
      const result = rec(n, k);
      return { calls, result };
    }

    function countWithMemo(n, k) {
      let calls = 0;
      const cache = new Map();
      function rec(n, k) {
        calls++;
        if (k === 0 || k === n) return 1n;
        const key = n + "," + k;
        if (cache.has(key)) return cache.get(key);
        const val = rec(n - 1, k - 1) + rec(n - 1, k);
        cache.set(key, val);
        return val;
      }
      const result = rec(n, k);
      return { calls, result };
    }

    function run() {
      const n = parseInt(nSlider.value, 10);
      const k = parseInt(kSlider.value, 10);
      nVal.textContent = n;
      kVal.textContent = k;

      // guard against runaway recursion for large n on the no-memo path
      const safeN = Math.min(n, 24);
      const noMemo = countNoMemo(safeN, Math.min(k, safeN));
      const withMemo = countWithMemo(n, k);

      noMemoEl.textContent = safeN < n ? noMemo.calls.toLocaleString() + "*" : noMemo.calls.toLocaleString();
      withMemoEl.textContent = withMemo.calls.toLocaleString();
      resultEl.textContent = withMemo.result.toString();
      const factor = noMemo.calls / withMemo.calls;
      speedupEl.textContent = (safeN < n ? "*capped at n=24 to stay responsive · " : "") +
        `≈${factor.toFixed(1)}× fewer calls with memoization`;
    }

    nSlider.addEventListener("input", () => { clampK(); nVal.textContent = nSlider.value; kVal.textContent = kSlider.value; });
    kSlider.addEventListener("input", () => { kVal.textContent = kSlider.value; });
    runBtn.addEventListener("click", run);
    clampK();
    run();
  })();

  /* ============================================================
     SECTION: Tabulation Demo (#tabulation)
     ============================================================ */
  (function tabDemo() {
    const container = document.getElementById("tabTriangle");
    const stepBtn = document.getElementById("tabStepBtn");
    const playBtn = document.getElementById("tabPlayBtn");
    const resetBtn = document.getElementById("tabResetBtn");
    const status = document.getElementById("tabStatus");
    const TOTAL_ROWS = 10;
    const fullData = buildTriangle(TOTAL_ROWS);
    let builtRows = 0;
    let playing = false;
    let timer = null;

    function draw() {
      container.innerHTML = "";
      for (let n = 0; n < builtRows; n++) {
        const rowEl = document.createElement("div");
        rowEl.className = "t-row";
        for (let k = 0; k <= n; k++) {
          const cell = document.createElement("div");
          cell.className = "t-cell";
          if (n === builtRows - 1) cell.classList.add("fade-in");
          cell.textContent = fullData[n][k].toString();
          rowEl.appendChild(cell);
        }
        container.appendChild(rowEl);
      }
      status.textContent = `Row ${builtRows} of ${TOTAL_ROWS}`;
      stepBtn.disabled = builtRows >= TOTAL_ROWS;
      if (builtRows >= TOTAL_ROWS) stopPlay();
    }

    function step() {
      if (builtRows < TOTAL_ROWS) {
        builtRows++;
        draw();
      }
    }

    function stopPlay() {
      playing = false;
      playBtn.textContent = "Play";
      if (timer) clearInterval(timer);
    }

    playBtn.addEventListener("click", () => {
      if (playing) { stopPlay(); return; }
      playing = true;
      playBtn.textContent = "Pause";
      timer = setInterval(() => {
        if (builtRows >= TOTAL_ROWS) { stopPlay(); return; }
        step();
      }, 600);
    });

    stepBtn.addEventListener("click", step);
    resetBtn.addEventListener("click", () => { stopPlay(); builtRows = 0; draw(); });

    draw();
  })();

  /* ============================================================
     SECTION: Binomial Calculator (#calculator)
     ============================================================ */
  (function calculator() {
    const nInput = document.getElementById("calcN");
    const kInput = document.getElementById("calcK");
    const btn = document.getElementById("calcBtn");
    const formulaEl = document.getElementById("calcFormula");
    const answerEl = document.getElementById("calcAnswer");
    const container = document.getElementById("calcTriangle");

    function run() {
      let n = Math.max(0, Math.min(20, parseInt(nInput.value, 10) || 0));
      let k = Math.max(0, Math.min(n, parseInt(kInput.value, 10) || 0));
      nInput.value = n;
      kInput.value = k;
      const data = renderTriangle(container, n + 1, {});
      const target = cellAt(container, n, k);
      if (target) target.classList.add("hi-child");
      formulaEl.textContent = `C(${n}, ${k})`;
      answerEl.textContent = data[n][k].toString();
    }

    btn.addEventListener("click", run);
    nInput.addEventListener("change", run);
    kInput.addEventListener("change", run);
    run();
  })();

  /* ============================================================
     SECTION: Combinatorics Example (#combinatorics)
     ============================================================ */
  (function combo() {
    const nInput = document.getElementById("comboN");
    const kInput = document.getElementById("comboK");
    const btn = document.getElementById("comboBtn");
    const out = document.getElementById("comboOut");
    const answerMain = document.getElementById("comboAnswer");

    function run() {
      let n = Math.max(0, Math.min(20, parseInt(nInput.value, 10) || 0));
      let k = Math.max(0, Math.min(n, parseInt(kInput.value, 10) || 0));
      nInput.value = n; kInput.value = k;
      const result = binom(n, k);
      out.textContent = `C(${n},${k}) = ${result.toString()} teams`;
      if (n === 7 && k === 3) answerMain.textContent = result.toString();
    }
    btn.addEventListener("click", run);
  })();

  /* ============================================================
     SECTION: Pattern Explorer (#patterns)
     ============================================================ */
  (function patterns() {
    const container = document.getElementById("patternTriangle");
    const buttons = document.querySelectorAll(".pattern-btn");
    const explain = document.getElementById("patternExplain");
    const ROWS = 10;

    const explanations = {
      none: "Select a pattern above to see it highlighted and explained here.",
      sums: "Each row sums to a power of 2 — row n sums to 2ⁿ. This mirrors counting all possible subsets of an n-element set.",
      symmetry: "Every row reads the same forwards and backwards: C(n,k) = C(n,n−k). Choosing k items is the same as choosing which n−k to leave out.",
      diagonals: "The second diagonal (1, 2, 3, 4…) gives the natural numbers; the third diagonal gives triangular numbers — each a running sum of the previous diagonal.",
      fibonacci: "Summing entries along shallow upward diagonals reproduces the Fibonacci sequence: 1, 1, 2, 3, 5, 8…",
    };

    function patternFn(kind) {
      if (kind === "symmetry") {
        return (n, k, rowLen) => k === Math.floor((rowLen - 1) / 2) || k === Math.ceil((rowLen - 1) / 2);
      }
      if (kind === "diagonals") {
        return (n, k) => k === 1;
      }
      if (kind === "fibonacci") {
        // shallow diagonals: n - k = const highlight one representative set
        return (n, k) => (n - k) === 3 && k <= 4;
      }
      return () => false;
    }

    function draw(kind) {
      renderTriangle(container, ROWS, { patternFn: kind === "none" ? null : patternFn(kind) });
      explain.textContent = explanations[kind];
      if (kind === "sums") {
        // annotate row sums via title attribute + append sum badges
        container.querySelectorAll(".t-row").forEach((rowEl, n) => {
          const sum = Math.pow(2, n);
          const badge = document.createElement("span");
          badge.textContent = `Σ=${sum}`;
          badge.style.marginLeft = "10px";
          badge.style.alignSelf = "center";
          badge.style.fontFamily = "var(--font-mono)";
          badge.style.fontSize = "0.72rem";
          badge.style.color = "var(--slate)";
          rowEl.appendChild(badge);
        });
      }
    }

    buttons.forEach((b) => {
      b.addEventListener("click", () => {
        buttons.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        draw(b.dataset.pattern);
      });
    });

    draw("none");
  })();

  /* ============================================================
     SECTION: Heatmap Mode (#heatmap)
     ============================================================ */
  (function heatmap() {
    const slider = document.getElementById("heatRows");
    const label = document.getElementById("heatRowCount");
    const container = document.getElementById("heatTriangle");
    function draw() {
      const rows = parseInt(slider.value, 10);
      label.textContent = rows;
      renderTriangle(container, rows, { heatmap: true });
    }
    slider.addEventListener("input", draw);
    draw();
  })();

  /* ============================================================
     SECTION: Quiz (#quiz)
     ============================================================ */
  (function quiz() {
    const questions = [
      {
        q: "Who devised Meru-Prastāra, and roughly when?",
        options: ["Piṅgala, c. 200 BCE", "Halāyudha, 900 CE", "Aryabhata, 500 CE", "Brahmagupta, 628 CE"],
        correct: 0,
        explain: "Piṅgala described Meru-Prastāra in his Chandaḥśāstra around the 2nd century BCE to analyze poetic meter.",
      },
      {
        q: "What does 'Meru' refer to in Meru-Prastāra?",
        options: ["A river", "The mythical cosmic mountain", "A poet's name", "A unit of syllables"],
        correct: 1,
        explain: "Meru is the cosmic mountain of Indian cosmology — the triangle's stepped shape evokes its slopes.",
      },
      {
        q: "What is the recurrence rule for building the triangle?",
        options: [
          "Each cell equals the row number times the column number",
          "Each cell equals the sum of the two cells diagonally above it",
          "Each cell equals the product of its neighbors",
          "Each cell equals the previous cell plus one",
        ],
        correct: 1,
        explain: "C(n,k) = C(n−1,k−1) + C(n−1,k) — this single rule generates the entire triangle.",
      },
      {
        q: "Which historical figure recorded the explicit diagonal-sum construction rule?",
        options: ["Blaise Pascal", "Omar Khayyám", "Halāyudha", "Yang Hui"],
        correct: 2,
        explain: "Halāyudha's 10th-century commentary on Piṅgala's text spells out the diagonal-sum rule used to build the mountain.",
      },
      {
        q: "In modern combinatorics notation, what does the triangle's entry at row n, position k represent?",
        options: ["n × k", "n!/k", "C(n,k), the number of ways to choose k items from n", "The kth prime factor of n"],
        correct: 2,
        explain: "Every entry is a binomial coefficient C(n,k) — the count of size-k subsets of an n-element set.",
      },
      {
        q: "Why is naive recursive computation of C(n,k) inefficient?",
        options: [
          "It uses too much memory for small n",
          "It recomputes the same overlapping subproblems many times",
          "It only works for even n",
          "It cannot compute k = 0",
        ],
        correct: 1,
        explain: "Without caching, the same (n,k) subproblem is solved again and again — the call count grows exponentially.",
      },
      {
        q: "What is the key difference between memoization and tabulation?",
        options: [
          "Memoization is bottom-up; tabulation is top-down",
          "Memoization is top-down with a cache; tabulation is bottom-up, filling a table in order",
          "They are unrelated techniques",
          "Tabulation only works on triangles, memoization only on graphs",
        ],
        correct: 1,
        explain: "Memoization caches results as recursive calls occur (top-down); tabulation builds the table iteratively from the base case upward (bottom-up) — Piṅgala's original method.",
      },
      {
        q: "What is the time complexity of building the full triangle up to row n via tabulation?",
        options: ["O(log n)", "O(n)", "O(n²)", "O(2ⁿ)"],
        correct: 2,
        explain: "There are O(n²) cells total, and each is computed in O(1) time from two already-known cells, giving O(n²) overall.",
      },
    ];

    let current = 0;
    let score = 0;
    let answered = false;

    const qEl = document.getElementById("quizQuestion");
    const optsEl = document.getElementById("quizOptions");
    const feedbackEl = document.getElementById("quizFeedback");
    const nextBtn = document.getElementById("quizNextBtn");
    const scoreEl = document.getElementById("quizScore");
    const progressText = document.getElementById("quizProgressText");
    const progressFill = document.getElementById("quizProgressFill");

    function render() {
      const item = questions[current];
      answered = false;
      qEl.textContent = item.q;
      optsEl.innerHTML = "";
      feedbackEl.textContent = "";
      nextBtn.disabled = true;
      progressText.textContent = `Question ${current + 1} of ${questions.length}`;
      progressFill.style.width = `${((current) / questions.length) * 100}%`;

      item.options.forEach((opt, idx) => {
        const b = document.createElement("button");
        b.className = "quiz-option";
        b.textContent = opt;
        b.addEventListener("click", () => selectAnswer(idx, b));
        optsEl.appendChild(b);
      });
    }

    function selectAnswer(idx, btnEl) {
      if (answered) return;
      answered = true;
      const item = questions[current];
      const allBtns = optsEl.querySelectorAll(".quiz-option");
      allBtns.forEach((b) => (b.disabled = true));

      if (idx === item.correct) {
        btnEl.classList.add("selected-correct");
        score++;
        feedbackEl.textContent = "Correct — " + item.explain;
      } else {
        btnEl.classList.add("selected-incorrect");
        allBtns[item.correct].classList.add("reveal-correct");
        feedbackEl.textContent = "Not quite — " + item.explain;
      }
      scoreEl.textContent = score;
      nextBtn.disabled = false;
      progressFill.style.width = `${((current + 1) / questions.length) * 100}%`;
    }

    let quizFinished = false;

    function showComplete() {
      quizFinished = true;
      qEl.textContent = `Quiz complete — you scored ${score} out of ${questions.length}.`;
      optsEl.innerHTML = "";
      feedbackEl.textContent = score === questions.length
        ? "Perfect score — the mountain has no secrets left."
        : "Scroll back up to review any section and try again any time.";
      nextBtn.textContent = "Restart quiz";
      nextBtn.disabled = false;
      progressText.textContent = "Complete";
      progressFill.style.width = "100%";
    }

    nextBtn.addEventListener("click", () => {
      if (quizFinished) {
        current = 0;
        score = 0;
        quizFinished = false;
        scoreEl.textContent = 0;
        nextBtn.textContent = "Next";
        render();
        return;
      }
      current++;
      if (current >= questions.length) {
        showComplete();
        return;
      }
      render();
    });

    render();
  })();

  /* ============================================================
     SECTION: Challenge — fill missing values (#challenge)
     ============================================================ */
  (function challenge() {
    const container = document.getElementById("challengeTriangle");
    const newBtn = document.getElementById("challengeNewBtn");
    const checkBtn = document.getElementById("challengeCheckBtn");
    const status = document.getElementById("challengeStatus");
    const ROWS = 7;

    let data = null;
    let blanks = [];

    function newPuzzle() {
      data = buildTriangle(ROWS);
      blanks = [];
      container.innerHTML = "";
      status.textContent = "";

      // pick ~5 interior blanks (not edges, since edges are always 1)
      const candidates = [];
      for (let n = 2; n < ROWS; n++) {
        for (let k = 1; k < n; k++) candidates.push([n, k]);
      }
      candidates.sort(() => Math.random() - 0.5);
      blanks = candidates.slice(0, 5);

      data.forEach((row, n) => {
        const rowEl = document.createElement("div");
        rowEl.className = "t-row";
        row.forEach((val, k) => {
          const cell = document.createElement("div");
          cell.className = "t-cell";
          const isBlank = blanks.some(([bn, bk]) => bn === n && bk === k);
          if (isBlank) {
            cell.classList.add("blank");
            const input = document.createElement("input");
            input.type = "text";
            input.inputMode = "numeric";
            input.setAttribute("aria-label", `Missing value at row ${n}, position ${k}`);
            cell.appendChild(input);
          } else {
            cell.textContent = val.toString();
          }
          rowEl.appendChild(cell);
        });
        container.appendChild(rowEl);
      });
    }

    function check() {
      let correct = 0;
      blanks.forEach(([n, k]) => {
        const cell = cellAt(container, n, k);
        const input = cell.querySelector("input");
        const expected = data[n][k].toString();
        const given = (input.value || "").trim();
        cell.classList.remove("correct", "incorrect");
        if (given === expected) {
          cell.classList.add("correct");
          correct++;
        } else {
          cell.classList.add("incorrect");
        }
      });
      status.textContent = `${correct} / ${blanks.length} correct`;
    }

    newBtn.addEventListener("click", newPuzzle);
    checkBtn.addEventListener("click", check);
    newPuzzle();
  })();

})();
