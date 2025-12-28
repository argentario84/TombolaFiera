// Stato dell'applicazione
const state = {
    currentGame: null,
    tombola: {
        drawn: new Set()
    },
    mercante: {
        drawn: new Set()
    }
};

// Costanti
const TOMBOLA_TOTAL = 90;
const MERCANTE_TOTAL = 100;
const STORAGE_KEY = 'pilarella_games';

// Inizializzazione
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    loadModalAutoCloseTime();
    initTombolaBoard();
    initMercanteBoard();
    updateCounters();
});

// Carica stato da localStorage
function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (data.tombola) {
                state.tombola.drawn = new Set(data.tombola);
            }
            if (data.mercante) {
                state.mercante.drawn = new Set(data.mercante);
            }
        } catch (e) {
            console.error('Errore nel caricamento dello stato:', e);
        }
    }
}

// Salva stato su localStorage
function saveState() {
    const data = {
        tombola: Array.from(state.tombola.drawn),
        mercante: Array.from(state.mercante.drawn)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Inizializza tabellone Tombola
function initTombolaBoard() {
    const board = document.getElementById('tombola-board');
    board.innerHTML = '';

    for (let i = 1; i <= TOMBOLA_TOTAL; i++) {
        const cell = document.createElement('div');
        cell.className = 'tombola-number';
        cell.textContent = i;
        cell.dataset.number = i;

        if (state.tombola.drawn.has(i)) {
            cell.classList.add('drawn');
        }

        cell.addEventListener('click', () => toggleTombolaNumber(i, cell));
        board.appendChild(cell);
    }

    updateLastDrawn('tombola');
}

// Inizializza tabellone Mercante in Fiera
function initMercanteBoard() {
    const board = document.getElementById('mercante-board');
    board.innerHTML = '';

    for (let i = 1; i <= MERCANTE_TOTAL; i++) {
        const card = document.createElement('div');
        card.className = 'mercante-card';
        card.dataset.number = i;

        // Prova a caricare l'immagine della carta
        const img = document.createElement('img');
        const paddedNum = String(i).padStart(3, '0');
        img.src = `carte/carta_${paddedNum}.png`;
        img.alt = `Carta ${i}`;
        img.onerror = () => {
            // Se l'immagine non esiste, mostra il numero
            img.remove();
            const numSpan = document.createElement('span');
            numSpan.className = 'card-number';
            numSpan.textContent = i;
            card.appendChild(numSpan);
        };
        card.appendChild(img);

        if (state.mercante.drawn.has(i)) {
            card.classList.add('drawn');
        }

        card.addEventListener('click', (e) => {
            if (e.detail === 2) {
                // Doppio click: apri modal con carta grande
                showCardModal(i);
            } else {
                // Click singolo: segna come estratta
                toggleMercanteCard(i, card);
            }
        });

        board.appendChild(card);
    }

    updateLastDrawn('mercante');
}

// Toggle numero tombola
function toggleTombolaNumber(number, element) {
    if (state.tombola.drawn.has(number)) {
        state.tombola.drawn.delete(number);
        element.classList.remove('drawn');
    } else {
        state.tombola.drawn.add(number);
        element.classList.add('drawn');
    }

    saveState();
    updateCounters();
    updateLastDrawn('tombola');
}

// Toggle carta mercante
function toggleMercanteCard(number, element) {
    if (state.mercante.drawn.has(number)) {
        state.mercante.drawn.delete(number);
        element.classList.remove('drawn');
    } else {
        state.mercante.drawn.add(number);
        element.classList.add('drawn');
    }

    saveState();
    updateCounters();
    updateLastDrawn('mercante');
}

// Aggiorna contatori
function updateCounters() {
    document.getElementById('tombola-counter').textContent =
        `Estratti: ${state.tombola.drawn.size}/${TOMBOLA_TOTAL}`;
    document.getElementById('mercante-counter').textContent =
        `Estratte: ${state.mercante.drawn.size}/${MERCANTE_TOTAL}`;
}

// Aggiorna ultimo estratto
function updateLastDrawn(game) {
    if (game === 'tombola') {
        const drawnArray = Array.from(state.tombola.drawn);
        const container = document.getElementById('last-tombola-numbers');

        if (drawnArray.length === 0) {
            container.innerHTML = '<span class="header-number-item">-</span>';
        } else {
            // Prendi gli ultimi 5 numeri (o meno se non ce ne sono abbastanza)
            const last5 = drawnArray.slice(-5);

            container.innerHTML = last5.map((num, index) => {
                const isLatest = index === last5.length - 1;
                return `<span class="header-number-item${isLatest ? ' latest' : ''}">${num}</span>`;
            }).join('');
        }
    } else {
        const drawnArray = Array.from(state.mercante.drawn);
        const lastContainer = document.getElementById('last-mercante-card');

        if (drawnArray.length > 0) {
            const last = drawnArray[drawnArray.length - 1];
            const paddedNum = String(last).padStart(3, '0');
            lastContainer.innerHTML = `<img src="carte/carta_${paddedNum}.png" alt="Carta ${last}" onerror="this.parentElement.textContent='${last}'">`;
            lastContainer.style.cursor = 'pointer';
            lastContainer.onclick = () => showCardModal(last);
        } else {
            lastContainer.textContent = '-';
            lastContainer.style.cursor = 'default';
            lastContainer.onclick = null;
        }
    }
}

// Cambia schermata
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Inizia gioco
function startGame(game) {
    state.currentGame = game;
    if (game === 'tombola') {
        showScreen('tombola-screen');
    } else {
        showScreen('mercante-screen');
    }
}

// Torna al menu
function backToMenu() {
    state.currentGame = null;
    showScreen('menu-screen');
}

// Reset gioco
function resetGame(game) {
    if (!confirm(`Sei sicuro di voler ricominciare la partita di ${game === 'tombola' ? 'Tombola' : 'Mercante in Fiera'}?`)) {
        return;
    }

    if (game === 'tombola') {
        state.tombola.drawn.clear();
        initTombolaBoard();
    } else {
        state.mercante.drawn.clear();
        initMercanteBoard();
    }

    saveState();
    updateCounters();
}

// Modal per carta grande
function showCardModal(cardNumber) {
    const modal = document.getElementById('card-modal');
    const img = document.getElementById('modal-card-image');
    const paddedNum = String(cardNumber).padStart(3, '0');
    img.src = `carte/carta_${paddedNum}.png`;
    img.alt = `Carta ${cardNumber}`;
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('card-modal').classList.remove('active');
    clearModalTimer();

    // Rimetti il focus sulla barra di ricerca
    const searchInput = document.getElementById('search-carte');
    if (searchInput) {
        setTimeout(() => {
            searchInput.focus();
        }, 100);
    }
}

// Chiudi modal con ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeSearchResults();
    }
});

