import { Game } from "../game.js";

const canvas = document.querySelector("#game-canvas");
const statusElement = document.querySelector("#game-status");
const restartButton = document.querySelector("#restart-level");

function showError(error) {
  console.error("Time Freeze Kart failed to start:", error);
  if (statusElement) {
    statusElement.textContent = `Unable to start the game: ${error.message}`;
    statusElement.dataset.error = "true";
  }
}

if (!(canvas instanceof HTMLCanvasElement) || !statusElement || !restartButton) {
  showError(new Error("The game canvas, status display, or restart button is missing from the page."));
} else {
  try {
    const game = new Game(canvas, statusElement, showError, restartButton);
    game.start();
  } catch (error) {
    showError(error);
  }
}
