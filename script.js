// Game State
let gameState = {
    coins: 1000,
    energy: 10,
    maxEnergy: 50,
    money: 0,
    energyCost: 1,
    spinCount: 10,
    selectedPackage: null,
    history: {
        spin: [],
        topup: [],
        exchange: []
    }
};

// Daftar Hadiah Roda
const wheelRewards = [
    { type: 'coin', value: 2000, color: '#FF6B6B', icon: 'fa-coins', text: '2,000 Koin', probability: 15 },
    { type: 'coin', value: 5000, color: '#4ECDC4', icon: 'fa-coins', text: '5,000 Koin', probability: 10 },
    { type: 'coin2x', value: 2, color: '#FFD166', icon: 'fa-times', text: 'x2 Koin', probability: 5 },
    { type: 'jackpot', value: 1000000, color: '#FF1493', icon: 'fa-crown', text: '1 JUTA Koin!', probability: 1 },
    { type: 'energy', value: 5, color: '#06D6A0', icon: 'fa-bolt', text: '+5 Energi', probability: 15 },
    { type: 'bonus', value: 1, color: '#EF476F', icon: 'fa-star', text: 'Bonus Spin', probability: 10 },
    { type: 'zonk', value: 0, color: '#888888', icon: 'fa-times-circle', text: 'ZONK!', probability: 15 },
    { type: 'coin', value: 10000, color: '#118AB2', icon: 'fa-coins', text: '10,000 Koin', probability: 8 },
    { type: 'energy', value: 10, color: '#7209B7', icon: 'fa-bolt', text: '+10 Energi', probability: 8 },
    { type: 'bonus', value: 3, color: '#FF9A3C', icon: 'fa-star', text: '+3 Bonus Spin', probability: 5 },
    { type: 'coin', value: 50000, color: '#073B4C', icon: 'fa-coins', text: '50,000 Koin', probability: 3 },
    { type: 'jackpot', value: 500000, color: '#FF4500', icon: 'fa-crown', text: '500K Koin!', probability: 5 }
];

// Paket Energi
const energyPackages = [
    { energy: 10, price: 5000, bonus: 100 },
    { energy: 25, price: 10000, bonus: 500 },
    { energy: 50, price: 18000, bonus: 1500 },
    { energy: 100, price: 30000, bonus: 5000 }
];

// DOM Elements
const elements = {
    coinValue: document.getElementById('coin-value'),
    energyValue: document.getElementById('energy-value'),
    energyBar: document.getElementById('energy-bar'),
    maxEnergy: document.getElementById('max-energy'),
    spinButton: document.getElementById('spin-button'),
    moneyValue: document.getElementById('money-value'),
    spinCount: document.getElementById('spin-count'),
    resultText: document.getElementById('result-text'),
    resultDisplay: document.getElementById('result-display'),
    wheel: document.getElementById('wheel'),
    prizeGrid: document.getElementById('prize-grid'),
    currentEnergyDisplay: document.getElementById('current-energy-display'),
    currentCoinsDisplay: document.getElementById('current-coins-display'),
    currentMoneyDisplay: document.getElementById('current-money-display'),
    exchangeAmount: document.getElementById('exchange-amount'),
    exchangeResult: document.getElementById('exchange-result'),
    selectedPackage: document.getElementById('selected-package'),
    buyButton: document.getElementById('buy-button'),
    modal: document.getElementById('confirm-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalBody: document.getElementById('modal-body'),
    modalConfirm: document.getElementById('modal-confirm')
};

// Modal State
let modalAction = null;
let modalData = null;

// Inisialisasi Game
function initGame() {
    createWheel();
    createPrizeGrid();
    updateDisplay();
    loadHistory();
    setupEventListeners();
    checkFirstTime();
}

// Setup Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.main-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
            
            // Update active nav
            document.querySelectorAll('.main-nav a').forEach(a => a.classList.remove('nav-active'));
            link.classList.add('nav-active');
        });
    });
    
    // Exchange amount input
    elements.exchangeAmount.addEventListener('input', updateExchangeResult);
    
    // Spin button
    elements.spinButton.addEventListener('click', startSpin);
}

