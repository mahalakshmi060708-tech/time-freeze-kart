import { Game } from "../game.js";

const canvas = document.querySelector("#game-canvas");
const statusElement = document.querySelector("#game-status");

function showError(error) {
  console.error("Time Freeze Kart failed to start:", error);
  if (statusElement) {
    statusElement.textContent = `Unable to start the game: ${error.message}`;
    statusElement.dataset.error = "true";
  }
}

if (!(canvas instanceof HTMLCanvasElement) || !statusElement) {
  showError(new Error("The game canvas or status display is missing from the page."));
} else {
  try {
    const game = new Game(canvas, statusElement, showError);
    game.start();
  } catch (error) {
    showError(error);
  }
}
