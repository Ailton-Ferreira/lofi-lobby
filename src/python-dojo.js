import "./python-dojo.css";

// "python dojo": a tiny course that opens when you sit at a cabin PC.
// Real Python, run by Pyodide (the official CPython compiled to WebAssembly).
// Single-player: progress lives in this browser's localStorage.
//
// Pyodide is pinned and loaded from jsDelivr on first use; the game still
// works without it — the panel just reports that Python could not start.

const PYODIDE_VERSION = "0.26.4";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`;
const SAVE_KEY = "python-dojo";

const LEVELS = [
  {
    title: "hello, python",
    blurb: "print() writes text to the screen. Text goes between quotes.",
    starter: '# greet the lobby\nprint("...")\n',
    expected: "Hello, Lofi Lobby!",
    hint: 'print("Hello, Lofi Lobby!")',
  },
  {
    title: "variables",
    blurb: "A variable stores a value. Change score to 100 and print it.",
    starter: "score = 0  # TODO: make it 100\nprint(score)\n",
    expected: "100",
    hint: "score = 100\nprint(score)",
  },
  {
    title: "math",
    blurb: "Python does the math for you: + - * / and ** (power).",
    starter: "# TODO: print the result of 17 * 23\nprint(0)\n",
    expected: "391",
    hint: "print(17 * 23)",
  },
  {
    title: "strings",
    blurb: 'Strings join with +. Fix the order so it prints "Ada Lovelace".',
    starter: 'first = "Ada"\nlast = "Lovelace"\nprint(last + " " + first)  # TODO: swap the order\n',
    expected: "Ada Lovelace",
    hint: 'first = "Ada"\nlast = "Lovelace"\nprint(first + " " + last)',
  },
  {
    title: "types",
    blurb: "type() tells you what kind of value something is.",
    starter: "x = 3.14\n# TODO: print the type of x\nprint(0)\n",
    expected: "<class 'float'>",
    hint: "x = 3.14\nprint(type(x))",
  },
  {
    title: "booleans",
    blurb: "Comparisons (== != > < >= <=) make True or False; and/or combine them.",
    starter: '# TODO: print whether 10 > 5 and 3 == 3\nprint("...")\n',
    expected: "True",
    hint: "print(10 > 5 and 3 == 3)",
  },
  {
    title: "if / else",
    blurb: "if runs code only when a condition is true; else covers the rest.",
    starter: 'temperature = 35\n# TODO: print "hot" if temperature >= 30, else "mild"\nprint("...")\n',
    expected: "hot",
    hint: 'temperature = 35\nif temperature >= 30:\n    print("hot")\nelse:\n    print("mild")',
  },
  {
    title: "if / elif / else",
    blurb: "elif chains more conditions. First true one wins.",
    starter: 'score = 87\n# TODO: print "A" for 90+, "B" for 80+, else "C"\nprint("...")\n',
    expected: "B",
    hint: 'score = 87\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")',
  },
  {
    title: "for range",
    blurb: "for repeats a block for each item. range(1, 6) counts 1 to 5.",
    starter: "# TODO: print the numbers 1 to 5, one per line\n",
    expected: "1\n2\n3\n4\n5",
    hint: "for n in range(1, 6):\n    print(n)",
  },
  {
    title: "for over a list",
    blurb: "for also walks through lists, one item at a time.",
    starter: 'colors = ["red", "green", "blue"]\n# TODO: print each color on its own line\n',
    expected: "red\ngreen\nblue",
    hint: 'colors = ["red", "green", "blue"]\nfor c in colors:\n    print(c)',
  },
  {
    title: "range steps",
    blurb: "range(start, stop, step) can skip numbers.",
    starter: "# TODO: print the even numbers 2, 4, 6, 8\n",
    expected: "2\n4\n6\n8",
    hint: "for n in range(2, 10, 2):\n    print(n)",
  },
  {
    title: "while loops",
    blurb: "while repeats while a condition stays true. Change the variable or it never ends!",
    starter: 'n = 3\n# TODO: while n > 0, print n and count down; then print "go!"\n',
    expected: "3\n2\n1\ngo!",
    hint: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("go!")',
  },
  {
    title: "functions",
    blurb: "def names a reusable block. It returns a value with return.",
    starter: "# TODO: define triple(x) that returns x * 3, then print triple(14)\n",
    expected: "42",
    hint: "def triple(x):\n    return x * 3\n\nprint(triple(14))",
  },
  {
    title: "two arguments",
    blurb: "Functions can take more than one argument, separated by commas.",
    starter: "# TODO: define add(a, b) returning a + b, then print add(20, 22)\n",
    expected: "42",
    hint: "def add(a, b):\n    return a + b\n\nprint(add(20, 22))",
  },
  {
    title: "f-strings",
    blurb: 'An f-string puts variables inside text: f"Hi {name}!"',
    starter: 'name = "Lua"\nage = 16\n# TODO: print "Lua is 16 years old" using an f-string\nprint("...")\n',
    expected: "Lua is 16 years old",
    hint: 'name = "Lua"\nage = 16\nprint(f"{name} is {age} years old")',
  },
  {
    title: "f-string math",
    blurb: "Inside an f-string you can do math and format: {price * 2:.2f}",
    starter: 'price = 19.99\n# TODO: print "Total: $39.98" with an f-string\nprint("...")\n',
    expected: "Total: $39.98",
    hint: 'price = 19.99\nprint(f"Total: ${price * 2:.2f}")',
  },
  {
    title: "indexing",
    blurb: "Lists are ordered. nums[0] is the first item, nums[-1] the last.",
    starter: "nums = [4, 8, 15, 16, 23, 42]\n# TODO: print the first plus the last number\nprint(0)\n",
    expected: "46",
    hint: "nums = [4, 8, 15, 16, 23, 42]\nprint(nums[0] + nums[-1])",
  },
  {
    title: "append",
    blurb: "append() adds an item to the end of a list.",
    starter: 'fruits = ["apple", "banana"]\n# TODO: add "cherry", then print the last fruit\nprint("...")\n',
    expected: "cherry",
    hint: 'fruits = ["apple", "banana"]\nfruits.append("cherry")\nprint(fruits[-1])',
  },
  {
    title: "dictionaries",
    blurb: 'A dict stores key: value pairs. Look values up with person["key"].',
    starter: 'person = {"name": "Ana", "age": 30}\n# TODO: print "Ana is 30" with an f-string\nprint("...")\n',
    expected: "Ana is 30",
    hint: "person = {\"name\": \"Ana\", \"age\": 30}\nprint(f'{person[\"name\"]} is {person[\"age\"]}')",
  },
  {
    title: "string methods",
    blurb: "strip() removes spaces on the ends; upper() shouts.",
    starter: 'msg = "  hello world  "\n# TODO: print it stripped and uppercase\nprint("...")\n',
    expected: "HELLO WORLD",
    hint: 'msg = "  hello world  "\nprint(msg.strip().upper())',
  },
];

function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (p && Array.isArray(p.done)) return { done: p.done.slice(0, LEVELS.length), level: Math.min(p.level | 0, LEVELS.length - 1) };
  } catch {}
  return { done: LEVELS.map(() => false), level: 0 };
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  if (tag === "button") el.type = "button";
  return el;
}

export function createPythonDojo({ isActive, isOverlayBlocked, standUp }) {
  let pyodide = null;
  let pyodideLoading = null;
  let progress = loadProgress();
  let level = Math.min(progress.level, LEVELS.length - 1);

  const root = element("section", "glass dojo");
  root.id = "dojo";
  root.hidden = true;
  root.setAttribute("aria-labelledby", "dojo-title");
  root.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target.closest("button")) e.stopPropagation();
  });

  const header = element("header");
  const title = element("h2", "", "python dojo");
  title.id = "dojo-title";
  const levelLabel = element("span", "level", "");
  const up = element("button", "stand", "stand up");
  const key = element("kbd", "", "E");
  key.setAttribute("aria-hidden", "true");
  up.append(key);
  up.setAttribute("aria-keyshortcuts", "E");
  up.onclick = () => { up.blur(); standUp(); };
  header.append(title, levelLabel, up);

  const lesson = element("p", "lesson");
  const dots = element("div", "dots");
  dots.setAttribute("role", "tablist");
  dots.setAttribute("aria-label", "levels");

  const editor = element("textarea", "code");
  editor.spellcheck = false;
  editor.setAttribute("aria-label", "python code");
  editor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      run();
    }
  });

  const output = element("pre", "out");
  output.setAttribute("aria-live", "polite");

  const footer = element("footer");
  const status = element("span", "status", "");
  const hintBtn = element("button", "hint", "hint");
  hintBtn.onclick = () => {
    hintBtn.blur();
    editor.value = LEVELS[level].hint + "\n";
    editor.focus();
  };
  const resetBtn = element("button", "reset", "reset");
  resetBtn.onclick = () => { resetBtn.blur(); editor.value = LEVELS[level].starter; };
  const runBtn = element("button", "run", "run  ctrl+enter");
  runBtn.onclick = () => { runBtn.blur(); run(); };
  footer.append(status, hintBtn, resetBtn, runBtn);

  root.append(header, lesson, dots, editor, output, footer);
  document.body.append(root);

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch {}
  }

  function showLevel(i) {
    level = i;
    progress.level = i;
    save();
    const l = LEVELS[i];
    lesson.textContent = l.blurb;
    editor.value = l.starter;
    output.textContent = "";
    status.textContent = "";
    levelLabel.textContent = `level ${i + 1}/${LEVELS.length}`;
    dots.replaceChildren(...LEVELS.map((_, j) => {
      const b = element("button", `dot${progress.done[j] ? " done" : ""}${j === i ? " here" : ""}${j > i && !progress.done[j - 1] ? " locked" : ""}`);
      b.type = "button";
      b.disabled = j > i && !progress.done[j - 1];
      b.setAttribute("aria-label", `level ${j + 1}${progress.done[j] ? ", done" : ""}`);
      b.title = LEVELS[j].title;
      b.onclick = () => { b.blur(); if (!b.disabled) showLevel(j); };
      return b;
    }));
  }

  async function ensurePyodide() {
    if (pyodide) return pyodide;
    if (!pyodideLoading) {
      status.textContent = "starting python… (first run downloads it)";
      pyodideLoading = (async () => {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = PYODIDE_URL;
          s.onload = resolve;
          s.onerror = () => reject(new Error("could not load pyodide"));
          document.head.append(s);
        });
        // global loadPyodide comes from the script above
        return globalThis.loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/` });
      })();
    }
    try {
      pyodide = await pyodideLoading;
    } catch (e) {
      pyodideLoading = null;
      throw e;
    }
    return pyodide;
  }

  let running = false;
  async function run() {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    const l = LEVELS[level];
    output.textContent = "";
    status.textContent = "running…";
    try {
      const py = await ensurePyodide();
      let out = "";
      let err = "";
      py.setStdout({ batched: (t) => (out += t) });
      py.setStderr({ batched: (t) => (err += t) });
      await py.runPythonAsync(editor.value);
      const got = out.replace(/\n+$/, "");
      const want = l.expected.replace(/\n+$/, "");
      if (got === want) {
        status.textContent = "correct! nice.";
        status.classList.add("ok");
        if (!progress.done[level]) {
          progress.done[level] = true;
          save();
        }
        // refresh dots in place
        [...dots.children].forEach((d, j) => {
          d.classList.toggle("done", !!progress.done[j]);
          if (j === level + 1 && !progress.done[j]) d.disabled = false;
        });
      } else {
        status.textContent = err ? "python raised an error ↓" : "not quite — check the output ↓";
        status.classList.remove("ok");
      }
      output.textContent = (err ? err + "\n" : "") + (out ? `→ ${out}` : "(no output)") +
        (!err && got !== want ? `\n\nexpected:\n${want}` : "");
    } catch (e) {
      status.textContent = "couldn't run python";
      status.classList.remove("ok");
      output.textContent = String(e?.message || e);
    } finally {
      running = false;
      runBtn.disabled = false;
    }
  }

  showLevel(level);

  let wasHidden = true;
  return {
    update() {
      const show = isActive() && !isOverlayBlocked();
      if (root.hidden === show) root.hidden = !show;
      if (show && wasHidden) editor.focus();
      wasHidden = root.hidden;
    },
  };
}
