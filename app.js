import { questions } from "./data.js";

let currentQuestionIndex = 0;
let score = 0;
let playerName = "Player";

// Timers
const QUESTION_DURATION = 15; // seconds per question
let questionTimeLeft = QUESTION_DURATION;
let questionTimerInterval;

// Filtered question set for current run
let quizQuestions = [];

// Core elements
const questionElement = document.getElementById("question");
const optionElement = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("time");
const restartBtn = document.getElementById("restart-btn");
const statusElement = document.getElementById("status");
const ratingElement = document.getElementById("rating");
const explanationElement = document.getElementById("explanation");
const dropZone = document.getElementById("drop-zone");

// Screens & modal
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");
const playerNameInput = document.getElementById("player-name");
const categorySelect = document.getElementById("category-select");
const difficultySelect = document.getElementById("difficulty-select");
const rangeFromInput = document.getElementById("range-from");
const rangeToInput = document.getElementById("range-to");
const randomizeToggle = document.getElementById("randomize-toggle");
const quizContainer = document.querySelector(".quiz-container");
const openLeaderboardBtn = document.getElementById("open-leaderboard-btn");
const showLeaderboardBtn = document.getElementById("show-leaderboard");
const leaderboardModal = document.getElementById("leaderboard-modal");
const leaderboardBody = document.getElementById("leaderboard-body");
const topAchievers = document.getElementById("top-achievers");
const closeLeaderboardBtn = document.getElementById("close-leaderboard");

// Lifelines
const lifeline5050Btn = document.getElementById("lifeline-5050");
const lifelineSkipBtn = document.getElementById("lifeline-skip");
let lifeline5050Used = false;
let lifelineSkipUsed = false;

