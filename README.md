# 📡 CODE_BREAKER: Cyber Decryption Terminal (Digit Finder)

An immersive, cyberpunk-themed code-breaking game where your objective is to bypass security firewalls by decrypting a secret numerical passcode. Based on the classic logical game **Bulls and Cows**, this terminal challenges you to guess a sequence of unique digits within a set difficulty.

![Code Breaker Banner](https://img.shields.io/badge/Theme-Cyberpunk-39ff14?style=for-the-badge)
![Tech-Stack](https://img.shields.io/badge/Tech-HTML5%20%7C%20CSS3%20%7C%20JS-blue?style=for-the-badge)

---

## 🎮 Game Rules
1. **Choose Your Complexity**: Set the passcode length to **3, 4, or 5 digits**.
2. **Submit Your Decryption Code**: Enter a sequence of unique digits using the terminal keypad.
3. **Analyze the Feedback**:
   - **🟢 Bulls (Perfect Position)**: Digits that are correct and in the right position.
   - **🟡 Cows (Wrong Position)**: Digits that are correct but in the wrong position.
4. **Crack the Code**: Use logic to identify all numbers and their positions to gain access!

---

## ✨ Features
- **Cyberpunk Terminal Aesthetic**: Rich dark themes, animated background grid, scanline overlays, neon accents, and interactive glowing buttons.
- **Audio Synthesizer Engine**: Immersive sound effects (key clicks, backspace, errors, and victory chimes) generated entirely using the native **Web Audio API**—no external audio files required!
- **Persistent Statistics Dashboard**: Tracks total runs, win rate percentage, current/max streaks, and your record minimal attempts across all difficulties (stored locally via `localStorage`).
- **Interactive Confetti Engine**: A custom HTML5 Canvas particle system triggers a cascade of digital rain/confetti upon successful decryption.
- **Dynamic Difficulty**: Adjust the target digit length dynamically mid-session.
- **Virtual and Physical Keypad**: Fully responsive layouts supporting mouse, touch, and physical keyboard inputs (numeric keys, Backspace, and Enter).

---

## 🛠️ Technology Stack
- **HTML5**: Semantic structure and Canvas rendering.
- **CSS3 (Vanilla)**: Glassmorphic containers, scanline animations, grid backdrops, custom themes, and keyframe animations.
- **JavaScript (ES6+)**: Custom game state management, Web Audio API synthesis, Particle Canvas system, and localStorage telemetry.

---

## 🚀 How to Run Locally
Since this is a client-side vanilla web application, no complex build tools or servers are required!
1. Clone this repository:
   ```bash
   git clone https://github.com/darshannaik019/Digit-Finder.git
   ```
2. Open `index.html` in your favorite web browser, or serve it using a local server extension (e.g., Live Server in VS Code).

---

## 📂 Project Structure
- `index.html` - Core markup and terminal layout
- `style.css` - Custom styling, neon themes, and screen effects
- `script.js` - Logic engine, audio synthesizer, and statistics manager
- `.gitignore` - Ignores local configuration and cache files (like `.vscode/`)