// ===== Word bank (word, hint/definition) =====
const WORDS = [
  { w: "Chandelier", h: "A type of ceiling light." },
  { w: "Andromeda",  h: "One of the galaxy name." },
  { w: "Muggle",     h: "Non magical people in Harry Potter" },
  { w: "Expelliarmus",   h: "Famous spell word in Harry Potter." },
  { w: "Lavender",    h: "Purple flower usually in used for perfume." },
  { w: "Indigo",     h: "One out of seven colours in rainbow." },
  { w: "Antagonist",    h: "A role of character in storytelling." },
];

const el = (q) => document.querySelector(q);

// UI refs
const $scramble = el("#scramble");
const $hintBtn = el("#hintBtn");
const $hintText = el("#hintText");
const $answerForm = el("#answerForm");
const $answer = el("#answer");
const $reshuffleBtn = el("#reshuffleBtn");
const $score = el("#score");
const $time = el("#time");
const $bar = el("#bar");
const $lives = el("#lives");
const $resultModal = el("#resultModal");
const $resultTitle = el("#resultTitle");
const $resultMsg = el("#resultMsg");
const $nextBtn = el("#nextBtn");
const $playAgainBtn = el("#playAgainBtn");

let order = [];          
let idx = 0;             
let current = null;      
let scrambled = "";      
let lives = 3;
let score = 0;
let timeLeft = 60;
let timerId = null;
let solvedCount = 0;

let lastResultWasCorrect = false;
let lastResultWasSkip = false;

const shuffleArr = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const scrambleWord = (word) => {
  const arr = word.split("");
  let attempt = 0;
  do {
    shuffleArr(arr);
    attempt++;
  } while ((arr.join("") === word || isTrivial(arr, word)) && attempt < 40);
  return arr.join("");
};

const isTrivial = (arr, word) => {
  const s = arr.join("");
  let samePos = 0;
  for (let i = 0; i < arr.length; i++) if (arr[i] === word[i]) samePos++;
  return s[0] === word[0] || s.at(-1) === word.at(-1) || samePos >= word.length - 1;
};

const setLives = (n) => {
  $lives.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const span = document.createElement("span");
    span.className = "heart" + (i < n ? "" : " off");
    $lives.appendChild(span);
  }
};

const setTimer = (seconds) => {
  timeLeft = seconds;
  $time.textContent = timeLeft;
  $bar.style.width = "0%";
  if (timerId) clearInterval(timerId);
  const total = seconds;
  timerId = setInterval(() => {
    timeLeft--;
    $time.textContent = timeLeft;
    const pct = ((total - timeLeft) / total) * 100;
    $bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (timeLeft <= 0) {
      clearInterval(timerId);
      handleWrong("Time’s up!");
    }
  }, 1000);
};

const showModal = (title, msg, showNext=true) => {
  $resultTitle.textContent = title;
  $resultMsg.textContent = msg;
  $nextBtn.style.display = showNext ? "inline-flex" : "none";
  $playAgainBtn.style.display = showNext ? "none" : "inline-flex";
  $resultModal.showModal();
};

const closeModal = () => $resultModal.close();

const newRound = () => {
  if (idx >= order.length) {
    // Show all answers when all are solved
    const allAnswers = WORDS.map(w => w.w).join(", ");
    showModal(
      "You Win! 🎉",
      `You solved ${solvedCount}/${WORDS.length} words — score ${score} pts.\n\nAll answers: ${allAnswers}`,
      false
    );
    return;
  }
  current = WORDS[order[idx]];
  scrambled = scrambleWord(current.w);
  $scramble.textContent = scrambled.toUpperCase();
  $hintText.textContent = current.h;
  $hintText.hidden = true;
  $answer.value = "";
  $answer.focus();
  setTimer(60);
};

const resetGame = () => {
  // Keep words in original order
  order = [...Array(WORDS.length)].map((_, i) => i);
  idx = 0;
  lives = 3;
  score = 0;
  solvedCount = 0;
  setLives(lives);
  $score.textContent = score;
  newRound();
};

const handleCorrect = () => {
  clearInterval(timerId);
  const gained = Math.max(5, 10 + timeLeft);
  score += gained;
  solvedCount++;
  $score.textContent = score;
  showModal("Correct! ✅", `“${current.w}” — +${gained} pts`);
};

const handleWrong = (msg = "Not quite. Try again!") => {
  if (timerId) clearInterval(timerId);
  lives--;
  setLives(lives);
  if (lives <= 0) {
    showModal("Game Over 💔", `The word was “${current.w}”. Final score: ${score} pts.`, false);
  } else {
    showModal("Oops!", `${msg} (${lives} lives left)`);
  }
};

$answerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const guess = $answer.value.trim().toLowerCase();
  if (!guess) return;
  if (guess === current.w.toLowerCase()) {
    handleCorrect();
  } else {
    handleWrong("That wasn’t it.");
  }
});

$nextBtn.addEventListener("click", () => {
  closeModal();
  if (lastResultWasCorrect) {
    idx++; // only advance if they were correct
  }
  newRound();
});

$hintBtn.addEventListener("click", () => {
  $hintText.hidden = !$hintText.hidden;
  $hintBtn.textContent = $hintText.hidden ? "Show Hint" : "Show Hint";
  $answer.focus();
});

$reshuffleBtn.addEventListener("click", () => {
  scrambled = scrambleWord(current.w); // Re-scramble the same word
  $scramble.textContent = scrambled.toUpperCase();
});

$nextBtn.addEventListener("click", () => {
  closeModal();
  idx++;
  newRound();
});
$playAgainBtn.addEventListener("click", () => {
  closeModal();
  resetGame();
});

resetGame();
