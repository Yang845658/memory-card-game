/**
 * Memory Card Game - 记忆翻牌配对游戏
 * @version 1.2.0
 * @updated 2026-03-19
 */

class MemoryGame {
  constructor() {
    this.cards = [];
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.totalPairs = 8;
    this.moves = 0;
    this.timer = 0;
    this.timerInterval = null;
    this.isGameActive = false;
    this.isProcessing = false;
    this.isPaused = false;
    this.soundEnabled = true;
    this.difficulty = 'medium';
    this.hintsUsed = 0;
    this.maxHints = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.animationsEnabled = true;

    // 卡片图案（使用 emoji）
    this.allSymbols = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎧', '🎲', '🎰', '🎳', '🏆'];

    // 难度配置
    this.difficultyConfig = {
      easy: { pairs: 4, gridCols: 4 },
      medium: { pairs: 8, gridCols: 4 },
      hard: { pairs: 12, gridCols: 6 }
    };

    // 音频上下文
    this.audioContext = null;

    // 最佳成绩
    this.bestScores = this.loadBestScores();

    // 主题设置
    this.darkMode = this.loadTheme();

    // 动画设置
    this.animationsEnabled = this.loadAnimations();

    this.init();
  }

  init() {
    this.applyTheme();
    this.bindEvents();
    this.updateBestScoreDisplay();
  }

  /**
   * 加载主题设置
   */
  loadTheme() {
    try {
      return localStorage.getItem('memoryGameDarkMode') === 'true';
    } catch (e) {
      return false;
    }
  }

  /**
   * 保存主题设置
   */
  saveTheme() {
    try {
      localStorage.setItem('memoryGameDarkMode', this.darkMode);
    } catch (e) {}
  }

  /**
   * 加载动画设置
   */
  loadAnimations() {
    try {
      return localStorage.getItem('memoryGameAnimations') !== 'false';
    } catch (e) {
      return true;
    }
  }

  /**
   * 保存动画设置
   */
  saveAnimations() {
    try {
      localStorage.setItem('memoryGameAnimations', this.animationsEnabled);
    } catch (e) {}
  }

  /**
   * 切换动画
   */
  toggleAnimations() {
    this.animationsEnabled = !this.animationsEnabled;
    this.saveAnimations();
    document.body.classList.toggle('no-animations', !this.animationsEnabled);
  }

