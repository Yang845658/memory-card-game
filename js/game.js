/**
 * Memory Card Game - 记忆翻牌配对游戏
 * @version 1.0.0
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

    // 卡片图案（使用 emoji）
    this.cardSymbols = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎧'];

    this.init();
  }

  init() {
    this.createBoard();
    this.bindEvents();
    this.updateDisplay();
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

    if (gameBoard) {
      gameBoard.addEventListener('click', (e) => this.handleCardClick(e));
    }

    if (restartBtn) {
      restartBtn.addEventListener('click', () => this.restart());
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
    }

    // 检查是否可以翻转
    if (this.isProcessing) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (this.flippedCards.length >= 2) return;

    // 翻转卡片
    this.flipCard(card);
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
        this.matchedPairs++;
        this.flippedCards = [];
        this.isProcessing = false;

        // 检查游戏结束
        if (this.matchedPairs === this.totalPairs) {
          this.endGame();
        }
      }, 500);
    } else {
      // 配对失败
      setTimeout(() => {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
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

    setTimeout(() => {
      alert(`🎉 恭喜获胜！\n\n⏱️ 用时: ${this.formatTime(this.timer)}\n🎯 步数: ${this.moves}`);
    }, 300);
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
