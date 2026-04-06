import "./style.css";

/* Small, dependency-free quiz flow */

const quiz = {
  title: "Tennis Tomorrow Quiz",
  intro:
    "Five quick questions. Low pressure. The goal is to help you listen to your body and still keep the tennis dream alive for tomorrow.",
  questions: [
    {
      kicker: "Warm-up",
      prompt: "How are you feeling right now compared to after work when you felt sick?",
      answers: [
        { label: "Much better — back to normal energy", score: 2 },
        { label: "Better, but still a bit off", score: 1 },
        { label: "Still rough — I should probably rest", score: 0 },
        { label: "I’m not sure yet", score: 1 },
      ],
    },
    {
      kicker: "Recovery check",
      prompt:
        "What would help you feel most comfortable playing tomorrow (assuming you’re improving)?",
      answers: [
        { label: "An easy hit, lots of breaks, no pressure", score: 2 },
        { label: "Short session (30–45 min) and call it early", score: 2 },
        { label: "Later start time so I can rest more", score: 2 },
        { label: "I’d rather decide tomorrow morning", score: 1 },
      ],
    },
    {
      kicker: "Hydration & fuel",
      prompt: "Pick the best game plan for tonight so tomorrow feels doable.",
      answers: [
        { label: "Hydrate + light meal + early sleep", score: 2 },
        { label: "Hydrate + a nap + see how I feel", score: 1 },
        { label: "Take it easy and fully rest", score: 0 },
        { label: "I’ll wing it (respectfully)", score: 1 },
      ],
    },
    {
      kicker: "Tennis vibes",
      prompt: "If we keep it chill tomorrow, what sounds most fun?",
      answers: [
        { label: "Mini-rally challenge (no running)", score: 2 },
        { label: "Serve + gentle returns only", score: 2 },
        { label: "Doubles energy (less court coverage)", score: 2 },
        { label: "Honestly… cheering from the sidelines", score: 0 },
      ],
    },
    {
      kicker: "The dare",
      prompt:
        "Be honest: if you wake up feeling okay tomorrow, are you in for tennis?",
      answers: [
        { label: "Yes — I’m down (keep it light)", score: 3 },
        { label: "Yes, but only if we can stop anytime", score: 3 },
        { label: "Maybe — ask me after lunch", score: 2 },
        { label: "No — I need more recovery time", score: 0 },
      ],
    },
  ],
};

const state = {
  idx: -1, // -1 intro, 0..4 questions, 5 final
  score: 0,
  picks: [],
  orbitAngle: 0,
  orbitRaf: null,
  restBtnHome: null,
  brandText: null,
};

const cardEl = document.getElementById("card");
const progressEl = document.getElementById("progress");
const brandEl = document.getElementById("brand");
const topHeaderEl = document.getElementById("topHeader");

if (brandEl) state.brandText = brandEl.textContent ?? "Do you dare?";

function setProgress() {
  if (state.idx < 0) {
    progressEl.textContent = "";
    return;
  }
  if (state.idx >= quiz.questions.length) {
    progressEl.textContent = "";
    return;
  }
  progressEl.textContent = `Question ${state.idx + 1} of ${quiz.questions.length}`;
}

function showHeader(show) {
  if (!topHeaderEl) return;
  topHeaderEl.style.display = show ? "" : "none";
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function")
      node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}

function clearOrbit() {
  if (state.orbitRaf) cancelAnimationFrame(state.orbitRaf);
  state.orbitRaf = null;

  const restBtn = document.getElementById("restBtn");
  if (restBtn) {
    restBtn.classList.remove("freeOrbitBtn");
    restBtn.style.left = "";
    restBtn.style.top = "";
  }

  // If we moved the button to <body>, put it back.
  if (state.restBtnHome?.btn && state.restBtnHome?.parent) {
    const { btn, parent, nextSibling } = state.restBtnHome;
    if (btn.isConnected) {
      if (nextSibling && nextSibling.parentNode === parent) parent.insertBefore(btn, nextSibling);
      else parent.appendChild(btn);
    }
  }
  state.restBtnHome = null;
}