function filterQuestions(all, category, difficulty) {
  let result = all.filter((q) => {
    const categoryOk = category === "all" || q.category === category;
    const difficultyOk = difficulty === "all" || q.difficulty === difficulty;
    return categoryOk && difficultyOk;
  });
  if (result.length === 0) {
    // Fallback to all questions if filter is empty
    result = [...all];
  }
  return result;
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resetState() {
  currentQuestionIndex = 0;
  score = 0;
  questionTimeLeft = QUESTION_DURATION;
  timerElement.textContent = questionTimeLeft;
  scoreElement.textContent = "";
  ratingElement.textContent = "";
  explanationElement.textContent = "";
  nextBtn.style.display = "inline-block";
  restartBtn.style.display = "none";
  nextBtn.disabled = true;
  lifeline5050Used = false;
  lifelineSkipUsed = false;
  if (lifeline5050Btn) {
    lifeline5050Btn.disabled = false;
  }
  if (lifelineSkipBtn) {
    lifelineSkipBtn.disabled = false;
  }
}

function stopQuestionTimer() {
  clearInterval(questionTimerInterval);
}

function startQuestionTimer() {
  stopQuestionTimer();
  questionTimeLeft = QUESTION_DURATION;
  timerElement.textContent = questionTimeLeft;
  questionTimerInterval = setInterval(() => {
    questionTimeLeft--;
    timerElement.textContent = questionTimeLeft;
    if (questionTimeLeft <= 0) {
      stopQuestionTimer();
      handleAnswerTimeout();
    }
  }, 1000);
}

function makeOptionButton(optionText, index) {
  const btn = document.createElement("button");
  btn.textContent = optionText;
  btn.className = "option-btn";
  btn.setAttribute("draggable", "true");
  btn.dataset.index = String(index);

  btn.addEventListener("click", () => selectAnswer(index));

  btn.addEventListener("dragstart", (e) => {
    e.dataTransfer?.setData("text/plain", String(index));
    btn.classList.add("dragging");
  });
  btn.addEventListener("dragend", () => {
    btn.classList.remove("dragging");
  });

  return btn;
}

function loadQuestion() {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  questionElement.textContent = currentQuestion.question;
  optionElement.innerHTML = "";
  explanationElement.textContent = "";

  currentQuestion.options.forEach((option, index) => {
    const btn = makeOptionButton(option, index);
    optionElement.appendChild(btn);
  });
  nextBtn.disabled = true;
  startQuestionTimer();
}

function disableAllOptions() {
  const buttons = optionElement.querySelectorAll("button");
  buttons.forEach((b) => (b.disabled = true));
}

function highlightAnswers(selectedIndex) {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  const buttons = optionElement.querySelectorAll("button");
  buttons.forEach((btn, index) => {
    if (index === currentQuestion.answer) {
      btn.classList.add("correct");
    } else if (index === selectedIndex) {
      btn.classList.add("wrong");
    }
  });
}

function showExplanation() {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  if (currentQuestion.explanation) {
    explanationElement.textContent = `Explanation: ${currentQuestion.explanation}`;
  }
}

function afterAnswer(selectedIndex) {
  disableAllOptions();
  highlightAnswers(selectedIndex);
  nextBtn.disabled = false;
  stopQuestionTimer();
  showExplanation();
}

function selectAnswer(selectedIndex) {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  if (selectedIndex === currentQuestion.answer) {
    score++;
  }
  afterAnswer(selectedIndex);
}

function handleAnswerTimeout() {
  // If time runs out, treat as wrong selection (no increment) and reveal correct
  afterAnswer(-1);
}

function showResult() {
  questionElement.textContent = "Quiz Finished!";
  optionElement.innerHTML = "";
  explanationElement.textContent = "";
  nextBtn.style.display = "none";
  restartBtn.style.display = "inline-block";
  const total = quizQuestions.length;
  scoreElement.textContent = `Your score: ${score} / ${total}`;
  stopQuestionTimer();

  // Rating
  const percentage = Math.round((score / total) * 100);
  let rating = "";
  if (percentage >= 90) rating = "🌟 Excellent";
  else if (percentage >= 75) rating = "👍 Great";
  else if (percentage >= 50) rating = "🙂 Good";
  else rating = "💪 Keep Practicing";
  ratingElement.textContent = `Rating: ${rating} (${percentage}%)`;

  // Save to leaderboard
  saveToLeaderboard({
    name: playerName,
    score,
    total,
    date: new Date().toISOString(),
    timeTaken:
      quizQuestions.length * QUESTION_DURATION - // approximate time remaining not tracked per quiz
      0,
  });
}

nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < quizQuestions.length) {
    loadQuestion();
  } else {
    showResult();
  }
});

restartBtn.addEventListener("click", () => {
  // Return to start to allow name/change filters
  stopQuestionTimer();
  quizContainer.style.display = "none";
  startScreen.style.display = "block";
});

function checkOnlineStatus() {
  statusElement.textContent = navigator.onLine ? "🟢Online" : "🔴Offline";
}

window.addEventListener("online", checkOnlineStatus);
window.addEventListener("offline", checkOnlineStatus);

function startQuiz() {
  resetState();
  loadQuestion();
  checkOnlineStatus();
}

// Drag & Drop on drop zone
if (dropZone) {
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    const data = e.dataTransfer?.getData("text/plain");
    if (data != null && data !== "") {
      const idx = Number(data);
      if (!Number.isNaN(idx)) {
        selectAnswer(idx);
      }
    }
  });
}

// Leaderboard
const LEADERBOARD_KEY = "quizLeaderboard";

function getLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToLeaderboard(entry) {
  const list = getLeaderboard();
  list.push(entry);
  list.sort((a, b) => {
    // Higher score first, then less time taken if present
    if (b.score !== a.score) return b.score - a.score;
    if (typeof a.timeTaken === "number" && typeof b.timeTaken === "number") {
      return a.timeTaken - b.timeTaken;
    }
    return 0;
  });
  const trimmed = list.slice(0, 50);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
}

