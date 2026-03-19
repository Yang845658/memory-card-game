/**
 * Memory Card Game - 记忆翻牌配对游戏
 * @version 1.1.0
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
    this.soundEnabled = true;

    // 卡片图案（使用 emoji）
    this.cardSymbols = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎧'];

    // 音效（使用 Web Audio API）
    this.audioContext = null;

    this.init();
  }

  init() {
    this.createBoard();
    this.bindEvents();
    this.updateDisplay();
    this.initAudio();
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
        // 胜利音效序列
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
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
   * 创建游戏板
   */
  createBoard() {
    const gameBoard = document.getElementById('game-board');
    if (!gameBoard) return;

    // 创建卡片数组（每个图案两张）
    this.cards = [...this.cardSymbols, ...this.cardSymbols];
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
   * 绑定事件
   */
  bindEvents() {
    const gameBoard = document.getElementById('game-board');
    const restartBtn = document.getElementById('restart-btn');
    const soundToggle = document.getElementById('sound-toggle');

    if (gameBoard) {
      // 点击事件
      gameBoard.addEventListener('click', (e) => this.handleCardClick(e));
      
      // 触摸事件优化（防止 300ms 延迟）
      gameBoard.addEventListener('touchstart', (e) => {
        const card = e.target.closest('.card');
        if (card && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
          e.preventDefault();
        }
      }, { passive: false });

      // 键盘导航支持
      gameBoard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const card = e.target.closest('.card');
          if (card) {
            this.handleCardClick(e);
          }
        }
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.restart());
    }

    if (soundToggle) {
      soundToggle.addEventListener('click', () => this.toggleSound());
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
   * 处理卡片点击
   */
  handleCardClick(event) {
    const card = event.target.closest('.card');
    if (!card) return;

    // 游戏未开始或正在处理中
    if (!this.isGameActive && this.moves === 0) {
      this.startGame();
      // 恢复音频上下文（需要用户交互）
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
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
      setTimeout(() => {
        card1.classList.add('matched');
        card2.classList.add('matched');
        card1.setAttribute('aria-label', `卡片 ${symbol1}，已匹配`);
        card2.setAttribute('aria-label', `卡片 ${symbol2}，已匹配`);
        this.matchedPairs++;
        this.flippedCards = [];
        this.isProcessing = false;
        this.playSound('match');

        // 检查游戏结束
        if (this.matchedPairs === this.totalPairs) {
          this.endGame();
        }
      }, 500);
    } else {
      // 配对失败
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
   * 开始游戏
   */
  startGame() {
    this.isGameActive = true;
    this.startTimer();
  }

  /**
   * 开始计时
   */
  startTimer() {
    this.timerInterval = setInterval(() => {
      this.timer++;
      this.updateDisplay();
    }, 1000);
  }

  /**
   * 结束游戏
   */
  endGame() {
    this.isGameActive = false;
    clearInterval(this.timerInterval);
    this.playSound('win');

    setTimeout(() => {
      // 显示胜利模态框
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
          <p>⭐ 评分: <strong>${this.getStarRating()}</strong></p>
        </div>
        <button class="btn btn-primary" onclick="this.closest('.win-modal').remove(); document.getElementById('restart-btn').click();">
          再玩一次
        </button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  /**
   * 获取星级评分
   */
  getStarRating() {
    if (this.moves <= 10) return '⭐⭐⭐';
    if (this.moves <= 16) return '⭐⭐';
    return '⭐';
  }

  /**
   * 重新开始
   */
  restart() {
    // 重置状态
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.moves = 0;
    this.timer = 0;
    this.isGameActive = false;
    this.isProcessing = false;

    // 清除计时器
    clearInterval(this.timerInterval);

    // 移除胜利模态框
    const modal = document.querySelector('.win-modal');
    if (modal) modal.remove();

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
  new MemoryGame();
});