// Tampilkan Section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('section[id]').forEach(section => {
        section.classList.remove('section-active');
        section.classList.add('section-hidden');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('section-hidden');
        targetSection.classList.add('section-active');
    }
}

// Tampilkan Game Section
function showGame() {
    showSection('game');
    document.querySelectorAll('.main-nav a').forEach(a => a.classList.remove('nav-active'));
    document.querySelector('.main-nav a[href="#game"]').classList.add('nav-active');
}

// Tampilkan Top-up Section
function showTopup() {
    showSection('topup');
    document.querySelectorAll('.main-nav a').forEach(a => a.classList.remove('nav-active'));
    document.querySelector('.main-nav a[href="#topup"]').classList.add('nav-active');
    updateTopupDisplay();
}

// Tampilkan Exchange Section
function showExchange() {
    showSection('exchange');
    document.querySelectorAll('.main-nav a').forEach(a => a.classList.remove('nav-active'));
    document.querySelector('.main-nav a[href="#exchange"]').classList.add('nav-active');
    updateExchangeDisplay();
}

// Create Wheel
function createWheel() {
    elements.wheel.innerHTML = '';
    const anglePerSegment = 360 / wheelRewards.length;
    
    wheelRewards.forEach((reward, index) => {
        const segment = document.createElement('div');
        segment.className = 'wheel-item';
        segment.style.cssText = `
            --i: ${index + 1};
            --color: ${reward.color};
            transform: rotate(${anglePerSegment * index}deg);
        `;
        segment.innerHTML = reward.text.replace('<br>', ' ');
        elements.wheel.appendChild(segment);
    });
}

// Create Prize Grid
function createPrizeGrid() {
    elements.prizeGrid.innerHTML = '';
    
    const uniqueRewards = {};
    wheelRewards.forEach(reward => {
        if (!uniqueRewards[reward.text]) {
            uniqueRewards[reward.text] = reward;
        }
    });
    
    Object.values(uniqueRewards).forEach(reward => {
        const prizeItem = document.createElement('div');
        prizeItem.className = 'prize-item';
        
        let iconClass = 'prize-coin';
        if (reward.type.includes('jackpot')) iconClass = 'prize-jackpot';
        else if (reward.type.includes('bonus')) iconClass = 'prize-bonus';
        else if (reward.type.includes('energy')) iconClass = 'prize-energy';
        else if (reward.type.includes('zonk')) iconClass = 'prize-zonk';
        else if (reward.type.includes('coin2x')) iconClass = 'prize-bonus';
        
        prizeItem.innerHTML = `
            <i class="fas ${reward.icon} ${iconClass}"></i>
            <div><strong>${reward.text}</strong></div>
            <div class="probability">${reward.probability}%</div>
        `;
        
        prizeItem.style.setProperty('--color', reward.color);
        elements.prizeGrid.appendChild(prizeItem);
    });
}

// Update Display
function updateDisplay() {
    elements.coinValue.textContent = formatNumber(gameState.coins);
    elements.energyValue.textContent = gameState.energy;
    elements.moneyValue.textContent = formatMoney(gameState.money);
    elements.spinCount.textContent = gameState.spinCount;
    
    // Update energy bar
    const energyPercentage = (gameState.energy / gameState.maxEnergy) * 100;
    elements.energyBar.style.width = `${energyPercentage}%`;
    
    // Update button state
    elements.spinButton.disabled = gameState.energy < gameState.energyCost || isSpinning();
    
    // Update other displays
    elements.currentEnergyDisplay.textContent = gameState.energy;
    elements.currentCoinsDisplay.textContent = formatNumber(gameState.coins);
    elements.currentMoneyDisplay.textContent = formatMoney(gameState.money);
}

// Update Topup Display
function updateTopupDisplay() {
    elements.currentEnergyDisplay.textContent = gameState.energy;
    gameState.selectedPackage = null;
    elements.selectedPackage.innerHTML = '<p>Pilih paket energi di atas</p>';
    elements.buyButton.disabled = true;
    
    // Reset package selection
    document.querySelectorAll('.package').forEach(pkg => {
        pkg.classList.remove('selected');
    });
}

