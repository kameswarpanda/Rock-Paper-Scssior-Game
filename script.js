// Global variables for game state
let userScore = 0;
let compScore = 0;
let gameMode = "endless"; // Default mode
let maxRounds = 0; // Max rounds for bestOfX modes
let currentRound = 0;
let roundHistory = [];
let isGameOver = false;

// Accessing all elements from html file
const choices = document.querySelectorAll(".choice");
const msg = document.querySelector("#msg");
const userScorePara = document.querySelector("#user-score");
const compScorePara = document.querySelector("#comp-score");
const modeRadios = document.querySelectorAll('input[name="gameMode"]');
const newMatchBtn = document.querySelector("#new-match-btn");
const resetGameBtn = document.querySelector("#reset-game-btn");
const roundHistoryContainer = document.querySelector("#round-history");

// --- Persistence Functions ---
const saveGameData = () => {
  localStorage.setItem("userScore", userScore);
  localStorage.setItem("compScore", compScore);
  localStorage.setItem("gameMode", gameMode);
};

const loadGameData = () => {
  const storedUserScore = localStorage.getItem("userScore");
  const storedCompScore = localStorage.getItem("compScore");
  const storedGameMode = localStorage.getItem("gameMode");

  if (storedUserScore !== null) {
    userScore = parseInt(storedUserScore);
    userScorePara.innerText = userScore;
  }
  if (storedCompScore !== null) {
    compScore = parseInt(storedCompScore);
    compScorePara.innerText = compScore;
  }
  if (storedGameMode !== null) {
    gameMode = storedGameMode;
  }

  updateModeDisplay(); // Update radio buttons and maxRounds based on loaded mode
};

// --- Game Initialization and Control ---
const updateModeDisplay = () => {
  modeRadios.forEach(radio => {
    radio.checked = (radio.value === gameMode);
  });

  switch (gameMode) {
    case "bestOf3":
      maxRounds = 3;
      break;
    case "bestOf5":
      maxRounds = 5;
      break;
    case "endless":
    default:
      maxRounds = 0; // No limit for endless mode
      break;
  }
};

const initGame = (mode) => {
  userScore = 0;
  compScore = 0;
  currentRound = 0;
  roundHistory = [];
  isGameOver = false;
  gameMode = mode; // Set the new mode

  userScorePara.innerText = userScore;
  compScorePara.innerText = compScore;
  msg.innerText = "Make your move!";
  roundHistoryContainer.innerHTML = ""; // Clear history display

  choices.forEach(choice => {
    choice.classList.remove("win-feedback", "lose-feedback", "draw-feedback");
    choice.style.pointerEvents = "auto"; // Enable choices
  });

  updateModeDisplay(); // Update maxRounds and radio buttons
  saveGameData();
};

const newMatch = () => {
  if (confirm("Are you sure you want to start a new match? Current scores will be reset.")) {
    initGame(gameMode); // Re-initialize with the current game mode
  }
};

const resetCurrentMatch = () => {
  if (confirm("Are you sure you want to reset the current match? Scores and history will be cleared.")) {
    initGame(gameMode); // Reset with the current game mode
  }
};

// --- Round History Display ---
const updateRoundHistory = (userChoice, compChoice, result, userWin) => {
  const historyEntry = { userChoice, compChoice, result, userWin };
  roundHistory.push(historyEntry);

  const entryDiv = document.createElement("div");
  entryDiv.classList.add("history-item");

  let resultText = "";
  if (result === "draw") {
    resultText = "It's a Draw!";
    entryDiv.classList.add("draw-history");
  } else if (userWin) {
    resultText = "You Win!";
    entryDiv.classList.add("win-history");
  } else {
    resultText = "You Lose!";
    entryDiv.classList.add("lose-history");
  }

  entryDiv.innerHTML = `
    Round ${currentRound}: You chose <strong>${userChoice}</strong>, Comp chose <strong>${compChoice}</strong>. <strong>${resultText}</strong>
  `;
  roundHistoryContainer.prepend(entryDiv); // Add to top
  // Keep history limited to, say, 10 items
  while (roundHistoryContainer.children.length > 10) {
    roundHistoryContainer.removeChild(roundHistoryContainer.lastChild);
  }
};

// --- Visual Feedback ---
const clearChoiceFeedback = () => {
  choices.forEach(choice => {
    choice.classList.remove("win-feedback", "lose-feedback", "draw-feedback");
  });
};

const applyChoiceFeedback = (userChoiceId, compChoiceId, userWin) => {
  const userChoiceElem = document.getElementById(userChoiceId);
  const compChoiceElem = document.getElementById(compChoiceId);

  if (userWin === null) { // Draw
    userChoiceElem.classList.add("draw-feedback");
    compChoiceElem.classList.add("draw-feedback");
  } else if (userWin) {
    userChoiceElem.classList.add("win-feedback");
    compChoiceElem.classList.add("lose-feedback");
  } else {
    userChoiceElem.classList.add("lose-feedback");
    compChoiceElem.classList.add("win-feedback");
  }
};

