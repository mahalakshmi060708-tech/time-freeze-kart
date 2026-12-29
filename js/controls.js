const MOVEMENT_KEYS = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "KeyW", "KeyA", "KeyS", "KeyD",
]);

export function createControls(onPause) {
  const keys = new Set();
  let pausePressed = false;

  function handleKeyDown(event) {
    if (MOVEMENT_KEYS.has(event.code) || event.code === "Space") {
      event.preventDefault();
    }

    keys.add(event.code);
    if ((event.code === "Escape" || event.code === "KeyP") && !pausePressed) {
      pausePressed = true;
      onPause();
    }
  }

  function handleKeyUp(event) {
    keys.delete(event.code);
    if (event.code === "Escape" || event.code === "KeyP") {
      pausePressed = false;
    }
  }

  function handleBlur() {
    keys.clear();
    pausePressed = false;
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleBlur);

  return {
    read() {
      const horizontal = Number(keys.has("ArrowRight") || keys.has("KeyD"))
        - Number(keys.has("ArrowLeft") || keys.has("KeyA"));
      const vertical = Number(keys.has("ArrowDown") || keys.has("KeyS"))
        - Number(keys.has("ArrowUp") || keys.has("KeyW"));
      const magnitude = Math.hypot(horizontal, vertical) || 1;

      return {
        x: horizontal / magnitude,
        y: vertical / magnitude,
        freeze: keys.has("Space"),
      };
    },
    destroy() {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    },
  };
}
