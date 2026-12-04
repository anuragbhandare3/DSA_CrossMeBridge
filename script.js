/**
 * CROSS ME — Bridge Crossing Challenge
 * Educational DSA Game demonstrating Queue (FIFO) and Stack (LIFO).
 */

// ==================== DATA STRUCTURES ====================

/**
 * FIFO Queue class — source of truth for people waiting to cross.
 */
class Queue {
  constructor() {
    this._items = [];
  }

  enqueue(element) {
    this._items.push(element);
  }

  dequeue() {
    if (this.isEmpty()) return null;
    return this._items.shift();
  }

  peekFront() {
    return this.isEmpty() ? null : this._items[0];
  }

  peekRear() {
    return this.isEmpty() ? null : this._items[this._items.length - 1];
  }

  isEmpty() {
    return this._items.length === 0;
  }

  size() {
    return this._items.length;
  }

  getItems() {
    return this._items.slice();
  }
}

/**
 * LIFO Stack class — source of truth for temporary holding storage.
 */
class Stack {
  constructor() {
    this._items = [];
  }

  push(element) {
    this._items.push(element);
  }

  pop() {
    if (this.isEmpty()) return null;
    return this._items.pop();
  }

  peek() {
    return this.isEmpty() ? null : this._items[this._items.length - 1];
  }

  isEmpty() {
    return this._items.length === 0;
  }

  size() {
    return this._items.length;
  }

  getItems() {
    return this._items.slice();
  }
}

// ==================== GAME CONFIGURATION ====================

const PEOPLE_DATA = [
  { id: 'P1', heavy: false, weight: 1, damage: 5, points: 10, color: '#3b82f6' },
  { id: 'P2', heavy: false, weight: 1, damage: 5, points: 10, color: '#10b981' },
  { id: 'P3', heavy: false, weight: 1, damage: 5, points: 10, color: '#8b5cf6' },
  { id: 'P4', heavy: false, weight: 1, damage: 5, points: 10, color: '#ec4899' },
  { id: 'P5', heavy: true,  weight: 2, damage: 50, points: 25, color: '#f97316' },
  { id: 'P6', heavy: false, weight: 1, damage: 5, points: 10, color: '#06b6d4' },
  { id: 'P7', heavy: false, weight: 1, damage: 5, points: 10, color: '#eab308' },
];

const STACK_BONUS_POINTS = 50;
const CROSS_DURATION_MS = 850;

// ==================== CHARACTER SVG ILLUSTRATION ====================

function createCharacterSVG(person, size = 38) {
  const isHeavy = person.heavy;
  const w = isHeavy ? 38 : 30;
  const h = 44;
  const scale = size / 40;

  return `
    <svg viewBox="0 0 ${w} ${h}" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}" aria-label="${person.id}">
      <!-- Legs -->
      <rect x="${isHeavy ? 9 : 7}" y="29" width="${isHeavy ? 7 : 5}" height="12" rx="2" fill="#1b2a4a"/>
      <rect x="${isHeavy ? 22 : 18}" y="29" width="${isHeavy ? 7 : 5}" height="12" rx="2" fill="#1b2a4a"/>
      <!-- Body -->
      <rect x="${isHeavy ? 3 : 5}" y="15" width="${isHeavy ? 32 : 20}" height="17" rx="${isHeavy ? 8 : 6}" fill="${person.color}" stroke="#1b2a4a" stroke-width="2.2"/>
      <!-- Head -->
      <circle cx="${w / 2}" cy="10" r="${isHeavy ? 9.5 : 8.5}" fill="#fde68a" stroke="#1b2a4a" stroke-width="2"/>
      <!-- Eyes & Smile -->
      <circle cx="${w / 2 - 3}" cy="9" r="1.4" fill="#1b2a4a"/>
      <circle cx="${w / 2 + 3}" cy="9" r="1.4" fill="#1b2a4a"/>
      <path d="M ${w / 2 - 3} 12.5 Q ${w / 2} 15 ${w / 2 + 3} 12.5" stroke="#1b2a4a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>
  `;
}

