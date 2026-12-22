"use strict";
const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
};
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------------- 1. Snake ---------------- */
(() => {
  const cv = $("snake-canvas"), ctx = cv.getContext("2d");
  const N = 20, cell = cv.width / N;
  let snake, dir, queue, food, score, timer = null, best = +(store.get("snake-best") || 0);
  $("snake-best").textContent = best;
  function placeFood() {
    do { food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
    while (snake.some((s) => s.x === food.x && s.y === food.y));
  }
  function draw() {
    ctx.fillStyle = "#09111a"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "rgba(120,153,255,.07)";
    for (let i = 1; i < N; i++) { ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, cv.height); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(cv.width, i * cell); ctx.stroke(); }
    ctx.fillStyle = "#6ce5dc";
    ctx.beginPath(); ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2); ctx.fill();
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#a7f3ec" : `hsl(${174 - i * 2},70%,${58 - Math.min(i, 20)}%)`;
      const p = i === 0 ? 1 : 2;
      ctx.beginPath(); ctx.roundRect(s.x * cell + p, s.y * cell + p, cell - p * 2, cell - p * 2, 5); ctx.fill();
    });
  }
  function reset() {
    clearInterval(timer); timer = null;
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 }; queue = []; score = 0;
    $("snake-score").textContent = 0; $("snake-status").textContent = "Press Start";
    $("snake-start").textContent = "Start";
    placeFood(); draw();
  }
  function step() {
    if (queue.length) { const d = queue.shift(); if (!(d.x === -dir.x && d.y === -dir.y)) dir = d; }
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || snake.some((s) => s.x === head.x && s.y === head.y)) {
      clearInterval(timer); timer = null;
      $("snake-status").textContent = "Game over! Score " + score;
      $("snake-start").textContent = "Play again";
      if (score > best) { best = score; store.set("snake-best", best); $("snake-best").textContent = best; }
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10; $("snake-score").textContent = score; placeFood();
      clearInterval(timer); timer = setInterval(step, Math.max(70, 150 - score / 2));
    } else snake.pop();
    draw();
  }
  function setDir(x, y) { if (timer && queue.length < 3) queue.push({ x, y }); }
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  document.querySelectorAll("[data-sdir]").forEach((b) =>
    b.addEventListener("click", () => { const d = dirs[b.dataset.sdir]; setDir(d[0], d[1]); cv.focus({ preventScroll: true }); }));
  document.addEventListener("keydown", (e) => {
    const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const d = map[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d && timer && document.activeElement.tagName !== "INPUT") { e.preventDefault(); setDir(dirs[d][0], dirs[d][1]); }
  });
  let tx = 0, ty = 0;
  cv.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  cv.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) setDir(Math.sign(dx), 0); else setDir(0, Math.sign(dy));
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: false });
  $("snake-start").addEventListener("click", () => {
    if (timer) { clearInterval(timer); timer = null; $("snake-status").textContent = "Paused"; $("snake-start").textContent = "Resume"; return; }
    if ($("snake-status").textContent.startsWith("Game over")) reset();
    timer = setInterval(step, Math.max(70, 150 - score / 2));
    $("snake-status").textContent = "Playing…"; $("snake-start").textContent = "Pause"; cv.focus({ preventScroll: true });
  });
  $("snake-reset").addEventListener("click", reset);
  reset();
})();