  /**
   * 应用主题
   */
  applyTheme() {
    document.body.classList.toggle('dark-theme', this.darkMode);
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.textContent = this.darkMode ? '☀️' : '🌙';
    }
  }

  /**
   * 切换主题
   */
  toggleTheme() {
    this.darkMode = !this.darkMode;
    this.saveTheme();
    this.applyTheme();
  }

  /**
   * 显示提示
   */
  showHint() {
    if (this.hintsUsed >= this.maxHints) {
      alert('💡 提示次数已用完！');
      return;
    }

    // 找出一对未匹配的卡片
    const unmatchedCards = Array.from(document.querySelectorAll('.card:not(.matched):not(.flipped)'));
    if (unmatchedCards.length < 2) return;

    // 随机选择一张卡片
    const card1 = unmatchedCards[Math.floor(Math.random() * unmatchedCards.length)];
    const symbol = card1.dataset.symbol;

    // 找到配对的卡片
    const card2 = unmatchedCards.find(c => c !== card1 && c.dataset.symbol === symbol);
    if (!card2) return;

    // 高亮显示这对卡片
    card1.classList.add('hint');
    card2.classList.add('hint');

    this.hintsUsed++;

    setTimeout(() => {
      card1.classList.remove('hint');
      card2.classList.remove('hint');
    }, 1500);
  }

  /**
   * 显示连击提示
   */
  showCombo(count) {
    const comboEl = document.createElement('div');
    comboEl.className = 'combo-indicator';
    comboEl.textContent = `🔥 ${count}连击！`;
    document.body.appendChild(comboEl);

    setTimeout(() => comboEl.remove(), 1000);
  }

  /**
   * 加载最佳成绩
   */
  loadBestScores() {
    try {
      const saved = localStorage.getItem('memoryGameBestScores');
      return saved ? JSON.parse(saved) : { easy: null, medium: null, hard: null };
    } catch (e) {
      return { easy: null, medium: null, hard: null };
    }
  }

  /**
   * 保存最佳成绩
   */
  saveBestScore() {
    const current = this.bestScores[this.difficulty];
    const newScore = { moves: this.moves, time: this.timer };
    
    // 如果没有最佳成绩，或者新成绩更好（步数更少）
    if (!current || this.moves < current.moves) {
      this.bestScores[this.difficulty] = newScore;
      try {
        localStorage.setItem('memoryGameBestScores', JSON.stringify(this.bestScores));
      } catch (e) {
        console.warn('无法保存最佳成绩');
      }
    }
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 难度选择按钮
    document.querySelectorAll('.btn-difficulty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.startGame(e.target.closest('.btn-difficulty').dataset.difficulty);
      });
    });

    // 帮助按钮
    const helpBtn = document.getElementById('help-btn');
    const closeHelp = document.getElementById('close-help');
    const helpModal = document.getElementById('help-modal');

    if (helpBtn) {
      helpBtn.addEventListener('click', () => {
        helpModal.style.display = 'flex';
      });
    }

    if (closeHelp) {
      closeHelp.addEventListener('click', () => {
        helpModal.style.display = 'none';
      });
    }

    // 暂停按钮
    const pauseBtn = document.getElementById('pause-btn');
    const resumeBtn = document.getElementById('resume-btn');
    const quitBtn = document.getElementById('quit-btn');
    const pauseModal = document.getElementById('pause-modal');

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => this.pauseGame());
    }

    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => this.resumeGame());
    }

    if (quitBtn) {
      quitBtn.addEventListener('click', () => this.quitGame());
    }

    // 音效开关
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => this.toggleSound());
    }

    // 主题切换
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // 提示按钮
    const hintBtn = document.getElementById('hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => this.showHint());
    }

    // 重新开始
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.restart());
    }

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
      if (e.key === 'p' || e.key === 'P') {
        if (this.isGameActive) this.pauseGame();
      }
      if (e.key === 'r' || e.key === 'R') {
        if (this.isGameActive) this.restart();
      }
    });
  }

  /**
   * 开始游戏
   */
  startGame(difficulty) {
    this.difficulty = difficulty;
    const config = this.difficultyConfig[difficulty];
    this.totalPairs = config.pairs;

    // 隐藏开始界面，显示游戏板
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('game-board').style.display = 'grid';
    document.getElementById('game-controls').style.display = 'flex';

    // 设置网格列数
    document.getElementById('game-board').style.gridTemplateColumns = `repeat(${config.gridCols}, 1fr)`;

    // 初始化音频
    this.initAudio();

    // 创建游戏板
    this.createBoard();
    this.bindGameEvents();
    this.updateDisplay();
    this.updateBestScoreDisplay();
  }

  /**
   * 绑定游戏事件
   */
  bindGameEvents() {
    const gameBoard = document.getElementById('game-board');

    if (gameBoard) {
      // 点击事件
      gameBoard.addEventListener('click', (e) => this.handleCardClick(e));
      
      // 触摸事件优化
      gameBoard.addEventListener('touchstart', (e) => {
        const card = e.target.closest('.card');
        if (card && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
          e.preventDefault();
        }
      }, { passive: false });

      // 键盘导航
      gameBoard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleCardClick(e);
        }
      });
    }
  }

  /**
   * 暂停游戏
   */
  pauseGame() {
    if (!this.isGameActive) return;
    this.isPaused = true;
    clearInterval(this.timerInterval);
    document.getElementById('pause-modal').style.display = 'flex';
  }

  /**
   * 继续游戏
   */
  resumeGame() {
    this.isPaused = false;
    document.getElementById('pause-modal').style.display = 'none';
    this.startTimer();
  }

  /**
   * 退出游戏
   */
  quitGame() {
    this.isPaused = false;
    this.isGameActive = false;
    clearInterval(this.timerInterval);
    
    // 重置状态
    this.cards = [];
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.moves = 0;
    this.timer = 0;

    // 显示开始界面
    document.getElementById('pause-modal').style.display = 'none';
    document.getElementById('game-board').style.display = 'none';
    document.getElementById('game-controls').style.display = 'none';
    document.getElementById('start-screen').style.display = 'block';
  }

  /**
   * 初始化音频上下文
   */
  initAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  /**
   * 播放音效
   */
  playSound(type) {
    if (!this.soundEnabled || !this.audioContext) return;

    // 恢复音频上下文
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    switch (type) {
      case 'flip':
        oscillator.frequency.value = 400;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.1);
        break;
      case 'match':
        oscillator.frequency.value = 600;
        gainNode.gain.value = 0.15;
        oscillator.start();
        setTimeout(() => {
          oscillator.frequency.value = 800;
        }, 100);
        oscillator.stop(this.audioContext.currentTime + 0.2);
        break;
      case 'fail':
        oscillator.frequency.value = 200;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.15);
        break;
      case 'win':
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
          setTimeout(() => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.value = freq;
            gain.gain.value = 0.15;
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.15);
          }, i * 150);
        });
        return;
    }
  }

  /**
   * 切换音效
   */
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
      soundToggle.textContent = this.soundEnabled ? '🔊' : '🔇';
      soundToggle.setAttribute('aria-label', this.soundEnabled ? '关闭音效' : '开启音效');
    }
  }

  /**
   * 创建游戏板
   */
  createBoard() {
    const gameBoard = document.getElementById('game-board');
    if (!gameBoard) return;

    // 选择卡片图案
    const symbols = this.allSymbols.slice(0, this.totalPairs);
    this.cards = [...symbols, ...symbols];
    this.shuffleCards();

    // 渲染卡片
    gameBoard.innerHTML = '';
    this.cards.forEach((symbol, index) => {
      const card = this.createCardElement(symbol, index);
      gameBoard.appendChild(card);
    });
  }

  /**
   * 洗牌算法（Fisher-Yates）
   */
  shuffleCards() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  /**
   * 创建卡片 DOM 元素
   */
  createCardElement(symbol, index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = index;
    card.dataset.symbol = symbol;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `卡片 ${index + 1}，点击翻转`);
    card.setAttribute('tabindex', '0');

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">${symbol}</div>
      </div>
    `;

    return card;
  }

  /**
   * 处理卡片点击
   */
  handleCardClick(event) {
    if (this.isPaused) return;

    const card = event.target.closest('.card');
    if (!card) return;

    // 首次点击开始计时
    if (!this.isGameActive && this.moves === 0) {
      this.isGameActive = true;
      this.startTimer();
    }

    // 检查是否可以翻转
    if (this.isProcessing) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (this.flippedCards.length >= 2) return;

    // 翻转卡片
    this.flipCard(card);
    this.playSound('flip');
    this.flippedCards.push(card);

    // 检查配对
    if (this.flippedCards.length === 2) {
      this.moves++;
      this.updateDisplay();
      this.checkMatch();
    }
  }

  /**
   * 翻转卡片
   */
  flipCard(card) {
    card.classList.add('flipped');
    card.setAttribute('aria-label', `卡片 ${card.dataset.symbol}，已翻开`);
  }

  /**
   * 检查配对
   */
  checkMatch() {
    this.isProcessing = true;
    const [card1, card2] = this.flippedCards;
    const symbol1 = card1.dataset.symbol;
    const symbol2 = card2.dataset.symbol;

    if (symbol1 === symbol2) {
      // 配对成功
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;

      setTimeout(() => {
        card1.classList.add('matched');
        card2.classList.add('matched');
        card1.setAttribute('aria-label', `卡片 ${symbol1}，已匹配`);
        card2.setAttribute('aria-label', `卡片 ${symbol2}，已匹配`);
        this.matchedPairs++;
        this.flippedCards = [];
        this.isProcessing = false;
        this.playSound('match');

        // 显示连击提示
        if (this.combo >= 2) {
          this.showCombo(this.combo);
        }

        // 检查游戏结束
        if (this.matchedPairs === this.totalPairs) {
          this.endGame();
        }
      }, 500);
    } else {
      // 配对失败 - 重置连击
      this.combo = 0;
      this.playSound('fail');
      setTimeout(() => {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        card1.setAttribute('aria-label', `卡片 ${parseInt(card1.dataset.index) + 1}，点击翻转`);
        card2.setAttribute('aria-label', `卡片 ${parseInt(card2.dataset.index) + 1}，点击翻转`);
        this.flippedCards = [];
        this.isProcessing = false;
      }, 1000);
    }
  }

  /**
   * 开始计时
   */
  startTimer() {
    this.timerInterval = setInterval(() => {
      if (!this.isPaused) {
        this.timer++;
        this.updateDisplay();
      }
    }, 1000);
  }

  /**
   * 结束游戏
   */
  endGame() {
    this.isGameActive = false;
    clearInterval(this.timerInterval);
    this.saveBestScore();
    this.playSound('win');
    this.updateBestScoreDisplay();

    setTimeout(() => {
      this.showWinModal();
    }, 300);
  }

  /**
   * 显示胜利模态框
   */
  showWinModal() {
    const modal = document.createElement('div');
    modal.className = 'win-modal';
    modal.innerHTML = `
      <div class="win-modal-content">
        <h2>🎉 恭喜获胜！</h2>
        <div class="win-stats">
          <p>⏱️ 用时: <strong>${this.formatTime(this.timer)}</strong></p>
          <p>🎯 步数: <strong>${this.moves}</strong></p>
          <p>🔥 最高连击: <strong>${this.maxCombo}</strong></p>
          <p>💡 使用提示: <strong>${this.hintsUsed}</strong></p>
          <p>⭐ 评分: <strong>${this.getStarRating()}</strong></p>
        </div>
        <div class="win-buttons">
          <button class="btn btn-primary" onclick="this.closest('.win-modal').remove(); document.getElementById('restart-btn').click();">
            🔄 再玩一次
          </button>
          <button class="btn btn-secondary" onclick="this.closest('.win-modal').remove(); window.game.quitGame();">
            🏠 返回主页
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  /**
   * 获取星级评分
   */
  getStarRating() {
    const optimalMoves = this.totalPairs;
    if (this.moves <= optimalMoves + 2) return '⭐⭐⭐';
    if (this.moves <= optimalMoves + 8) return '⭐⭐';
    return '⭐';
  }

  /**
   * 重新开始
   */
  restart() {
    // 清除状态
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.moves = 0;
    this.timer = 0;
    this.isGameActive = false;
    this.isProcessing = false;
    this.isPaused = false;
    this.hintsUsed = 0;
    this.combo = 0;
    this.maxCombo = 0;

    clearInterval(this.timerInterval);

    // 移除模态框
    document.querySelectorAll('.win-modal').forEach(m => m.remove());

    // 重新创建游戏板
    this.createBoard();
    this.updateDisplay();
  }

  /**
   * 更新显示
   */
  updateDisplay() {
    const movesElement = document.getElementById('moves');
    const timerElement = document.getElementById('timer');
    const pairsElement = document.getElementById('pairs');

    if (movesElement) movesElement.textContent = this.moves;
    if (timerElement) timerElement.textContent = this.formatTime(this.timer);
    if (pairsElement) pairsElement.textContent = `${this.matchedPairs}/${this.totalPairs}`;
  }

  /**
   * 更新最佳成绩显示
   */
  updateBestScoreDisplay() {
    const bestScoreElement = document.getElementById('best-score');
    if (bestScoreElement) {
      const best = this.bestScores[this.difficulty];
      bestScoreElement.textContent = best ? `${best.moves}步` : '--';
    }
  }

  /**
   * 格式化时间
   */
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
  window.game = new MemoryGame();
});