function formatDate(iso) {
  const d = new Date(iso);
  const date = d.toLocaleDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return { date, time };
}

function renderLeaderboard() {
  const list = getLeaderboard();
  if (leaderboardBody) leaderboardBody.innerHTML = "";
  if (topAchievers) topAchievers.innerHTML = "";

  list.forEach((item, i) => {
    const { date, time } = formatDate(item.date);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${item.name ?? "Player"}</td>
      <td>${item.score}/${item.total}</td>
      <td>${date}</td>
      <td>${time}</td>
    `;
    leaderboardBody?.appendChild(tr);
  });

  // Top achievers badges (top 3)
  list.slice(0, 3).forEach((item) => {
    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = `${item.name ?? "Player"}: ${item.score}/${item.total}`;
    topAchievers?.appendChild(badge);
  });
}

function openLeaderboard() {
  renderLeaderboard();
  leaderboardModal.style.display = "grid";
  leaderboardModal.setAttribute("aria-hidden", "false");
}

function closeLeaderboard() {
  leaderboardModal.style.display = "none";
  leaderboardModal.setAttribute("aria-hidden", "true");
}

openLeaderboardBtn?.addEventListener("click", openLeaderboard);
showLeaderboardBtn?.addEventListener("click", openLeaderboard);
closeLeaderboardBtn?.addEventListener("click", closeLeaderboard);
leaderboardModal?.addEventListener("click", (e) => {
  if (e.target === leaderboardModal) closeLeaderboard();
});

// Lifelines logic
lifeline5050Btn?.addEventListener("click", () => {
  if (lifeline5050Used) return;
  const current = quizQuestions[currentQuestionIndex];
  const buttons = Array.from(optionElement.querySelectorAll("button"));
  const wrongIndices = buttons
    .map((btn, idx) => ({ btn, idx }))
    .filter((p) => p.idx !== current.answer);
  // Remove two random wrong options
  for (let i = 0; i < 2 && wrongIndices.length > 0; i++) {
    const pick = Math.floor(Math.random() * wrongIndices.length);
    const { btn } = wrongIndices.splice(pick, 1)[0];
    btn.disabled = true;
    btn.style.visibility = "hidden";
  }
  lifeline5050Used = true;
  lifeline5050Btn.disabled = true;
});

lifelineSkipBtn?.addEventListener("click", () => {
  if (lifelineSkipUsed) return;
  lifelineSkipUsed = true;
  lifelineSkipBtn.disabled = true;
  stopQuestionTimer();
  currentQuestionIndex++;
  if (currentQuestionIndex < quizQuestions.length) {
    loadQuestion();
  } else {
    showResult();
  }
});

// Start screen
startBtn?.addEventListener("click", () => {
  const name = playerNameInput?.value?.trim();
  playerName = name || "Player";
  const category = categorySelect?.value || "all";
  const difficulty = difficultySelect?.value || "all";

  // Build the pool based on filters
  let pool = filterQuestions(questions, category, difficulty);

  // Apply range (1-based, inclusive) if provided
  const fromVal = Number(rangeFromInput?.value);
  const toVal = Number(rangeToInput?.value);
  if (
    !Number.isNaN(fromVal) &&
    !Number.isNaN(toVal) &&
    fromVal > 0 &&
    toVal > 0
  ) {
    let start = Math.min(fromVal, toVal) - 1; // convert to 0-based
    let end = Math.max(fromVal, toVal); // non-inclusive end for slice
    start = Math.max(0, Math.min(start, pool.length));
    end = Math.max(0, Math.min(end, pool.length));
    pool = pool.slice(start, end);
  }

  // Randomize if toggled
  if (randomizeToggle?.checked) {
    pool = shuffleArray(pool.slice());
  }

  quizQuestions = pool;

  startScreen.style.display = "none";
  quizContainer.style.display = "block";
  startQuiz();
});

// Do not autostart; wait for user to press Start
