// Wait until the page is fully loaded
window.onload = function () {
  // Elements - Cyber Terminal
  const digitSlotsContainer = document.getElementById("digit-slots");
  const keypad = document.getElementById("terminal-keypad");
  const submitGuessBtn = document.getElementById("submit-guess");
  const resetGameBtn = document.getElementById("reset-game");
  const historyList = document.getElementById("history-list");
  const statusDisplay = document.getElementById("status-display");
  const pulseIndicator = document.querySelector(".pulse-indicator");
  
  // Modals Elements
  const helpTrigger = document.getElementById("help-trigger");
  const statsTrigger = document.getElementById("stats-trigger");
  const soundToggle = document.getElementById("sound-toggle");
  const helpModal = document.getElementById("help-modal");
  const statsModal = document.getElementById("stats-modal");
  const clearStatsBtn = document.getElementById("clear-stats-btn");
  
  // Stats display IDs
  const statsPlayedEl = document.getElementById("stats-played");
  const statsWinrateEl = document.getElementById("stats-winrate");
  const statsStreakEl = document.getElementById("stats-streak");
  const statsMaxStreakEl = document.getElementById("stats-maxstreak");
  const best3El = document.getElementById("best-3");
  const best4El = document.getElementById("best-4");
  const best5El = document.getElementById("best-5");

  // Sound Icon toggle svgs
  const soundOnIcon = document.getElementById("sound-on-icon");
  const soundOffIcon = document.getElementById("sound-off-icon");

  // Diff buttons
  const diffBtns = document.querySelectorAll(".diff-btn");

  // Legacy elements for backward compatibility
  const legacyGuessInput = document.getElementById("guess");
  const legacySubmitBtn = document.getElementById("submit");
  const legacyResetBtn = document.getElementById("reset");
  const legacyFeedbackList = document.getElementById("feedback-list");

  // Game States
  let codeLength = 4; // Default code length
  let secretCode = "";
  let guessCount = 0;
  let currentGuess = [];
  let isGameOver = false;
  let soundEnabled = true;

  // Load sound setting from localStorage
  if (localStorage.getItem("soundEnabled") !== null) {
    soundEnabled = localStorage.getItem("soundEnabled") === "true";
    updateSoundIcons();
  }

  // --- AUDIO SYNTH ENGINE (Web Audio API) ---
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSynthSound(type) {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'backspace') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.08);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(130, now);
        gainNode.gain.setValueAtTime(0.12, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'win') {
        // Retro win chime: C4 -> E4 -> G4 -> C5
        const notes = [261.63, 329.63, 392.00, 523.25];
        const duration = 0.12;
        notes.forEach((freq, idx) => {
          const noteOsc = audioCtx.createOscillator();
          const noteGain = audioCtx.createGain();
          noteOsc.connect(noteGain);
          noteGain.connect(audioCtx.destination);
          
          noteOsc.type = 'square';
          noteOsc.frequency.setValueAtTime(freq, now + idx * duration);
          
          noteGain.gain.setValueAtTime(0.05, now + idx * duration);
          noteGain.gain.linearRampToValueAtTime(0.005, now + idx * duration + duration);
          
          noteOsc.start(now + idx * duration);
          noteOsc.stop(now + idx * duration + duration);
        });
      }
    } catch (e) {
      console.warn("Audio Context blocked or unsupported:", e);
    }
  }

  // --- CONFETTI EFFECT ENGINE ---
  let confettiActive = false;
  let confettiParticles = [];
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class ConfettiParticle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * -canvas.height - 20;
      this.size = Math.random() * 8 + 6;
      this.color = ['#00f0ff', '#ffb703', '#39ff14', '#ff007f', '#ffffff'][Math.floor(Math.random() * 5)];
      this.speedX = Math.random() * 4 - 2;
      this.speedY = Math.random() * 5 + 3;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 10 - 5;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.rotation += this.rotationSpeed;
      if (this.y > canvas.height) {
        this.y = -20;
        this.x = Math.random() * canvas.width;
      }
    }
    
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI / 180);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
      ctx.restore();
    }
  }

  function startConfetti() {
    resizeCanvas();
    confettiParticles = [];
    for (let i = 0; i < 80; i++) {
      confettiParticles.push(new ConfettiParticle());
    }
    confettiActive = true;
    requestAnimationFrame(updateConfetti);
  }

  function stopConfetti() {
    confettiActive = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function updateConfetti() {
    if (!confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(updateConfetti);
  }

  window.addEventListener('resize', () => {
    if (confettiActive) resizeCanvas();
  });

  // --- STATISTICS SYSTEM ---
  let gameStats = {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    bestAttempts: {
      3: null,
      4: null,
      5: null
    }
  };

  function loadStats() {
    const saved = localStorage.getItem("code_breaker_stats");
    if (saved) {
      try {
        gameStats = JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved statistics", e);
      }
    }
    renderStats();
  }

  function saveStats() {
    localStorage.setItem("code_breaker_stats", JSON.stringify(gameStats));
    renderStats();
  }

  function renderStats() {
    statsPlayedEl.textContent = gameStats.played;
    
    const rate = gameStats.played > 0 ? Math.round((gameStats.won / gameStats.played) * 100) : 0;
    statsWinrateEl.textContent = `${rate}%`;
    statsStreakEl.textContent = gameStats.currentStreak;
    statsMaxStreakEl.textContent = gameStats.maxStreak;
    
    best3El.textContent = gameStats.bestAttempts[3] ? `${gameStats.bestAttempts[3]} tries` : "--";
    best4El.textContent = gameStats.bestAttempts[4] ? `${gameStats.bestAttempts[4]} tries` : "--";
    best5El.textContent = gameStats.bestAttempts[5] ? `${gameStats.bestAttempts[5]} tries` : "--";
  }

  function recordGameResult(won, attempts) {
    gameStats.played += 1;
    if (won) {
      gameStats.won += 1;
      gameStats.currentStreak += 1;
      if (gameStats.currentStreak > gameStats.maxStreak) {
        gameStats.maxStreak = gameStats.currentStreak;
      }
      
      const best = gameStats.bestAttempts[codeLength];
      if (best === null || attempts < best) {
        gameStats.bestAttempts[codeLength] = attempts;
      }
    } else {
      gameStats.currentStreak = 0;
    }
    saveStats();
  }

  // --- GAME LOGIC ---

  // Generate a random code with unique digits
  function generateCode(length) {
    let digits = [];
    while (digits.length < length) {
      let randomDigit = Math.floor(Math.random() * 10);
      if (!digits.includes(randomDigit)) {
        digits.push(randomDigit.toString());
      }
    }
    return digits.join("");
  }

  // Draw visual digit slots
  function initDigitSlots() {
    digitSlotsContainer.innerHTML = "";
    for (let i = 0; i < codeLength; i++) {
      const slot = document.createElement("div");
      slot.className = "digit-slot";
      slot.dataset.index = i;
      // Add first slot as active when reset
      if (i === 0) slot.classList.add("active");
      digitSlotsContainer.appendChild(slot);
    }
  }

  // Update digit slots content
  function updateDigitSlots() {
    const slots = document.querySelectorAll(".digit-slot");
    slots.forEach((slot, idx) => {
      slot.classList.remove("active", "filled");
      
      if (currentGuess[idx] !== undefined) {
        slot.textContent = currentGuess[idx];
        slot.classList.add("filled");
      } else {
        slot.textContent = "";
        if (idx === currentGuess.length && !isGameOver) {
          slot.classList.add("active");
        }
      }
    });

    // Toggle submit button state depending on guess completeness
    submitGuessBtn.disabled = currentGuess.length !== codeLength;
    
    // Sync to legacy input for compatibility
    legacyGuessInput.value = currentGuess.join("");
  }

  // Update virtual keypad button statuses (disable already typed digits)
  function updateKeypadStates() {
    const keys = keypad.querySelectorAll(".key-btn:not(.action-key)");
    keys.forEach(button => {
      const keyVal = button.dataset.key;
      if (isGameOver) {
        button.disabled = true;
      } else {
        // Disable button if digit is already in current guess
        button.disabled = currentGuess.includes(keyVal);
      }
    });
  }

  // Handle typing digits
  function enterDigit(digit) {
    if (isGameOver) return;
    if (currentGuess.length >= codeLength) return;
    
    if (currentGuess.includes(digit)) {
      playSynthSound('error');
      // Briefly animate error pulse on display
      digitSlotsContainer.style.animation = "shake 0.2s ease-in-out";
      setTimeout(() => {
        digitSlotsContainer.style.animation = "";
      }, 200);
      return;
    }

    playSynthSound('click');
    currentGuess.push(digit);
    updateDigitSlots();
    updateKeypadStates();
  }

  // Handle backspace
  function handleBackspace() {
    if (isGameOver) return;
    if (currentGuess.length === 0) return;

    playSynthSound('backspace');
    currentGuess.pop();
    updateDigitSlots();
    updateKeypadStates();
  }

  // Handle Submit Guess
  function submitGuess() {
    if (isGameOver) return;
    if (currentGuess.length !== codeLength) {
      playSynthSound('error');
      return;
    }

    guessCount++;
    const guessString = currentGuess.join("");

    // Analyze Bulls and Cows
    let bulls = 0;
    let cows = 0;
    for (let i = 0; i < codeLength; i++) {
      if (guessString[i] === secretCode[i]) {
        bulls++;
      } else if (secretCode.includes(guessString[i])) {
        cows++;
      }
    }

    // Add entry to GUI lists
    addHistoryRow(guessString, bulls, cows);

    // Sync legacy feedback lists
    if (legacyFeedbackList) {
      const li = document.createElement("li");
      if (bulls === codeLength) {
        li.textContent = `🎉 You cracked the code in ${guessCount} tries!`;
      } else {
        li.textContent = `✅ ${bulls} correct, 🔄 ${cows} misplaced`;
      }
      legacyFeedbackList.prepend(li);
    }

    if (bulls === codeLength) {
      // Game Won!
      isGameOver = true;
      playSynthSound('win');
      startConfetti();
      
      pulseIndicator.className = "pulse-indicator success";
      statusDisplay.textContent = `SUCCESS: CODE CRACKED IN ${guessCount} TRIES!`;
      
      recordGameResult(true, guessCount);
      updateKeypadStates();
      submitGuessBtn.disabled = true;

      // Animate slots success
      const slots = document.querySelectorAll(".digit-slot");
      slots.forEach((s, idx) => {
        s.style.borderColor = "var(--color-matrix-green)";
        s.style.boxShadow = "var(--shadow-neon-green)";
        s.style.animation = `pulse 1s infinite alternate ${idx * 0.1}s`;
      });
    } else {
      // Reset input state for next guess
      currentGuess = [];
      updateDigitSlots();
      updateKeypadStates();
      
      statusDisplay.textContent = `GUESS #${guessCount}: ${bulls} BULLS, ${cows} COWS. TRY AGAIN.`;
      
      // Animate wrong guess slot indicator
      const slots = document.querySelectorAll(".digit-slot");
      slots.forEach(s => {
        s.style.borderColor = "var(--color-hot-magenta)";
        setTimeout(() => {
          if (!isGameOver) {
            s.style.borderColor = "";
          }
        }, 300);
      });
    }
  }

  // Add a history item to the console
  function addHistoryRow(guess, bulls, cows) {
    const li = document.createElement("li");
    
    const guessSpan = document.createElement("span");
    guessSpan.className = "history-guess";
    guessSpan.textContent = guess;

    const badgesContainer = document.createElement("span");
    badgesContainer.className = "history-feedback-badges";

    if (bulls === codeLength) {
      const winBadge = document.createElement("span");
      winBadge.className = "badge badge-win";
      winBadge.textContent = "FIREWALL BROKEN";
      badgesContainer.appendChild(winBadge);
    } else {
      const bullsBadge = document.createElement("span");
      bullsBadge.className = "badge badge-bulls";
      bullsBadge.textContent = `${bulls} B`;
      bullsBadge.title = `${bulls} Bulls (Perfect Position)`;

      const cowsBadge = document.createElement("span");
      cowsBadge.className = "badge badge-cows";
      cowsBadge.textContent = `${cows} C`;
      cowsBadge.title = `${cows} Cows (Wrong Position)`;

      badgesContainer.appendChild(bullsBadge);
      badgesContainer.appendChild(cowsBadge);
    }

    li.appendChild(guessSpan);
    li.appendChild(badgesContainer);
    historyList.prepend(li);
  }

  // Reset Game
  function resetGame() {
    secretCode = generateCode(codeLength);
    guessCount = 0;
    currentGuess = [];
    isGameOver = false;
    stopConfetti();

    // Reset status
    pulseIndicator.className = "pulse-indicator";
    statusDisplay.textContent = "TERMINAL ACTIVE: AWAITING INPUT";

    // Clean lists
    historyList.innerHTML = "";
    if (legacyFeedbackList) legacyFeedbackList.innerHTML = "";

    // Redraw slots and enable buttons
    initDigitSlots();
    updateDigitSlots();
    updateKeypadStates();
  }

  // --- ACTION KEY BINDINGS ---

  // Handle on-screen keypad inputs
  keypad.addEventListener("click", function(e) {
    const button = e.target.closest(".key-btn");
    if (!button) return;

    const keyValue = button.dataset.key;
    if (!keyValue) return;

    if (keyValue === "backspace") {
      handleBackspace();
    } else if (button.id === "submit-guess") {
      submitGuess();
    } else {
      enterDigit(keyValue);
    }
  });

  // Physical Keyboard handler
  document.addEventListener("keydown", function (e) {
    // Disable capture if modal overlays are open
    if (helpModal.classList.contains("open") || statsModal.classList.contains("open")) {
      return;
    }

    if (e.key >= "0" && e.key <= "9") {
      enterDigit(e.key);
    } else if (e.key === "Backspace") {
      handleBackspace();
    } else if (e.key === "Enter") {
      if (currentGuess.length === codeLength) {
        submitGuess();
      } else {
        playSynthSound('error');
      }
    }
  });

  // Sound Toggle Handler
  soundToggle.addEventListener("click", function() {
    soundEnabled = !soundEnabled;
    localStorage.setItem("soundEnabled", soundEnabled);
    updateSoundIcons();
    playSynthSound('click');
  });

  function updateSoundIcons() {
    if (soundEnabled) {
      soundOnIcon.classList.remove("hidden");
      soundOffIcon.classList.add("hidden");
      soundToggle.classList.remove("active");
    } else {
      soundOnIcon.classList.add("hidden");
      soundOffIcon.classList.remove("hidden");
      soundToggle.classList.add("active");
    }
  }

  // Difficulty selections
  diffBtns.forEach(btn => {
    btn.addEventListener("click", function() {
      const len = parseInt(this.dataset.length);
      if (len !== codeLength) {
        diffBtns.forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        codeLength = len;
        playSynthSound('click');
        resetGame();
      }
    });
  });

  // Reset Trigger
  resetGameBtn.addEventListener("click", function() {
    playSynthSound('click');
    resetGame();
  });

  // Modals actions
  helpTrigger.addEventListener("click", () => {
    playSynthSound('click');
    helpModal.classList.add("open");
  });

  statsTrigger.addEventListener("click", () => {
    playSynthSound('click');
    statsModal.classList.add("open");
  });

  // Close Modals
  const closeModalBtns = document.querySelectorAll(".close-btn");
  closeModalBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      playSynthSound('click');
      helpModal.classList.remove("open");
      statsModal.classList.remove("open");
    });
  });

  // Close modals when clicking overlay background
  const modals = document.querySelectorAll(".modal-overlay");
  modals.forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        playSynthSound('click');
        modal.classList.remove("open");
      }
    });
  });

  // Reset Statistics
  clearStatsBtn.addEventListener("click", () => {
    playSynthSound('error');
    if (confirm("Reset decryption history and performance metrics? This cannot be undone.")) {
      gameStats = {
        played: 0,
        won: 0,
        currentStreak: 0,
        maxStreak: 0,
        bestAttempts: { 3: null, 4: null, 5: null }
      };
      saveStats();
    }
  });

  // --- SYNCHRONIZE LEGACY AND COMPATIBILITY ---
  // Sync when something triggers legacy triggers
  if (legacySubmitBtn) {
    legacySubmitBtn.addEventListener("click", function() {
      // If legacy input was populated, sync it
      if (legacyGuessInput.value) {
        const chars = legacyGuessInput.value.split("").filter(c => c >= '0' && c <= '9');
        currentGuess = chars.slice(0, codeLength);
        updateDigitSlots();
        updateKeypadStates();
      }
      submitGuess();
    });
  }

  if (legacyResetBtn) {
    legacyResetBtn.addEventListener("click", resetGame);
  }

  // Start initialization
  loadStats();
  resetGame();
};