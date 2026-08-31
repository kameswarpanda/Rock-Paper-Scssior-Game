// Global game state variables
let matchUserScore = 0;
let matchCompScore = 0;
let totalUserScore = 0;
let totalCompScore = 0;
let gameMode = "best-of-3"; // Default mode
let roundHistory = [];
let isGameOver = false;

// DOM elements
const choices = document.querySelectorAll(".choice");
const msg = document.querySelector("#msg");
const userScorePara = document.querySelector("#user-score");
const compScorePara = document.querySelector("#comp-score");
const modeRadios = document.querySelectorAll('input[name="gameMode"]');
const newMatchBtn = document.querySelector("#new-match-btn");
const resetGameBtn = document.querySelector("#reset-game-btn");
const roundHistoryList = document.querySelector("#round-history");
const msgContainer = document.querySelector(".msg-container"); // Renamed class

// --- Local Storage Functions ---
const saveGameState = () => {
  localStorage.setItem("totalUserScore", totalUserScore);
  localStorage.setItem("totalCompScore", totalCompScore);
  localStorage.setItem("lastGameMode", gameMode);
};

const loadGameState = () => {
  totalUserScore = parseInt(localStorage.getItem("totalUserScore")) || 0;
  totalCompScore = parseInt(localStorage.getItem("totalCompScore")) || 0;
  const lastMode = localStorage.getItem("lastGameMode");
  if (lastMode) {
    gameMode = lastMode;
    // Set the radio button for the loaded mode
    const radio = document.getElementById(`mode-${lastMode}`);
    if (radio) {
      radio.checked = true;
    }
  }
};

// --- Game Initialization and Reset Functions ---
const initializeGame = () => {
  loadGameState();
  startNewMatch(); // Start a new match with the loaded or default mode
};

const startNewMatch = () => {
  matchUserScore = 0;
  matchCompScore = 0;
  roundHistory = [];
  isGameOver = false;
  userScorePara.innerText = matchUserScore;
  compScorePara.innerText = matchCompScore;
  msg.innerText = "Start your Move";
  msgContainer.classList.remove("win", "lose", "draw"); // Clear previous feedback
  updateRoundHistoryDisplay();
  saveGameState(); // Save the current game mode
};

const resetAllScores = () => {
  totalUserScore = 0;
  totalCompScore = 0;
  localStorage.removeItem("totalUserScore");
  localStorage.removeItem("totalCompScore");
  localStorage.removeItem("lastGameMode"); // Also reset the last game mode
  initializeGame(); // Re-initialize to default state
  alert("All scores have been reset!");
};

// --- Helper Functions ---
const genCompChoice = () => {
  const options = ["rock", "paper", "scissors"];
  const randIdx = Math.floor(Math.random() * 3);
  return options[randIdx];
};

const updateRoundHistoryDisplay = () => {
  roundHistoryList.innerHTML = ""; // Clear existing history
  roundHistory.forEach((round, index) => {
    const listItem = document.createElement("li");
    listItem.classList.add(round.result); // Add class for styling (win, lose, draw)
    listItem.innerText = `Round ${index + 1}: You chose ${round.userChoice}, Comp chose ${round.compChoice}. ${round.message}`;
    roundHistoryList.appendChild(listItem);
  });
  // Scroll to bottom of history
  roundHistoryList.scrollTop = roundHistoryList.scrollHeight;
};

const applyVisualFeedback = (result) => {
  msgContainer.classList.remove("win", "lose", "draw");
  msgContainer.classList.add(result);
};

const checkMatchWinner = () => {
  let winningScore;
  if (gameMode === "best-of-3") {
    winningScore = 2;
  } else if (gameMode === "best-of-5") {
    winningScore = 3;
  } else {
    return; // Endless mode, no match winner
  }

  if (matchUserScore >= winningScore) {
    msg.innerText = `You won the match (Best of ${winningScore * 2 - 1})! Click 'New Match' to play again.`;
    applyVisualFeedback("win");
    isGameOver = true;
  } else if (matchCompScore >= winningScore) {
    msg.innerText = `Computer won the match (Best of ${winningScore * 2 - 1})! Click 'New Match' to play again.`;
    applyVisualFeedback("lose");
    isGameOver = true;
  }
};

// --- Game Logic Functions ---
const drawGame = (userChoice, compChoice) => {
  msg.innerText = "Game was Draw. Play again.";
  applyVisualFeedback("draw");
  roundHistory.push({ userChoice, compChoice, result: "draw", message: "It's a draw!" });
  updateRoundHistoryDisplay();
  saveGameState();
};

const showWinner = (userWin, userChoice, compChoice) => {
  let message;
  let resultClass;

  if (userWin) {
    matchUserScore++;
    totalUserScore++;
    userScorePara.innerText = matchUserScore;
    message = `You win! Your ${userChoice} beats ${compChoice}`;
    resultClass = "win";
  } else {
    matchCompScore++;
    totalCompScore++;
    compScorePara.innerText = matchCompScore;
    message = `You lost. ${compChoice} beats your ${userChoice}`;
    resultClass = "lose";
  }

  msg.innerText = message;
  applyVisualFeedback(resultClass);
  roundHistory.push({ userChoice, compChoice, result: resultClass, message: message });
  updateRoundHistoryDisplay();
  saveGameState();
  checkMatchWinner();
};

const playGame = (userChoice) => {
  if (isGameOver) {
    msg.innerText = `Match over! ${msg.innerText.includes("You won") ? "You won" : "Computer won"}. Click 'New Match' to play again.`;
    return;
  }

  //Generate computer choice
  const compChoice = genCompChoice();

  if (userChoice === compChoice) {
    //Draw Game
    drawGame(userChoice, compChoice);
  } else {
    let userWin = true;
    if (userChoice === "rock") {
      //scissors, paper
      userWin = compChoice === "paper" ? false : true;
    } else if (userChoice === "paper") {
      //rock, scissors
      userWin = compChoice === "scissors" ? false : true;
    } else { // userChoice is scissors
      //rock, paper
      userWin = compChoice === "rock" ? false : true;
    }
    showWinner(userWin, userChoice, compChoice);
  }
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
    gameMode = event.target.value;
    startNewMatch(); // Start a new match with the selected mode
  });
});

newMatchBtn.addEventListener("click", startNewMatch);
resetGameBtn.addEventListener("click", resetAllScores);

// Initialize game on page load
document.addEventListener("DOMContentLoaded", initializeGame);