function renderIntro() {
  clearOrbit();
  showHeader(true);
  if (brandEl) {
    brandEl.style.visibility = "";
    brandEl.textContent = state.brandText ?? "Do you dare?";
  }
  state.idx = -1;
  setProgress();

  const inner = el("div", { class: "cardInner" }, [
    el("div", { class: "kicker", text: "friendly persuasion protocol" }),
    el("h1", { text: quiz.title }),
    el("p", { class: "sub", text: quiz.intro }),
    el("div", { class: "pill" }, [
      el("span", { text: "Tip:" }),
      el("strong", { text: " keep it chill + listen to your body" }),
    ]),
    el("div", { class: "btnRow" }, [
      el("button", {
        class: "primary",
        text: "Start the quiz",
        onclick: () => goTo(0),
      }),
      el("button", {
        class: "ghost",
        text: "Skip to the final choice",
        onclick: () => goTo(quiz.questions.length),
      }),
    ]),
  ]);

  cardEl.replaceChildren(inner);
}

function renderQuestion(q, idx) {
  clearOrbit();
  showHeader(true);
  if (brandEl) {
    brandEl.style.visibility = "";
    brandEl.textContent = state.brandText ?? "Do you dare?";
  }
  state.idx = idx;
  setProgress();

  const answers = el(
    "div",
    { class: "answers", role: "list" },
    q.answers.map((a) =>
      el("button", {
        role: "listitem",
        text: a.label,
        onclick: () => {
          state.score += a.score;
          goTo(idx + 1);
        },
      }),
    ),
  );

  const inner = el("div", { class: "cardInner" }, [
    el("div", { class: "kicker", text: q.kicker }),
    el("h1", { text: q.prompt }),
    el("p", {
      class: "sub",
      text:
        idx === 0
          ? "No guilt — today was a write-off because you felt sick after work. This is just to see what tomorrow could look like."
          : "Pick whatever feels true.",
    }),
    answers,
  ]);

  const footer = el("div", { class: "footer" }, [
    el("div", { class: "small", text: "You can always tap Back to adjust." }),
    el("div", { class: "btnRow" }, [
      el("button", {
        class: "ghost",
        text: "Back",
        onclick: () => goTo(Math.max(-1, idx - 1)),
      }),
    ]),
  ]);

  cardEl.replaceChildren(inner, footer);
}

function recommendationFromScore(score) {
  // Max score: 2+2+2+2+3 = 11
  if (score >= 9)
    return { tone: "green", text: "You’re trending better. Easy tennis tomorrow?" };
  if (score >= 6)
    return {
      tone: "yellow",
      text: "Tennis tomorrow could work… if we keep it very light.",
    };
  return {
    tone: "red",
    text: "Rest might be the move. But you can decide tomorrow morning.",
  };
}

function renderFinal() {
  state.idx = quiz.questions.length;
  setProgress();
  clearOrbit();
  showHeader(false);

  const inner = el("div", { class: "cardInner" }, [
    el("h1", {
      text: "I dare you to play tennis tomorrow! If you’re scared of getting smoked, click on take more rest.",
    }),
    // Keep the tennis choice in-flow; the rest choice will orbit the viewport.
    el("div", { class: "btnRow" }, [
      el("button", {
        id: "tennisBtn",
        class: "primary",
        text: "Yeah I am down for tennis tomorrow",
        onclick: () => showResult("tennis"),
      }),
    ]),
    // Rest button starts here, then we move it to <body> for free-orbit.
    el("button", {
      id: "restBtn",
      text: "take more rest",
      onclick: () => showResult("rest"),
    }),
  ]);

  const footer = el("div", { class: "footer" }, [
    el("div", { class: "small", text: `Quiz score: ${state.score} / 11` }),
    el("div", { class: "btnRow" }, [
      el("button", { class: "ghost", text: "Restart", onclick: reset }),
      el("button", {
        class: "ghost",
        text: "Back",
        onclick: () => goTo(quiz.questions.length - 1),
      }),
    ]),
  ]);

  cardEl.replaceChildren(inner, footer);
  startOrbit();
}