// Update Exchange Display
function updateExchangeDisplay() {
    elements.currentCoinsDisplay.textContent = formatNumber(gameState.coins);
    elements.currentMoneyDisplay.textContent = formatMoney(gameState.money);
    elements.exchangeAmount.value = 1000;
    updateExchangeResult();
}

// Update Exchange Result
function updateExchangeResult() {
    const coins = parseInt(elements.exchangeAmount.value) || 0;
    const money = coins / 1000; // 1000 koin = 1 uang
    elements.exchangeResult.textContent = formatMoney(money);
}

// Set Exchange Amount
function setExchangeAmount(amount) {
    if (amount > gameState.coins) {
        amount = gameState.coins;
    }
    elements.exchangeAmount.value = amount;
    updateExchangeResult();
}

// Select Package
function selectPackage(energy, price) {
    const packageIndex = energyPackages.findIndex(p => p.energy === energy && p.price === price);
    if (packageIndex === -1) return;
    
    const pkg = energyPackages[packageIndex];
    gameState.selectedPackage = pkg;
    
    // Update UI
    document.querySelectorAll('.package').forEach(p => p.classList.remove('selected'));
    const packages = document.querySelectorAll('.package');
    if (packages[packageIndex]) {
        packages[packageIndex].classList.add('selected');
    }
    
    elements.selectedPackage.innerHTML = `
        <h4>Paket Terpilih</h4>
        <p><strong>${pkg.energy} Energi</strong></p>
        <p>Harga: <span class="price">Rp ${formatNumber(pkg.price)}</span></p>
        <p>Bonus: <span class="bonus">+${formatNumber(pkg.bonus)} Koin</span></p>
        <p>Total: ${pkg.energy} Energi + ${pkg.bonus} Koin</p>
    `;
    
    elements.buyButton.disabled = false;
}

// Buy Energy
function buyEnergy() {
    if (!gameState.selectedPackage) return;
    
    showModal(
        'Konfirmasi Pembelian',
        `Apakah Anda yakin ingin membeli:<br>
        <strong>${gameState.selectedPackage.energy} Energi + ${gameState.selectedPackage.bonus} Bonus Koin</strong><br>
        seharga <strong>Rp ${formatNumber(gameState.selectedPackage.price)}</strong>?`,
        confirmBuyEnergy
    );
}

// Confirm Buy Energy
function confirmBuyEnergy() {
    if (!gameState.selectedPackage) return;
    
    // Update game state
    gameState.energy = Math.min(gameState.maxEnergy, gameState.energy + gameState.selectedPackage.energy);
    gameState.coins += gameState.selectedPackage.bonus;
    
    // Add to history
    const transaction = {
        type: 'topup',
        energy: gameState.selectedPackage.energy,
        bonus: gameState.selectedPackage.bonus,
        price: gameState.selectedPackage.price,
        timestamp: new Date().toISOString()
    };
    gameState.history.topup.unshift(transaction);
    
    // Update display
    updateDisplay();
    updateTopupDisplay();
    updateHistoryDisplay();
    
    // Show success message
    showResult(`✅ Pembelian berhasil! Anda mendapatkan ${gameState.selectedPackage.energy} Energi + ${gameState.selectedPackage.bonus} Bonus Koin.`);
    
    // Reset selection
    gameState.selectedPackage = null;
}

// Exchange Coins
function exchangeCoins() {
    const coinsToExchange = parseInt(elements.exchangeAmount.value) || 0;
    
    if (coinsToExchange < 1000) {
        showResult("❌ Minimal penukaran adalah 1,000 koin");
        return;
    }
    
    if (coinsToExchange > gameState.coins) {
        showResult("❌ Koin tidak cukup untuk penukaran");
        return;
    }
    
    const moneyToGet = coinsToExchange / 1000;
    
    showModal(
        'Konfirmasi Penukaran',
        `Apakah Anda yakin ingin menukar:<br>
        <strong>${formatNumber(coinsToExchange)} Koin</strong><br>
        menjadi <strong>${formatMoney(moneyToGet)}</strong>?`,
        () => confirmExchange(coinsToExchange, moneyToGet)
    );
}