// ==================== GAME CONTROLLER ====================

(() => {
  // Screens & Overlays
  const homeScreen = document.getElementById('home-screen');
  const howtoScreen = document.getElementById('howto-screen');
  const gameScreen = document.getElementById('game-screen');
  const winOverlay = document.getElementById('win-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');

  // Navigation Buttons
  const btnPlay = document.getElementById('btn-play');
  const btnHowToPlay = document.getElementById('btn-how-to-play');
  const btnHowtoHome = document.getElementById('btn-howto-home');
  const btnHowtoPlay = document.getElementById('btn-howto-play');
  const btnHome = document.getElementById('btn-home');
  const btnReset = document.getElementById('btn-reset');
  const btnWinAgain = document.getElementById('btn-win-again');
  const btnWinMenu = document.getElementById('btn-win-menu');
  const btnLoseAgain = document.getElementById('btn-lose-again');
  const btnLoseMenu = document.getElementById('btn-lose-menu');

  // Action Buttons
  const btnCross = document.getElementById('btn-cross');
  const btnPush = document.getElementById('btn-push');
  const btnPop = document.getElementById('btn-pop');
  const btnRear = document.getElementById('btn-rear');

  // UI Elements
  const scoreValueEl = document.getElementById('score-value');
  const healthFillEl = document.getElementById('health-fill');
  const healthTextEl = document.getElementById('health-text');
  const waitingCountEl = document.getElementById('waiting-count');
  const crossedCountEl = document.getElementById('crossed-count');
  const leftBankCharsEl = document.getElementById('left-bank-chars');
  const rightBankCharsEl = document.getElementById('right-bank-chars');
  const woodenBridgeEl = document.getElementById('wooden-bridge');
  const crossingActorEl = document.getElementById('crossing-actor');
  const statusBannerEl = document.getElementById('status-banner');

  const stackContainerEl = document.getElementById('stack-container');
  const stackTopLabelEl = document.getElementById('stack-top-label');
  const holdingSlotEl = document.getElementById('holding-slot');
  const heavyHintEl = document.getElementById('heavy-hint');
  const queueListEl = document.getElementById('queue-list');
  const opHistoryEl = document.getElementById('op-history');

  // Result Modal Elements
  const winScoreEl = document.getElementById('win-score');
  const winBonusEl = document.getElementById('win-bonus');
  const winHealthEl = document.getElementById('win-health');
  const winCrossedEl = document.getElementById('win-crossed');

  const loseScoreEl = document.getElementById('lose-score');
  const loseCrossedEl = document.getElementById('lose-crossed');
  const loseHealthEl = document.getElementById('lose-health');
  const loseWaitingEl = document.getElementById('lose-waiting');

  // Game State
  let queue = new Queue();
  let stack = new Stack();
  let holdingPerson = null;
  let crossedPeople = [];
  let bridgeHealth = 100;
  let score = 0;
  let stackBonusEarned = 0;
  let heavyWasPushed = false;
  let heavyWasReared = false;
  let isAnimating = false;
  let isGameEnded = false;
  let historyLog = [];

  // ==================== SCREEN NAVIGATION ====================
  function showScreen(target) {
    homeScreen.hidden = target !== 'home';
    howtoScreen.hidden = target !== 'howto';
    gameScreen.hidden = target !== 'game';
  }

  function startNewGame() {
    queue = new Queue();
    stack = new Stack();
    holdingPerson = null;
    crossedPeople = [];
    bridgeHealth = 100;
    score = 0;
    stackBonusEarned = 0;
    heavyWasPushed = false;
    heavyWasReared = false;
    isAnimating = false;
    isGameEnded = false;
    historyLog = [];

    PEOPLE_DATA.forEach((p) => queue.enqueue({ ...p }));

    winOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    crossingActorEl.hidden = true;
    crossingActorEl.classList.remove('crossing-actor--walking');

    showScreen('game');
    setStatus('Ready! Press CROSS to send P1 across the bridge.', 'info');
    renderAll();
  }

  // ==================== STATUS & HISTORY ====================
  function setStatus(message, type = 'info') {
    statusBannerEl.textContent = message;
    statusBannerEl.className = 'status-banner';
    if (type === 'error') statusBannerEl.classList.add('status-banner--error');
    if (type === 'success') statusBannerEl.classList.add('status-banner--success');
  }

  function logOperation(opName, personId) {
    historyLog.unshift({ op: opName, id: personId });
    if (historyLog.length > 8) historyLog.length = 8;
  }

  function setControlsDisabled(disabled) {
    btnCross.disabled = disabled;
    btnPush.disabled = disabled;
    btnPop.disabled = disabled;
    btnRear.disabled = disabled;
  }

  // ==================== CORE ACTIONS ====================

  // 1. CROSS: Dequeue front person and animate crossing
  function handleCross() {
    if (isAnimating || isGameEnded) return;

    if (queue.isEmpty()) {
      setStatus('No person available to cross.', 'error');
      return;
    }

    const frontPerson = queue.peekFront();

    // Prevent duplicate crossing
    if (crossedPeople.some((p) => p.id === frontPerson.id)) {
      setStatus(`${frontPerson.id} has already crossed!`, 'error');
      return;
    }

    // Check bridge health BEFORE allowing crossing
    if (bridgeHealth < frontPerson.damage) {
      triggerGameOver();
      return;
    }

    // Dequeue from Queue
    const person = queue.dequeue();
    logOperation('DEQUEUE', person.id);
    logOperation('CROSS', person.id);

    isAnimating = true;
    setControlsDisabled(true);

    // Contextual warning if P5 crosses early
    if (person.heavy && !heavyWasReared) {
      setStatus(`${person.id} is heavy! Crossing early costs 50% bridge health.`, 'info');
    } else {
      setStatus(`${person.id} is crossing the bridge...`, 'info');
    }

    renderQueue();
    renderBanks();

    // Animate character walking across the bridge
    crossingActorEl.innerHTML = createCharacterSVG(person, 38);
    crossingActorEl.style.left = '22%';
    crossingActorEl.hidden = false;
    crossingActorEl.classList.add('crossing-actor--walking');
    woodenBridgeEl.classList.add('wooden-bridge--shake');

    // Trigger CSS transition on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        crossingActorEl.style.left = '72%';
      });
    });

    setTimeout(() => {
      woodenBridgeEl.classList.remove('wooden-bridge--shake');
      crossingActorEl.classList.remove('crossing-actor--walking');
      crossingActorEl.hidden = true;

      // Apply bridge damage (never negative)
      bridgeHealth = Math.max(0, bridgeHealth - person.damage);
      crossedPeople.push(person);

      // Award points
      let gained = person.points;
      let bonusNote = '';

      if (person.heavy && heavyWasPushed && heavyWasReared && queue.isEmpty() && stack.isEmpty() && !holdingPerson) {
        stackBonusEarned = STACK_BONUS_POINTS;
        gained += STACK_BONUS_POINTS;
        bonusNote = ` (+${STACK_BONUS_POINTS} Stack Bonus!)`;
      }

      score += gained;
      isAnimating = false;
      setControlsDisabled(false);

      if (bridgeHealth <= 0) {
        renderAll();
        triggerGameOver();
        return;
      }

      setStatus(`${person.id} crossed safely! +${gained} pts${bonusNote}`, 'success');
      renderAll();
      checkWinCondition();
    }, CROSS_DURATION_MS);
  }

  // 2. PUSH: Dequeue front from Queue -> Push onto Stack
  function handlePush() {
    if (isAnimating || isGameEnded) return;

    if (queue.isEmpty()) {
      setStatus('Queue is empty. Nothing to PUSH.', 'error');
      return;
    }

    const person = queue.dequeue();
    stack.push(person);
    if (person.heavy) {
      heavyWasPushed = true;
    }

    logOperation('DEQUEUE', person.id);
    logOperation('PUSH', person.id);

    setStatus(
      person.heavy
        ? `${person.id} moved to the Stack! Let P6 and P7 cross first.`
        : `${person.id} pushed onto the Stack.`,
      'success'
    );
    renderAll();
  }

  // 3. POP: Pop top from Stack -> Holding state
  function handlePop() {
    if (isAnimating || isGameEnded) return;

    if (stack.isEmpty()) {
      setStatus('Stack is empty. Nothing to POP.', 'error');
      return;
    }

    if (holdingPerson !== null) {
      setStatus(`Already holding ${holdingPerson.id}! Press REAR first.`, 'error');
      return;
    }

    const person = stack.pop();
    holdingPerson = person;
    logOperation('POP', person.id);

    setStatus(`Popped ${person.id} from Stack. Press REAR to enqueue at the back.`, 'success');
    renderAll();
  }

  // 4. REAR: Enqueue person from Holding state -> Rear of Queue
  function handleRear() {
    if (isAnimating || isGameEnded) return;

    if (holdingPerson === null) {
      setStatus('No person in Holding state. Use POP first.', 'error');
      return;
    }

    const person = holdingPerson;
    holdingPerson = null;
    queue.enqueue(person);
    if (person.heavy && heavyWasPushed) {
      heavyWasReared = true;
    }

    logOperation('ENQUEUE', person.id);

    setStatus(`${person.id} successfully moved to the rear of the Queue.`, 'success');
    renderAll();
  }

  // ==================== WIN / GAME OVER ====================
  function checkWinCondition() {
    if (
      crossedPeople.length === PEOPLE_DATA.length &&
      queue.isEmpty() &&
      stack.isEmpty() &&
      holdingPerson === null
    ) {
      isGameEnded = true;
      winScoreEl.textContent = String(score);
      winBonusEl.textContent = `+${stackBonusEarned}`;
      winHealthEl.textContent = `${bridgeHealth}%`;
      winCrossedEl.textContent = `${crossedPeople.length} / ${PEOPLE_DATA.length}`;
      winOverlay.hidden = false;
    }
  }

  function triggerGameOver() {
    isGameEnded = true;
    const stillWaiting = queue.size() + stack.size() + (holdingPerson ? 1 : 0);
    loseScoreEl.textContent = String(score);
    loseCrossedEl.textContent = `${crossedPeople.length} / ${PEOPLE_DATA.length}`;
    loseHealthEl.textContent = `${bridgeHealth}%`;
    loseWaitingEl.textContent = String(stillWaiting);
    gameoverOverlay.hidden = false;
  }

  // ==================== RENDERING ====================
  function renderAll() {
    scoreValueEl.textContent = String(score);
    renderHealthBar();
    renderBanks();
    renderQueue();
    renderStack();
    renderHistory();
    updateContextualHint();
  }

  function renderHealthBar() {
    healthFillEl.style.width = `${bridgeHealth}%`;
    healthTextEl.textContent = `${bridgeHealth}%`;
    healthFillEl.className = 'health-fill';
    if (bridgeHealth > 50) healthFillEl.classList.add('health-fill--high');
    else if (bridgeHealth > 25) healthFillEl.classList.add('health-fill--mid');
    else healthFillEl.classList.add('health-fill--low');
  }

  function renderBanks() {
    const waitingItems = queue.getItems();
    waitingCountEl.textContent = String(waitingItems.length);
    crossedCountEl.textContent = String(crossedPeople.length);

    leftBankCharsEl.innerHTML = waitingItems
      .map((p) => `<span title="${p.id}">${createCharacterSVG(p, 26)}</span>`)
      .join('');

    rightBankCharsEl.innerHTML = crossedPeople
      .map((p) => `<span title="${p.id}">${createCharacterSVG(p, 26)}</span>`)
      .join('');
  }

  function renderQueue() {
    const items = queue.getItems();
    if (items.length === 0) {
      queueListEl.innerHTML = '<div class="queue-empty">QUEUE EMPTY</div>';
      return;
    }

    queueListEl.innerHTML = items
      .map((person, index) => {
        const classes = ['person-card'];
        if (person.heavy) classes.push('person-card--heavy');
        if (index === 0) classes.push('person-card--front');

        const weightBadge = person.heavy
          ? '<span class="person-weight person-weight--heavy">HEAVY</span>'
          : '<span class="person-weight">NORMAL</span>';

        return `
          <div class="${classes.join(' ')}">
            ${createCharacterSVG(person, 34)}
            <span class="person-id">${person.id}</span>
            ${weightBadge}
          </div>
        `;
      })
      .join('');
  }

  function renderStack() {
    const items = stack.getItems();
    const topItem = stack.peek();
    stackTopLabelEl.textContent = topItem ? `TOP: ${topItem.id}` : 'TOP: NONE';

    if (items.length === 0) {
      stackContainerEl.innerHTML = '<div class="stack-empty">EMPTY</div>';
    } else {
      stackContainerEl.innerHTML = items
        .map((person) => {
          const itemClass = person.heavy ? 'stack-item' : 'stack-item stack-item--normal';
          return `
            <div class="${itemClass}">
              ${createCharacterSVG(person, 24)}
              <span>${person.id}${person.heavy ? ' (HEAVY)' : ''}</span>
            </div>
          `;
        })
        .join('');
    }

    holdingSlotEl.textContent = holdingPerson ? `[${holdingPerson.id}]` : 'NONE';
  }

  function renderHistory() {
    if (historyLog.length === 0) {
      opHistoryEl.innerHTML = '<li><span>NO OPERATIONS YET</span><span>--</span></li>';
      return;
    }
    opHistoryEl.innerHTML = historyLog
      .map((entry) => `<li><span>${entry.op}</span><strong>${entry.id}</strong></li>`)
      .join('');
  }

  function updateContextualHint() {
    const front = queue.peekFront();
    if (holdingPerson) {
      heavyHintEl.innerHTML = `Holding <strong>${holdingPerson.id}</strong>! Press <strong>REAR</strong> to enqueue at the back.`;
    } else if (front && front.heavy && !heavyWasReared) {
      heavyHintEl.innerHTML = `<strong>P5 is heavy!</strong> Move P5 to the <strong>Stack</strong> with PUSH so P6 &amp; P7 can cross first.`;
    } else if (!stack.isEmpty() && queue.isEmpty()) {
      heavyHintEl.innerHTML = `Everyone else crossed! Press <strong>POP</strong> to retrieve <strong>${stack.peek().id}</strong> from the Stack.`;
    } else {
      heavyHintEl.innerHTML = `P5 is <strong>HEAVY</strong> (-50% health). Push P5 to Stack before crossing!`;
    }
  }

  // ==================== EVENT LISTENERS ====================
  btnPlay.addEventListener('click', startNewGame);
  btnHowToPlay.addEventListener('click', () => showScreen('howto'));
  btnHowtoHome.addEventListener('click', () => showScreen('home'));
  btnHowtoPlay.addEventListener('click', startNewGame);
  btnHome.addEventListener('click', () => showScreen('home'));
  btnReset.addEventListener('click', startNewGame);

  btnCross.addEventListener('click', handleCross);
  btnPush.addEventListener('click', handlePush);
  btnPop.addEventListener('click', handlePop);
  btnRear.addEventListener('click', handleRear);

  btnWinAgain.addEventListener('click', startNewGame);
  btnWinMenu.addEventListener('click', () => showScreen('home'));
  btnLoseAgain.addEventListener('click', startNewGame);
  btnLoseMenu.addEventListener('click', () => showScreen('home'));

  // Start on Home Screen
  showScreen('home');
})();
