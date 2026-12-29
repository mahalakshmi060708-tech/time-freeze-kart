const MOVEMENT_KEYS = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "KeyW", "KeyA", "KeyS", "KeyD",
]);

export function createControls(onPause, onRestart = () => {}) {
  const keys = new Set();
  let pausePressed = false;
  let freezePressed = false;

  function handleKeyDown(event) {
    if (MOVEMENT_KEYS.has(event.code)
      || event.code === "Space"
      || (event.code === "KeyR" && !event.ctrlKey && !event.metaKey && !event.altKey)) {
      event.preventDefault();
    }

    if (event.code === "KeyR" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
      onRestart();
    }

    if (event.code === "Space" && !keys.has("Space")) {
      freezePressed = true;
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
    freezePressed = false;
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleBlur);

  return {
    read() {
      const accelerate = keys.has("ArrowUp") || keys.has("KeyW");
      const brake = keys.has("ArrowDown") || keys.has("KeyS");
      const left = keys.has("ArrowLeft") || keys.has("KeyA");
      const right = keys.has("ArrowRight") || keys.has("KeyD");
      const activateFreeze = freezePressed;
      freezePressed = false;

      return {
        throttle: Number(accelerate) - Number(brake),
        steer: Number(right) - Number(left),
        activateFreeze,
      };
    },
    destroy() {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    },
  };
}