// Exchange Max Coins
function exchangeMaxCoins() {
    const maxCoins = Math.floor(gameState.coins / 1000) * 1000;
    if (maxCoins >= 1000) {
        elements.exchangeAmount.value = maxCoins;
        updateExchangeResult();
        exchangeCoins();
    } else {
        showResult("❌ Anda perlu minimal 1,000 koin untuk penukaran");
    }
}

// Confirm Exchange
function confirmExchange(coins, money) {
    // Update game state
    gameState.coins -= coins;
    gameState.money += money;
    
    // Add to history
    const transaction = {
        type: 'exchange',
        coins: coins,
        money: money,
        timestamp: new Date().toISOString()
    };
    gameState.history.exchange.unshift(transaction);
    
    // Update display
    updateDisplay();
    updateExchangeDisplay();
    updateHistoryDisplay();
    
    // Show success message
    showResult(`✅ Penukaran berhasil! Anda mendapatkan ${formatMoney(money)}`);
}

// Start Spin
function startSpin() {
    if (gameState.energy < gameState.energyCost || isSpinning()) return;
    
    // Decrease energy
    gameState.energy -= gameState.energyCost;
    gameState.spinCount--;
    updateDisplay();
    
    // Disable button
    elements.spinButton.disabled = true;
    elements.spinButton.innerHTML = '<span class="button-text">SPINNING...</span>';
    
    // Select random reward based on probability
    const reward = getRandomReward();
    
    // Calculate wheel spin
    const rewardIndex = wheelRewards.findIndex(r => r.text === reward.text);
    const anglePerSegment = 360 / wheelRewards.length;
    const targetAngle = (rewardIndex * anglePerSegment) + (Math.random() * anglePerSegment);
    const spinAngle = 360 * 5 + targetAngle;
    
    // Start wheel spin animation
    elements.wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.24, 0.99)';
    elements.wheel.style.transform = `rotate(${spinAngle}deg)`;
    
    // Process reward after spin
    setTimeout(() => {
        processReward(reward);
        
        // Re-enable button
        setTimeout(() => {
            elements.spinButton.disabled = gameState.energy < gameState.energyCost;
            elements.spinButton.innerHTML = '<span class="button-text">START SPIN!</span><span class="button-cost">-1 Energi</span>';
            updateDisplay();
        }, 1000);
    }, 4000);
}

// Get Random Reward
function getRandomReward() {
    const totalProbability = wheelRewards.reduce((sum, reward) => sum + reward.probability, 0);
    let random = Math.random() * totalProbability;
    
    for (const reward of wheelRewards) {
        if (random < reward.probability) {
            return reward;
        }
        random -= reward.probability;
    }
    
    return wheelRewards[0];
}

// Process Reward
function processReward(reward) {
    let message = "";
    let coinsWon = 0;
    
    switch (reward.type) {
        case 'coin':
            gameState.coins += reward.value;
            coinsWon = reward.value;
            message = `🎉 SELAMAT! Anda memenangkan ${formatNumber(reward.value)} Koin!`;
            break;
            
        case 'coin2x':
            const doubled = gameState.coins;
            gameState.coins *= reward.value;
            coinsWon = gameState.coins - doubled;
            message = `✨ WOW! Koin Anda dikalikan ${reward.value}x (+${formatNumber(coinsWon)} Koin)!`;
            break;
            
        case 'jackpot':
            gameState.coins += reward.value;
            coinsWon = reward.value;
            message = `🎊 JACKPOT! Anda memenangkan ${formatNumber(reward.value)} KOIN!`;
            break;
            
        case 'energy':
            gameState.energy = Math.min(gameState.maxEnergy, gameState.energy + reward.value);
            message = `⚡ Anda mendapatkan +${reward.value} Energi!`;
            break;
            
        case 'bonus':
            gameState.energy += reward.value;
            message = `🎁 Bonus! Anda mendapatkan +${reward.value} Spin Gratis!`;
            break;
            
        case 'zonk':
            message = `😢 ZONK! Tidak ada hadiah untuk putaran ini. Coba lagi!`;
            break;
    }
    
    // Add to history
    const spinRecord = {
        type: 'spin',
        reward: reward.text,
        coins: coinsWon,
        timestamp: new Date().toISOString()
    };
    gameState.history.spin.unshift(spinRecord);
    
    // Update display
    updateDisplay();
    updateHistoryDisplay();
    
    // Show result
    showResult(message);
}