/* ---------------- 2. Breakout ---------------- */
(() => {
  const cv = $("breakout-canvas"), ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height, ROWS = 5, COLS = 8;
  const bw = (W - 40) / COLS, bh = 18;
  const colors = ["#6ce5dc", "#7899ff", "#a78bfa", "#f2a65a", "#ff7b93"];
  let bricks, paddle, ball, score, lives, raf = null, running = false;
  function reset() {
    cancelAnimationFrame(raf); raf = null; running = false;
    bricks = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
      bricks.push({ x: 20 + c * bw, y: 44 + r * (bh + 6), alive: true, color: colors[r] });
    paddle = { w: 84, h: 12, x: W / 2 - 42 };
    ball = { x: W / 2, y: H - 60, vx: 3.2, vy: -3.6, r: 7 };
    score = 0; lives = 3;
    $("breakout-score").textContent = 0; $("breakout-lives").textContent = 3;
    $("breakout-status").textContent = "Press Start"; $("breakout-start").textContent = "Start";
    draw();
  }
  function draw() {
    ctx.fillStyle = "#09111a"; ctx.fillRect(0, 0, W, H);
    bricks.forEach((b) => { if (!b.alive) return; ctx.fillStyle = b.color; ctx.beginPath(); ctx.roundRect(b.x + 2, b.y, bw - 4, bh, 4); ctx.fill(); });
    ctx.fillStyle = "#f3f5f8"; ctx.beginPath(); ctx.roundRect(paddle.x, H - 26, paddle.w, paddle.h, 6); ctx.fill();
    ctx.fillStyle = "#6ce5dc"; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
  }
  function frame() {
    if (!running) return;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
    if (ball.y < ball.r) ball.vy = Math.abs(ball.vy);
    if (ball.vy > 0 && ball.y + ball.r >= H - 26 && ball.y < H - 10 && ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
      const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      const speed = Math.min(7, Math.hypot(ball.vx, ball.vy) * 1.02);
      ball.vx = hit * speed * 0.85; ball.vy = -Math.sqrt(Math.max(4, speed * speed - ball.vx * ball.vx));
      ball.y = H - 26 - ball.r;
    }
    for (const b of bricks) {
      if (!b.alive) continue;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + bw && ball.y + ball.r > b.y && ball.y - ball.r < b.y + bh) {
        b.alive = false; score += 10; $("breakout-score").textContent = score;
        const overlapX = Math.min(ball.x + ball.r - b.x, b.x + bw - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - b.y, b.y + bh - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx *= -1; else ball.vy *= -1;
        break;
      }
    }
    if (bricks.every((b) => !b.alive)) { end("You win! 🎉 Score " + score); draw(); return; }
    if (ball.y > H + ball.r) {
      lives--; $("breakout-lives").textContent = lives;
      if (lives <= 0) { end("Game over! Score " + score); draw(); return; }
      ball = { x: W / 2, y: H - 60, vx: 3.2 * (Math.random() < 0.5 ? -1 : 1), vy: -3.6, r: 7 };
      $("breakout-status").textContent = lives + (lives === 1 ? " life" : " lives") + " left";
    }
    draw(); raf = requestAnimationFrame(frame);
  }
  function end(msg) { running = false; cancelAnimationFrame(raf); $("breakout-status").textContent = msg; $("breakout-start").textContent = "Play again"; }
  function movePaddle(clientX) {
    const rect = cv.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * W;
    paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));
    if (!running) draw();
  }
  cv.addEventListener("mousemove", (e) => movePaddle(e.clientX));
  cv.addEventListener("touchstart", (e) => { movePaddle(e.touches[0].clientX); }, { passive: true });
  cv.addEventListener("touchmove", (e) => { e.preventDefault(); movePaddle(e.touches[0].clientX); }, { passive: false });
  document.addEventListener("keydown", (e) => {
    if (!running || document.activeElement.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (e.key === "ArrowLeft" || k === "a") { e.preventDefault(); paddle.x = Math.max(0, paddle.x - 26); }
    if (e.key === "ArrowRight" || k === "d") { e.preventDefault(); paddle.x = Math.min(W - paddle.w, paddle.x + 26); }
  });
  $("breakout-start").addEventListener("click", () => {
    if (running) { running = false; cancelAnimationFrame(raf); $("breakout-status").textContent = "Paused"; $("breakout-start").textContent = "Resume"; return; }
    if (lives <= 0 || bricks.every((b) => !b.alive)) reset();
    running = true; $("breakout-status").textContent = "Playing…"; $("breakout-start").textContent = "Pause"; cv.focus({ preventScroll: true });
    raf = requestAnimationFrame(frame);
  });
  $("breakout-reset").addEventListener("click", reset);
  reset();
})();

