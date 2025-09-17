// Quiz questions
import { questions } from "./data.js";

let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 100;
let timerInterval;

// DOM elements
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("time");
const restartBtn = document.getElementById("restart-btn");
const statusEl = document.getElementById("status");

// Load a question
function loadQuestion() {
  const currentQuestion = questions[currentQuestionIndex];
  questionEl.textContent = currentQuestion.question;
  optionsEl.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const btn = document.createElement("button");
    btn.textContent = option;
    btn.onclick = () => selectAnswer(index);
    optionsEl.appendChild(btn);
  });

  nextBtn.disabled = true;
}

// Handle answer selection
function selectAnswer(selectedIndex) {
  const currentQuestion = questions[currentQuestionIndex];
  const buttons = optionsEl.querySelectorAll("button");

  buttons.forEach((btn, index) => {
    if (index === currentQuestion.answer) {
      btn.classList.add("correct");
    } else if (index === selectedIndex) {
      btn.classList.add("wrong");
    }
    btn.disabled = true;
  });

  if (selectedIndex === currentQuestion.answer) {
    score++;
  }

  nextBtn.disabled = false;
}

// Show result
function showResult() {
  questionEl.textContent = "Quiz Finished!";
  optionsEl.innerHTML = "";
  nextBtn.style.display = "none";
  restartBtn.style.display = "inline-block";
  scoreEl.textContent = `Your score: ${score} / ${questions.length}`;
  clearInterval(timerInterval);
}

// Next question
nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
});

// Restart quiz
restartBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  timeLeft = 30;
  scoreEl.textContent = "";
  nextBtn.style.display = "inline-block";
  restartBtn.style.display = "none";
  startQuiz();
});

// Timer
function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      showResult();
    }
  }, 1000);
}

// BOM feature: check internet connection
function checkOnlineStatus() {
  statusEl.textContent = navigator.onLine ? "🟢 Online" : "🔴 Offline";
}

window.addEventListener("online", checkOnlineStatus);
window.addEventListener("offline", checkOnlineStatus);

// Start quiz
function startQuiz() {
  loadQuestion();
  startTimer();
  checkOnlineStatus();
}

startQuiz();