// ========== FUNZIONALITÀ DI RICERCA ==========

// Inizializza la ricerca
function initSearch() {
    const searchInput = document.getElementById('search-carte');
    const searchResults = document.getElementById('search-results');

    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        if (query.length >= 2) {
            performSearch(query);
        } else {
            closeSearchResults();
        }
    });

    searchInput.addEventListener('focus', (e) => {
        if (e.target.value.length >= 2) {
            performSearch(e.target.value);
        }
    });

    // Chiudi risultati quando si clicca fuori
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            closeSearchResults();
        }
    });
}

// Esegui la ricerca
function performSearch(query) {
    const results = searchCarte(query);
    const searchResults = document.getElementById('search-results');

    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-no-results">Nessuna carta trovata</div>';
    } else {
        searchResults.innerHTML = results.map(r => `
            <div class="search-result-item" onclick="goToCard(${r.numero})">
                <span class="search-result-num">${r.numero}</span>
                <span class="search-result-name">${r.nome}</span>
            </div>
        `).join('');
    }

    searchResults.classList.add('active');
}

// Chiudi risultati ricerca
function closeSearchResults() {
    const searchResults = document.getElementById('search-results');
    if (searchResults) {
        searchResults.classList.remove('active');
    }
}

// Tempo di visualizzazione modale in secondi (configurabile)
let modalAutoCloseTime = 5;