/* ---------------- 3. Memory Match ---------------- */
(() => {
  const icons = ["🚀", "🎮", "☕", "🎧", "🌙", "⚡"];
  let open = [], moves = 0, pairs = 0, lock = false;
  function newGame() {
    open = []; moves = 0; pairs = 0; lock = false;
    $("memory-moves").textContent = 0; $("memory-pairs").textContent = "0 / 6";
    $("memory-status").textContent = "Flip a card";
    const deck = shuffle([...icons, ...icons]);
    const grid = $("memory-grid"); grid.innerHTML = "";
    deck.forEach((icon) => {
      const b = document.createElement("button");
      b.className = "mem-card"; b.textContent = "?"; b.dataset.icon = icon;
      b.setAttribute("aria-label", "Hidden card");
      b.addEventListener("click", () => flip(b));
      grid.appendChild(b);
    });
  }
  function flip(card) {
    if (lock || card.classList.contains("flipped") || card.classList.contains("matched")) return;
    card.classList.add("flipped"); card.textContent = card.dataset.icon;
    open.push(card);
    if (open.length < 2) return;
    moves++; $("memory-moves").textContent = moves;
    const [a, b] = open; open = [];
    if (a.dataset.icon === b.dataset.icon) {
      a.classList.add("matched"); b.classList.add("matched");
      pairs++; $("memory-pairs").textContent = pairs + " / 6";
      $("memory-status").textContent = pairs === 6 ? `You win in ${moves} moves! 🎉` : "Match! 🎉";
    } else {
      lock = true; $("memory-status").textContent = "No match — remember them!";
      setTimeout(() => { a.classList.remove("flipped"); b.classList.remove("flipped"); a.textContent = "?"; b.textContent = "?"; lock = false; }, 750);
    }
  }
  // Keyboard: arrows move focus across the 4-column grid, Enter/Space flips (native button).
  $("memory-grid").addEventListener("keydown", (e) => {
    const cards = [...$("memory-grid").children];
    const i = cards.indexOf(document.activeElement);
    if (i < 0) return;
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 };
    if (e.key in moves) {
      e.preventDefault();
      const next = Math.max(0, Math.min(cards.length - 1, i + moves[e.key]));
      cards[next].focus();
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) flip(cards[i]);
    }
  });
  $("memory-start").addEventListener("click", newGame);
  $("memory-reset").addEventListener("click", newGame);
  newGame();
})();

/* ---------------- 4. Reaction Timer ---------------- */
(() => {
  const stage = $("reaction-stage");
  let state = "idle", timeout = null, startAt = 0, best = +(store.get("reaction-best") || 0) || null;
  if (best) $("reaction-best").textContent = best + " ms";
  function set(stateName, msg, sub, status) {
    state = stateName; stage.dataset.state = stateName;
    $("reaction-message").textContent = msg; $("reaction-sub").textContent = sub;
    if (status) $("reaction-status").textContent = status;
  }
  function begin() {
    clearTimeout(timeout);
    set("waiting", "Wait for green…", "Don't tap yet!", "Waiting…");
    timeout = setTimeout(() => { startAt = performance.now(); set("go", "TAP!", "Now! Now! Now!", "Go!"); }, 1200 + Math.random() * 2800);
  }
  function tap() {
    if (state === "idle" || state === "done" || state === "early") { begin(); return; }
    if (state === "waiting") {
      clearTimeout(timeout);
      set("early", "Too soon! 😅", "Tap to try again.", "Too early");
      return;
    }
    if (state === "go") {
      const ms = Math.round(performance.now() - startAt);
      $("reaction-time").textContent = ms + " ms";
      if (!best || ms < best) { best = ms; store.set("reaction-best", best); $("reaction-best").textContent = best + " ms"; }
      const label = ms < 200 ? "Lightning! ⚡" : ms < 280 ? "Fast! 🔥" : ms < 380 ? "Not bad 👍" : "Keep practising 🙂";
      set("done", ms + " ms", label + " Tap to go again.", label);
    }
  }
  stage.addEventListener("click", tap);
  // Keyboard: Space/Enter on the focused panel starts/reacts without scrolling.
  stage.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) tap(); }
  });
  stage.addEventListener("keyup", (e) => {
    if (e.key === " " || e.key === "Enter") e.preventDefault();
  });
  $("reaction-start").addEventListener("click", begin);
  $("reaction-reset").addEventListener("click", () => {
    clearTimeout(timeout);
    $("reaction-time").textContent = "—";
    set("idle", "Tap to begin", "Your reflexes, on the clock.", "Ready");
  });
})();

