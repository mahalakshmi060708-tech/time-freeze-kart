import { Game } from "../game.js";

const canvas = document.querySelector("#game-canvas");
const statusElement = document.querySelector("#game-status");
const restartButton = document.querySelector("#restart-level");
const nextLevelButton = document.querySelector("#next-level");
const levelLabel = document.querySelector("#level-label");
const levelNote = document.querySelector("#level-note");
const levelSelectElements = {
  overlay: document.querySelector("#level-select-screen"),
  grid: document.querySelector("#level-grid"),
  summary: document.querySelector("#level-select-summary"),
  openButton: document.querySelector("#open-level-select"),
  closeButton: document.querySelector("#close-level-select"),
};

function showError(error) {
  console.error("Time Freeze Kart failed to start:", error);
  if (statusElement) {
    statusElement.textContent = `Unable to start the game: ${error.message}`;
    statusElement.dataset.error = "true";
  }
}

if (!(canvas instanceof HTMLCanvasElement) || !statusElement || !restartButton || !nextLevelButton
  || !levelLabel || !levelNote) {
  showError(new Error("A required game canvas, level display, or control is missing from the page."));
} else {
  try {
    const game = new Game(
      canvas,
      statusElement,
      showError,
      restartButton,
      nextLevelButton,
      levelLabel,
      levelNote,
      levelSelectElements,
    );
    game.start();
  } catch (error) {
    showError(error);
  }
}