// Vai alla carta selezionata e mostra in modale
function goToCard(numero) {
    closeSearchResults();
    document.getElementById('search-carte').value = '';

    // Rimuovi evidenziazione precedente
    document.querySelectorAll('.mercante-card.highlighted').forEach(c => {
        c.classList.remove('highlighted');
    });

    // Trova la carta e segnala come estratta
    const card = document.querySelector(`.mercante-card[data-number="${numero}"]`);
    if (card) {
        // Segna la carta come estratta (se non lo è già)
        if (!state.mercante.drawn.has(numero)) {
            state.mercante.drawn.add(numero);
            card.classList.add('drawn');
            saveState();
            updateCounters();
            updateLastDrawn('mercante');
        }

        // Scorri fino alla carta
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('highlighted');

        // Rimuovi evidenziazione dopo 3 secondi
        setTimeout(() => {
            card.classList.remove('highlighted');
        }, 3000);
    }

    // Apri la modale con la carta
    showCardModalWithTimer(numero);
}

// Mostra carta in modale con timer di chiusura automatica
let modalTimer = null;
let countdownInterval = null;

function showCardModalWithTimer(cardNumber) {
    const modal = document.getElementById('card-modal');
    const img = document.getElementById('modal-card-image');
    const paddedNum = String(cardNumber).padStart(3, '0');

    img.src = `carte/carta_${paddedNum}.png`;
    img.alt = `Carta ${cardNumber} - ${getCartaNome(cardNumber)}`;

    // Aggiungi il nome della carta e il countdown
    updateModalInfo(cardNumber);

    modal.classList.add('active');

    // Avvia il timer di chiusura automatica
    startModalTimer();
}

function updateModalInfo(cardNumber) {
    let infoDiv = document.getElementById('modal-card-info');
    if (!infoDiv) {
        infoDiv = document.createElement('div');
        infoDiv.id = 'modal-card-info';
        document.querySelector('.modal-content').appendChild(infoDiv);
    }

    const nome = getCartaNome(cardNumber);
    infoDiv.innerHTML = `
        <div class="modal-card-name">${nome}</div>
        <div class="modal-countdown">Chiusura in <span id="countdown-seconds">${modalAutoCloseTime}</span>s</div>
    `;
}

function startModalTimer() {
    // Cancella timer precedenti
    clearModalTimer();

    let secondsLeft = modalAutoCloseTime;
    const countdownEl = document.getElementById('countdown-seconds');

    // Aggiorna countdown ogni secondo
    countdownInterval = setInterval(() => {
        secondsLeft--;
        if (countdownEl) {
            countdownEl.textContent = secondsLeft;
        }
    }, 1000);

    // Chiudi modale dopo il tempo impostato
    modalTimer = setTimeout(() => {
        closeModal();
    }, modalAutoCloseTime * 1000);
}

function clearModalTimer() {
    if (modalTimer) {
        clearTimeout(modalTimer);
        modalTimer = null;
    }
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

// Funzione per impostare il tempo di chiusura automatica
function setModalAutoCloseTime(seconds) {
    modalAutoCloseTime = seconds;
    localStorage.setItem('modalAutoCloseTime', seconds);
}

// Carica il tempo salvato
function loadModalAutoCloseTime() {
    const saved = localStorage.getItem('modalAutoCloseTime');
    if (saved) {
        modalAutoCloseTime = parseInt(saved);
        // Aggiorna il selettore se esiste
        const selector = document.getElementById('modal-timer');
        if (selector) {
            selector.value = modalAutoCloseTime;
        }
    }
}

// Aggiorna initMercanteBoard per aggiungere i nomi delle carte
const originalInitMercanteBoard = initMercanteBoard;
initMercanteBoard = function() {
    originalInitMercanteBoard();
    initSearch();
};