/* ---------------- 5. Whack-a-Bug ---------------- */
(() => {
  const grid = $("whack-grid");
  const holes = [];
  for (let i = 0; i < 9; i++) {
    const b = document.createElement("button");
    b.className = "hole"; b.textContent = ""; b.dataset.key = i + 1;
    b.setAttribute("aria-label", "Hole " + (i + 1) + " (key " + (i + 1) + ")");
    b.addEventListener("click", () => whack(i));
    grid.appendChild(b); holes.push(b);
  }
  let score = 0, timeLeft = 30, active = -1, playing = false, popTimer = null, clockTimer = null, lastHole = -1;
  function clearBug() { if (active >= 0) { holes[active].classList.remove("bug"); holes[active].textContent = ""; active = -1; } }
  function pop() {
    if (!playing) return;
    clearBug();
    let i; do { i = Math.floor(Math.random() * 9); } while (i === lastHole);
    lastHole = i; active = i;
    holes[i].classList.add("bug"); holes[i].textContent = "🐛";
    const speed = Math.max(420, 950 - (30 - timeLeft) * 18);
    popTimer = setTimeout(pop, speed);
  }
  function whack(i) {
    if (!playing || i !== active) return;
    score++; $("whack-score").textContent = score;
    holes[i].textContent = "💥"; holes[i].classList.remove("bug"); active = -1;
    clearTimeout(popTimer); popTimer = setTimeout(pop, 140);
  }
  function stop(msg) {
    playing = false; clearTimeout(popTimer); clearInterval(clockTimer); clearBug();
    $("whack-status").textContent = msg; $("whack-start").textContent = "Play again";
  }
  function reset() {
    clearTimeout(popTimer); clearInterval(clockTimer); playing = false; clearBug();
    score = 0; timeLeft = 30;
    $("whack-score").textContent = 0; $("whack-time").textContent = "30s";
    $("whack-status").textContent = "Press Start"; $("whack-start").textContent = "Start";
  }
  // Keyboard: number keys 1-9 map to the grid (top-left = 1, bottom-right = 9).
  document.addEventListener("keydown", (e) => {
    if (!playing || document.activeElement.tagName === "INPUT") return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) whack(n - 1);
  });
  $("whack-start").addEventListener("click", () => {
    if (playing) return;
    reset(); playing = true;
    $("whack-status").textContent = "Whack the bugs!"; $("whack-start").textContent = "Playing…";
    pop();
    clockTimer = setInterval(() => {
      timeLeft--; $("whack-time").textContent = timeLeft + "s";
      if (timeLeft <= 0) stop("Time up! Score " + score + (score >= 25 ? " 🏆" : score >= 15 ? " 🔥" : ""));
    }, 1000);
  });
  $("whack-reset").addEventListener("click", reset);
})();

/* ---------------- 6. Typing Speed ---------------- */
(() => {
  const sentences = [
    "Good software is built one small, careful change at a time.",
    "The quick brown fox jumps over the lazy dog near the river.",
    "London mornings run on coffee, trains, and good standups.",
    "Ship early, measure honestly, and listen to your users.",
    "Clean code reads like a story that anyone can follow.",
    "Every great product starts with a problem worth solving."
  ];
  let sentence = "", startAt = null, finished = false, lastIdx = -1;
  const input = $("type-input");
  function render() {
    const typed = input.value;
    $("type-sentence").innerHTML = sentence.split("").map((ch, i) => {
      const esc = ch === " " ? "&nbsp;" : ch;
      if (i < typed.length) return `<span class="${typed[i] === ch ? "ok" : "bad"}">${esc}</span>`;
      if (i === typed.length) return `<span class="cur">${esc}</span>`;
      return `<span>${esc}</span>`;
    }).join("");
  }
  function newSentence() {
    let i; do { i = Math.floor(Math.random() * sentences.length); } while (i === lastIdx);
    lastIdx = i; sentence = sentences[i];
    startAt = null; finished = false; input.value = ""; input.disabled = true;
    $("type-wpm").textContent = "—"; $("type-acc").textContent = "—";
    $("type-status").textContent = "Press Start"; $("type-start").textContent = "Start";
    render();
  }
  function finish() {
    finished = true; input.disabled = true;
    const minutes = (performance.now() - startAt) / 60000;
    const typed = input.value;
    let correct = 0;
    for (let i = 0; i < sentence.length; i++) if (typed[i] === sentence[i]) correct++;
    const acc = Math.round((correct / sentence.length) * 100);
    const wpm = Math.max(0, Math.round((correct / 5) / minutes));
    $("type-wpm").textContent = wpm; $("type-acc").textContent = acc + "%";
    $("type-status").textContent = `Done! ${wpm} WPM · ${acc}% accuracy`;
    $("type-start").textContent = "Try again";
  }
  input.addEventListener("input", () => {
    if (finished) return;
    if (!startAt && input.value.length) { startAt = performance.now(); $("type-status").textContent = "Typing…"; }
    if (input.value.length > sentence.length) input.value = input.value.slice(0, sentence.length);
    render();
    if (input.value.length === sentence.length && startAt) finish();
  });
  $("type-start").addEventListener("click", () => {
    if (finished || input.disabled) {
      if (finished) newSentence();
      input.disabled = false; input.value = ""; startAt = null;
      $("type-status").textContent = "Type the sentence…"; $("type-start").textContent = "Restart";
      render(); input.focus();
    } else {
      input.value = ""; startAt = null; render(); input.focus();
      $("type-status").textContent = "Type the sentence…";
    }
  });
  $("type-reset").addEventListener("click", newSentence);
  newSentence();
})();