function showResult(choice) {
  clearOrbit();
  if (choice === "tennis") {
    showCelebration();
    return;
  }

  const msg = "You're scared of getting smoked, what a shame!";

  // If they pick "take more rest", make it extra clean (per request).
  showHeader(choice !== "rest");

  const content = [];
  content.push(el("h1", { text: msg }));
  if (choice !== "rest") {
    content.push(
      el("p", {
        class: "sub",
        text: "I’ll bring water and we’ll keep it light.",
      }),
    );
  }
  content.push(
    el("div", { class: "btnRow" }, [
      el("button", { class: "primary", text: "Restart quiz", onclick: reset }),
      el("button", {
        class: "ghost",
        text: "Back to final choice",
        onclick: () => goTo(quiz.questions.length),
      }),
    ]),
  );

  const inner = el("div", { class: "cardInner" }, content);

  cardEl.replaceChildren(inner);
  progressEl.textContent = "";
}

function showCelebration() {
  clearOrbit();
  showHeader(false);
  progressEl.textContent = "";

  const celebrationText = "I’m going to looooooove seeing you run like a MF";

  const confetti = el("div", { class: "confetti", "aria-hidden": "true" }, []);
  for (let i = 0; i < 42; i++) {
    const piece = el("i", {
      class: "confettiPiece",
      style: `--x:${Math.random().toFixed(4)};--d:${(700 + Math.random() * 1100).toFixed(0)}ms;--h:${(14 + Math.random() * 22).toFixed(0)}px;--r:${(Math.random() * 360).toFixed(0)}deg;`,
    });
    confetti.appendChild(piece);
  }

  const inner = el("div", { class: "cardInner" }, [
    confetti,
    el("h1", { text: "Let’s gooooo." }),
    el("p", { class: "sub", text: celebrationText }),
    el("div", { class: "btnRow" }, [
      el("button", { class: "primary", text: "Restart quiz", onclick: reset }),
      el("button", {
        class: "ghost",
        text: "Back to final choice",
        onclick: () => goTo(quiz.questions.length),
      }),
    ]),
  ]);

  cardEl.replaceChildren(inner);
}

function startOrbit() {
  const restBtn = document.getElementById("restBtn");
  if (!restBtn) return;

  // Let it roam the whole viewport. We must detach it from the transformed
  // orbit container; otherwise `position: fixed` is not viewport-fixed.
  if (!state.restBtnHome) {
    state.restBtnHome = {
      btn: restBtn,
      parent: restBtn.parentElement,
      nextSibling: restBtn.nextElementSibling,
    };
    document.body.appendChild(restBtn);
  }

  restBtn.classList.add("freeOrbitBtn");
  restBtn.setAttribute("aria-label", "take more rest");

  let lastTs = performance.now();
  const speedRadPerSec = 0.65; // slower orbit speed

  const tick = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Keep the button fully on-screen (approx; good enough for this UI).
    const marginX = Math.min(140, Math.max(84, w * 0.14));
    const marginY = Math.min(180, Math.max(110, h * 0.18));

    // Elliptical orbit across the screen.
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.max(40, cx - marginX);
    const ry = Math.max(40, cy - marginY);

    state.orbitAngle = (state.orbitAngle + speedRadPerSec * dt) % (Math.PI * 2);
    const x = cx + Math.cos(state.orbitAngle) * rx;
    const y = cy + Math.sin(state.orbitAngle) * ry;

    restBtn.style.left = `${x}px`;
    restBtn.style.top = `${y}px`;

    state.orbitRaf = requestAnimationFrame(tick);
  };

  state.orbitRaf = requestAnimationFrame(tick);
}

function goTo(nextIdx) {
  if (nextIdx < 0) {
    renderIntro();
    return;
  }
  if (nextIdx >= quiz.questions.length) {
    renderFinal();
    return;
  }
  renderQuestion(quiz.questions[nextIdx], nextIdx);
}

function reset() {
  clearOrbit();
  state.idx = -1;
  state.score = 0;
  state.picks = [];
  state.orbitAngle = 0;
  renderIntro();
}

reset();