// Show Result
function showResult(message) {
    elements.resultText.innerHTML = message;
    elements.resultDisplay.classList.add('celebrate');
    
    setTimeout(() => {
        elements.resultDisplay.classList.remove('celebrate');
    }, 2000);
}

// Check if spinning
function isSpinning() {
    return elements.spinButton.disabled && elements.spinButton.textContent.includes('SPINNING');
}

// Modal Functions
function showModal(title, message, confirmCallback) {
    elements.modalTitle.textContent = title;
    elements.modalBody.innerHTML = message;
    modalAction = confirmCallback;
    elements.modal.style.display = 'flex';
}

function closeModal() {
    elements.modal.style.display = 'none';
    modalAction = null;
    modalData = null;
}

function confirmAction() {
    if (modalAction) {
        modalAction();
    }
    closeModal();
}

// History Functions
function loadHistory() {
    // Load from localStorage if exists
    const savedHistory = localStorage.getItem('spinGameHistory');
    if (savedHistory) {
        gameState.history = JSON.parse(savedHistory);
    }
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    // Save to localStorage
    localStorage.setItem('spinGameHistory', JSON.stringify(gameState.history));
    
    // Update spin history
    const spinList = document.getElementById('spin-history-list');
    spinList.innerHTML = gameState.history.spin.map(record => `
        <div class="history-item history-spin">
            <div>
                <strong>${record.reward}</strong>
                ${record.coins > 0 ? `<br><small>+${formatNumber(record.coins)} Koin</small>` : ''}
            </div>
            <div class="history-time">${formatTime(record.timestamp)}</div>
        </div>
    `).join('') || '<div class="empty-history">Belum ada riwayat spin</div>';
    
    // Update topup history
    const topupList = document.getElementById('topup-history-list');
    topupList.innerHTML = gameState.history.topup.map(record => `
        <div class="history-item history-topup">
            <div>
                <strong>Top-up ${record.energy} Energi</strong>
                <br><small>+${formatNumber(record.bonus)} Bonus Koin</small>
            </div>
            <div class="history-time">${formatTime(record.timestamp)}</div>
        </div>
    `).join('') || '<div class="empty-history">Belum ada riwayat top-up</div>';
    
    // Update exchange history
    const exchangeList = document.getElementById('exchange-history-list');
    exchangeList.innerHTML = gameState.history.exchange.map(record => `
        <div class="history-item history-exchange">
            <div>
                <strong>Tukar ${formatNumber(record.coins)} Koin</strong>
                <br><small>→ ${formatMoney(record.money)}</small>
            </div>
            <div class="history-time">${formatTime(record.timestamp)}</div>
        </div>
    `).join('') || '<div class="empty-history">Belum ada riwayat penukaran</div>';
}

// Show History Tab
function showHistoryTab(tabName) {
    // Update tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Show selected tab
    document.querySelector(`.tab-btn[onclick*="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}-history`).classList.add('active');
}

// Check First Time
function checkFirstTime() {
    const firstTime = localStorage.getItem('spinGameFirstTime');
    if (!firstTime) {
        localStorage.setItem('spinGameFirstTime', 'true');
        showModal(
            'Selamat Datang!',
            `🎮 Selamat datang di Spin Fortune Game!<br><br>
            💡 Cara Bermain:<br>
            1. Tekan START SPIN! untuk memutar roda<br>
            2. Menangkan hadiah: koin, energi, bonus, atau JACKPOT!<br>
            3. Tukar koin dengan uang virtual<br>
            4. Top-up energi untuk terus bermain<br><br>
            ⚠️ PERINGATAN: Game ini menggunakan uang virtual.<br>
            Tidak ada uang sungguhan yang terlibat.`,
            () => {}
        );
    }
}

// Formatting Functions
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatMoney(amount) {
    return `Rp ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit',
        day: '2-digit',
        month: 'short'
    });
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', initGame);