// --- Game Logic ---
const genCompChoice = () => {
  const options = ["rock", "paper", "scissors"];
  const randIdx = Math.floor(Math.random() * 3);
  return options[randIdx];
};

const declareMatchWinner = (winner) => {
  isGameOver = true;
  choices.forEach(choice => {
    choice.style.pointerEvents = "none"; // Disable choices
  });

  if (winner === "user") {
    msg.innerText = `MATCH OVER! You won the match ${userScore} - ${compScore}!`;
    msg.style.backgroundColor = "darkgreen";
  } else if (winner === "comp") {
    msg.innerText = `MATCH OVER! Computer won the match ${compScore} - ${userScore}!`;
    msg.style.backgroundColor = "darkred";
  } else {
    msg.innerText = `MATCH OVER! It's a draw ${userScore} - ${compScore}!`;
    msg.style.backgroundColor = "#1d68bd";
  }
};

const checkMatchWinner = () => {
  if (gameMode === "endless") return; // No match winner in endless mode

  const winningScore = Math.ceil(maxRounds / 2);

  if (userScore >= winningScore) {
    declareMatchWinner("user");
    return;
  }
  if (compScore >= winningScore) {
    declareMatchWinner("comp");
    return;
  }

  // If max rounds reached and no clear winner by score
  if (currentRound >= maxRounds) {
    if (userScore > compScore) {
      declareMatchWinner("user");
    } else if (compScore > userScore) {
      declareMatchWinner("comp");
    } else {
      declareMatchWinner("draw");
    }
  }
};

const drawGame = (userChoice, compChoice) => {
  msg.innerText = `Round ${currentRound}: It's a Draw! You both chose ${userChoice}.`;
  msg.style.backgroundColor = "#1d68bd";
  updateRoundHistory(userChoice, compChoice, "draw", null);
  applyChoiceFeedback(userChoice, compChoice, null); // null for draw
};

const showWinner = (userWin, userChoice, compChoice) => {
  if (userWin) {
    userScore++;
    userScorePara.innerText = userScore;
    msg.innerText = `Round ${currentRound}: You win! Your ${userChoice} beats ${compChoice}.`;
    msg.style.backgroundColor = "green";
    updateRoundHistory(userChoice, compChoice, "win", true);
    applyChoiceFeedback(userChoice, compChoice, true);
  } else {
    compScore++;
    compScorePara.innerText = compScore;
    msg.innerText = `Round ${currentRound}: You lost. ${compChoice} beats your ${userChoice}.`;
    msg.style.backgroundColor = "red";
    updateRoundHistory(userChoice, compChoice, "lose", false);
    applyChoiceFeedback(userChoice, compChoice, false);
  }
};

const playGame = (userChoice) => {
  if (isGameOver) {
    msg.innerText = "Game Over! Start a New Match or Reset Current Match.";
    return;
  }

  currentRound++;
  clearChoiceFeedback(); // Clear previous round's feedback

  const compChoice = genCompChoice();

  if (userChoice === compChoice) {
    drawGame(userChoice, compChoice);
  } else {
    let userWin = true;
    if (userChoice === "rock") {
      userWin = compChoice === "paper" ? false : true;
    } else if (userChoice === "paper") {
      userWin = compChoice === "scissors" ? false : true;
    } else { // userChoice === "scissors"
      userWin = compChoice === "rock" ? false : true;
    }
    showWinner(userWin, userChoice, compChoice);
  }

  saveGameData();
  checkMatchWinner();
};

// --- Event Listeners ---
choices.forEach((choice) => {
  choice.addEventListener("click", () => {
    const userChoice = choice.getAttribute("id");
    playGame(userChoice);
  });
});

modeRadios.forEach(radio => {
  radio.addEventListener("change", (event) => {
    const newMode = event.target.value;
    if (gameMode !== newMode) { // Only re-initialize if mode actually changed
      gameMode = newMode;
      initGame(gameMode);
      msg.innerText = `Game mode set to ${newMode.replace(/([A-Z])/g, ' $1').toLowerCase()}. Make your move!`;
    }
  });
});

newMatchBtn.addEventListener("click", newMatch);
resetGameBtn.addEventListener("click", resetCurrentMatch);

// --- Initial Load ---
document.addEventListener("DOMContentLoaded", () => {
  loadGameData(); // This loads scores and gameMode, and calls updateModeDisplay
  // The game is now in the state it was left in.
  // The message should reflect that it's ready to play or continue.
  if (isGameOver) {
    msg.innerText = "Match finished. Start a New Match!";
  } else if (currentRound > 0) {
    msg.innerText = "Continue playing or start a New Match!";
  } else {
    msg.innerText = "Select a mode and make your move!";
  }
});