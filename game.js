// 코돈표
const CODON_TABLE = {
    'UUU': 'Phe', 'UUC': 'Phe',
    'UUA': 'Leu', 'UUG': 'Leu',
    'UCU': 'Ser', 'UCC': 'Ser', 'UCA': 'Ser', 'UCG': 'Ser',
    'UAU': 'Tyr', 'UAC': 'Tyr',
    'UGU': 'Cys', 'UGC': 'Cys',
    'UGG': 'Trp',
    'CUU': 'Leu', 'CUC': 'Leu', 'CUA': 'Leu', 'CUG': 'Leu',
    'CCU': 'Pro', 'CCC': 'Pro', 'CCA': 'Pro', 'CCG': 'Pro',
    'CAU': 'His', 'CAC': 'His',
    'CAA': 'Gln', 'CAG': 'Gln',
    'CGU': 'Arg', 'CGC': 'Arg', 'CGA': 'Arg', 'CGG': 'Arg',
    'AUU': 'Ile', 'AUC': 'Ile', 'AUA': 'Ile',
    'AUG': 'Met',
    'ACU': 'Thr', 'ACC': 'Thr', 'ACA': 'Thr', 'ACG': 'Thr',
    'AAU': 'Asn', 'AAC': 'Asn',
    'AAA': 'Lys', 'AAG': 'Lys',
    'AGU': 'Ser', 'AGC': 'Ser',
    'AGA': 'Arg', 'AGG': 'Arg',
    'GUU': 'Val', 'GUC': 'Val', 'GUA': 'Val', 'GUG': 'Val',
    'GCU': 'Ala', 'GCC': 'Ala', 'GCA': 'Ala', 'GCG': 'Ala',
    'GAU': 'Asp', 'GAC': 'Asp',
    'GAA': 'Glu', 'GAG': 'Glu',
    'GGU': 'Gly', 'GGC': 'Gly', 'GGA': 'Gly', 'GGG': 'Gly'
};

const DNA_BASES = ['A', 'G', 'C', 'T'];
const RNA_BASES = ['A', 'G', 'C', 'U'];

let currentRound = 1;
let startTime;
let timerInterval;
let score = 10000;
let selectedStrand = null;

let gameState = {
    dnaStrand1: [],
    dnaStrand2: [],
    rna: [],
    proteins: [],
    blanks: {
        dna: [],
        rna: [],
        protein: []
    },
    correctRNA: null
};

let draggedElement = null;
let draggedData = null;

// 게임 시작
document.getElementById('startButton').addEventListener('click', () => {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    startGame();
});

function startGame() {
    startTime = Date.now();
    score = 10000;
    currentRound = 1;
    startTimer();
    loadRound(currentRound);
}

function startTimer() {
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        document.getElementById('timer').textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        // 점수 계산 (10분 = 600초에 0점)
        score = Math.max(0, 10000 - Math.floor((elapsed / 600) * 10000));
        document.getElementById('score').textContent = `점수: ${score}`;
    }, 1000);
}

function loadRound(round) {
    document.getElementById('round').textContent = `라운드 ${round}/3`;
    selectedStrand = null;
    
    // 라운드별 빈칸 개수
    const blankConfig = {
        1: { dna: 0, rna: 2, protein: 1 },
        2: { dna: 0, rna: 4, protein: 2 },
        3: { dna: 1, rna: 6, protein: 3 }
    };
    
    generateGameData(blankConfig[round]);
    renderGame();
}

function generateGameData(blankConfig) {
    // RNA 12개 생성 (코돈 4개)
    const validCodons = Object.keys(CODON_TABLE);
    const selectedCodons = [];
    
    for (let i = 0; i < 4; i++) {
        const codon = validCodons[Math.floor(Math.random() * validCodons.length)];
        selectedCodons.push(codon);
    }
    
    gameState.rna = selectedCodons.join('').split('');
    gameState.proteins = selectedCodons.map(codon => CODON_TABLE[codon]);
    
    // RNA를 DNA로 변환 (U → T)
    const dnaFromRNA = gameState.rna.map(base => base === 'U' ? 'T' : base);
    
    // DNA 상보적 가닥 생성
    const complement = {
        'A': 'T', 'T': 'A',
        'G': 'C', 'C': 'G'
    };
    
    // 랜덤으로 어느 가닥을 RNA와 일치시킬지 결정
    if (Math.random() < 0.5) {
        gameState.dnaStrand1 = dnaFromRNA;
        gameState.dnaStrand2 = dnaFromRNA.map(base => complement[base]);
        gameState.correctRNA = 2; // strand2가 RNA와 일치하지 않음
    } else {
        gameState.dnaStrand2 = dnaFromRNA;
        gameState.dnaStrand1 = dnaFromRNA.map(base => complement[base]);
        gameState.correctRNA = 1; // strand1이 RNA와 일치하지 않음
    }
    
    // 빈칸 설정
    gameState.blanks = { dna: [], rna: [], protein: [] };
    
    // DNA 빈칸 (correctRNA 가닥에만 빈칸 생성)
    if (blankConfig.dna > 0) {
        const dnaIndices = [];
        while (dnaIndices.length < blankConfig.dna) {
            const idx = Math.floor(Math.random() * 12);
            if (!dnaIndices.includes(idx)) dnaIndices.push(idx);
        }
        gameState.blanks.dna = dnaIndices;
    }
    
    // RNA 빈칸
    const rnaIndices = [];
    while (rnaIndices.length < blankConfig.rna) {
        const idx = Math.floor(Math.random() * 12);
        if (!rnaIndices.includes(idx)) rnaIndices.push(idx);
    }
    gameState.blanks.rna = rnaIndices;
    
    // 단백질 빈칸
    const proteinIndices = [];
    while (proteinIndices.length < blankConfig.protein) {
        const idx = Math.floor(Math.random() * 4);
        if (!proteinIndices.includes(idx)) proteinIndices.push(idx);
    }
    gameState.blanks.protein = proteinIndices;
}

function renderGame() {
    renderDNA();
    renderRNA();
    renderProtein();
    renderPuzzlePieces();
    renderCodonTable();
}

function renderDNA() {
    const container = document.getElementById('dnaContainer');
    container.innerHTML = '';
    
    const strand1 = document.createElement('div');
    strand1.className = 'dna-strand';
    strand1.dataset.strand = '1';
    
    const strand2 = document.createElement('div');
    strand2.className = 'dna-strand';
    strand2.dataset.strand = '2';
    
    for (let i = 0; i < 12; i++) {
        const base1 = document.createElement('div');
        base1.className = 'base selectable';
        base1.dataset.strand = '1';
        base1.dataset.index = i;
        
        // correctRNA 가닥에만 빈칸 표시
        if (gameState.correctRNA === 1 && gameState.blanks.dna.includes(i)) {
            base1.classList.add('blank');
            base1.dataset.blank = 'true';
        } else {
            base1.textContent = gameState.dnaStrand1[i];
        }
        
        base1.addEventListener('click', () => selectStrand(1));
        setupDropZone(base1, 'dna', i, 1);
        strand1.appendChild(base1);
        
        const base2 = document.createElement('div');
        base2.className = 'base selectable';
        base2.dataset.strand = '2';
        base2.dataset.index = i;
        
        // correctRNA 가닥에만 빈칸 표시
        if (gameState.correctRNA === 2 && gameState.blanks.dna.includes(i)) {
            base2.classList.add('blank');
            base2.dataset.blank = 'true';
        } else {
            base2.textContent = gameState.dnaStrand2[i];
        }
        
        base2.addEventListener('click', () => selectStrand(2));
        setupDropZone(base2, 'dna', i, 2);
        strand2.appendChild(base2);
    }
    
    container.appendChild(strand1);
    container.appendChild(strand2);
}

function selectStrand(strandNum) {
    selectedStrand = strandNum;
    document.querySelectorAll('.base.selectable').forEach(base => {
        if (base.dataset.strand === String(strandNum)) {
            base.classList.add('selected');
        } else {
            base.classList.remove('selected');
        }
    });
}

function renderRNA() {
    const container = document.getElementById('rnaContainer');
    container.innerHTML = '';
    
    for (let i = 0; i < 12; i++) {
        const base = document.createElement('div');
        base.className = 'base';
        base.dataset.index = i;
        
        if (gameState.blanks.rna.includes(i)) {
            base.classList.add('blank');
            base.dataset.blank = 'true';
        } else {
            base.textContent = gameState.rna[i];
            base.classList.add('filled');
        }
        
        setupDropZone(base, 'rna', i);
        container.appendChild(base);
    }
}

function renderProtein() {
    const container = document.getElementById('proteinContainer');
    container.innerHTML = '';
    
    for (let i = 0; i < 4; i++) {
        const protein = document.createElement('div');
        protein.className = 'protein';
        protein.dataset.index = i;
        
        if (gameState.blanks.protein.includes(i)) {
            protein.classList.add('blank');
            protein.dataset.blank = 'true';
        } else {
            protein.textContent = gameState.proteins[i];
            protein.classList.add('filled');
        }
        
        setupDropZone(protein, 'protein', i);
        container.appendChild(protein);
    }
}

function renderPuzzlePieces() {
    const container = document.getElementById('puzzleArea');
    container.innerHTML = '';
    
    const pieces = [];
    
    // DNA 퍼즐 조각
    gameState.blanks.dna.forEach(idx => {
        const correctStrand = gameState.correctRNA === 1 ? 
            gameState.dnaStrand1 : gameState.dnaStrand2;
        pieces.push({ type: 'dna', value: correctStrand[idx] });
    });
    
    // RNA 퍼즐 조각
    gameState.blanks.rna.forEach(idx => {
        pieces.push({ type: 'rna', value: gameState.rna[idx] });
    });
    
    // 단백질 퍼즐 조각
    gameState.blanks.protein.forEach(idx => {
        pieces.push({ type: 'protein', value: gameState.proteins[idx] });
    });
    
    // 섞기
    pieces.sort(() => Math.random() - 0.5);
    
    pieces.forEach((piece, idx) => {
        const div = document.createElement('div');
        div.className = `puzzle-piece ${piece.type === 'protein' ? 'protein' : ''}`;
        div.textContent = piece.value;
        div.dataset.type = piece.type;
        div.dataset.value = piece.value;
        div.dataset.pieceId = `piece-${idx}`;
        
        setupDraggable(div);
        container.appendChild(div);
    });
}

function renderCodonTable() {
    const container = document.getElementById('codonTable');
    container.innerHTML = '<strong style="font-size: 2vw; display: block; margin-bottom: 0.3vh;">코돈표</strong>';
    
    // 현재 사용된 단백질 4개
    const usedProteins = [...new Set(gameState.proteins)];
    
    // 무작위 단백질 2개 추가
    const allProteins = [...new Set(Object.values(CODON_TABLE))];
    const unusedProteins = allProteins.filter(p => !usedProteins.includes(p));
    const randomProteins = [];
    while (randomProteins.length < 2 && unusedProteins.length > 0) {
        const idx = Math.floor(Math.random() * unusedProteins.length);
        randomProteins.push(unusedProteins.splice(idx, 1)[0]);
    }
    
    const displayProteins = [...usedProteins, ...randomProteins];
    
    displayProteins.forEach(protein => {
        const codons = Object.keys(CODON_TABLE).filter(c => CODON_TABLE[c] === protein);
        const entry = document.createElement('div');
        entry.className = 'codon-entry';
        entry.innerHTML = `<strong>${protein}</strong>: ${codons.join(', ')}`;
        container.appendChild(entry);
    });
}

// 드래그 앤 드롭 설정
function setupDraggable(element) {
    let startX, startY;
    let isDragging = false;
    
    const onStart = (e) => {
        isDragging = true;
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        startX = touch.clientX;
        startY = touch.clientY;
        
        draggedElement = element.cloneNode(true);
        draggedElement.className = element.className + ' dragging';
        draggedElement.style.position = 'fixed';
        draggedElement.style.left = element.getBoundingClientRect().left + 'px';
        draggedElement.style.top = element.getBoundingClientRect().top + 'px';
        draggedElement.style.width = element.offsetWidth + 'px';
        draggedElement.style.height = element.offsetHeight + 'px';
        document.body.appendChild(draggedElement);
        
        draggedData = {
            type: element.dataset.type,
            value: element.dataset.value,
            pieceId: element.dataset.pieceId,
            originalElement: element
        };
        
        element.style.opacity = '0.3';
    };
    
    const onMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        const deltaX = touch.clientX - startX;
        const deltaY = touch.clientY - startY;
        
        draggedElement.style.left = (element.getBoundingClientRect().left + deltaX) + 'px';
        draggedElement.style.top = (element.getBoundingClientRect().top + deltaY) + 'px';
    };
    
    const onEnd = (e) => {
        if (!isDragging) return;
        isDragging = false;
        
        const touch = e.type.includes('touch') ? e.changedTouches[0] : e;
        const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
        
        if (dropTarget && dropTarget.dataset.blank === 'true') {
            handleDrop(dropTarget);
        }
        
        if (draggedElement && draggedElement.parentNode) {
            draggedElement.parentNode.removeChild(draggedElement);
        }
        
        if (draggedData && draggedData.originalElement) {
            draggedData.originalElement.style.opacity = '1';
        }
        
        draggedElement = null;
        draggedData = null;
    };
    
    element.addEventListener('mousedown', onStart);
    element.addEventListener('touchstart', onStart, { passive: false });
    
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove, { passive: false });
    
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);
}

function setupDropZone(element, type, index, strand = null) {
    element.dataset.dropType = type;
    element.dataset.dropIndex = index;
    if (strand) {
        element.dataset.dropStrand = strand;
    }
    
    element.addEventListener('click', () => {
        if (element.dataset.blank === 'true' && element.textContent === '') {
            // 빈칸 클릭 시 처리 (필요시)
        } else if (element.textContent !== '' && element.dataset.blank === 'true') {
            // 이미 채워진 퍼즐 조각을 다시 빼기
            returnPuzzlePiece(element, type, index);
        }
    });
}

function handleDrop(dropTarget) {
    if (!draggedData) return;
    
    const targetType = dropTarget.dataset.dropType || 
                       (dropTarget.parentElement.id.includes('dna') ? 'dna' :
                        dropTarget.parentElement.id.includes('rna') ? 'rna' : 'protein');
    
    // DNA 빈칸인 경우, correctRNA 가닥인지 확인
    if (targetType === 'dna') {
        const targetStrand = parseInt(dropTarget.dataset.dropStrand || dropTarget.dataset.strand);
        // correctRNA 가닥의 빈칸에만 드롭 가능
        if (targetStrand !== gameState.correctRNA) {
            return;
        }
    }
    
    // 기존에 채워진 퍼즐이 있다면 퍼즐 영역으로 복귀
    if (dropTarget.dataset.filledValue && dropTarget.dataset.pieceId) {
        const oldValue = dropTarget.dataset.filledValue;
        const oldPieceId = dropTarget.dataset.pieceId;
        const oldType = dropTarget.dataset.dropType;
        
        // 기존 퍼즐을 퍼즐 영역으로 복귀
        const puzzleArea = document.getElementById('puzzleArea');
        const returnedPiece = document.createElement('div');
        returnedPiece.className = `puzzle-piece ${oldType === 'protein' ? 'protein' : ''}`;
        returnedPiece.textContent = oldValue;
        returnedPiece.dataset.type = oldType;
        returnedPiece.dataset.value = oldValue;
        returnedPiece.dataset.pieceId = oldPieceId;
        
        setupDraggable(returnedPiece);
        puzzleArea.appendChild(returnedPiece);
    }
    
    // DNA와 RNA 퍼즐은 서로 호환 가능
    if ((draggedData.type === 'dna' || draggedData.type === 'rna') &&
        (targetType === 'dna' || targetType === 'rna')) {
        dropTarget.textContent = draggedData.value;
        dropTarget.classList.add('filled');
        dropTarget.classList.remove('blank');
        dropTarget.dataset.filledValue = draggedData.value;
        dropTarget.dataset.pieceId = draggedData.pieceId;
        
        // 원래 퍼즐 조각 제거
        if (draggedData.originalElement.parentElement.id === 'puzzleArea') {
            draggedData.originalElement.remove();
        }
    } else if (draggedData.type === targetType) {
        dropTarget.textContent = draggedData.value;
        dropTarget.classList.add('filled');
        dropTarget.classList.remove('blank');
        dropTarget.dataset.filledValue = draggedData.value;
        dropTarget.dataset.pieceId = draggedData.pieceId;
        
        // 원래 퍼즐 조각 제거
        if (draggedData.originalElement.parentElement.id === 'puzzleArea') {
            draggedData.originalElement.remove();
        }
    }
}

function returnPuzzlePiece(element, type, index) {
    const value = element.textContent;
    const pieceId = element.dataset.pieceId;
    
    element.textContent = '';
    element.classList.remove('filled');
    element.classList.add('blank');
    delete element.dataset.filledValue;
    delete element.dataset.pieceId;
    
    // 퍼즐 조각을 다시 왼쪽 영역에 추가
    const puzzleArea = document.getElementById('puzzleArea');
    const piece = document.createElement('div');
    piece.className = `puzzle-piece ${type === 'protein' ? 'protein' : ''}`;
    piece.textContent = value;
    piece.dataset.type = type;
    piece.dataset.value = value;
    piece.dataset.pieceId = pieceId;
    
    setupDraggable(piece);
    puzzleArea.appendChild(piece);
}

// 완료 버튼
document.getElementById('completeButton').addEventListener('click', checkAnswer);

function checkAnswer() {
    if (!selectedStrand) {
        showMessage('DNA 가닥을 선택해주세요!', 'error');
        return;
    }
    
    // 선택한 가닥이 RNA와 일치하지 않는 가닥인지 확인
    if (selectedStrand !== gameState.correctRNA) {
        showMessage('잘못된 DNA 가닥을 선택했습니다!', 'error');
        return;
    }
    
    // DNA 빈칸 확인
    const correctStrand = gameState.correctRNA === 1 ? 
        gameState.dnaStrand1 : gameState.dnaStrand2;
    
    for (let idx of gameState.blanks.dna) {
        const bases = document.querySelectorAll(`.base[data-strand="${gameState.correctRNA}"][data-index="${idx}"]`);
        const base = bases[0];
        if (!base || base.textContent !== correctStrand[idx]) {
            showMessage('DNA 퍼즐이 올바르지 않습니다!', 'error');
            return;
        }
    }
    
    // RNA 빈칸 확인
    const rnaBases = document.querySelectorAll('#rnaContainer .base');
    for (let idx of gameState.blanks.rna) {
        if (rnaBases[idx].textContent !== gameState.rna[idx]) {
            showMessage('RNA 퍼즐이 올바르지 않습니다!', 'error');
            return;
        }
    }
    
    // 단백질 빈칸 확인
    const proteins = document.querySelectorAll('#proteinContainer .protein');
    for (let idx of gameState.blanks.protein) {
        if (proteins[idx].textContent !== gameState.proteins[idx]) {
            showMessage('단백질 퍼즐이 올바르지 않습니다!', 'error');
            return;
        }
    }
    
    // 모두 정답
    showMessage('정답입니다!', 'success');
    
    setTimeout(() => {
        if (currentRound < 3) {
            currentRound++;
            loadRound(currentRound);
        } else {
            endGame();
        }
    }, 1500);
}

function showMessage(text, type) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.className = type;
    msg.style.display = 'block';
    
    setTimeout(() => {
        msg.style.display = 'none';
    }, 1500);
}

function endGame() {
    clearInterval(timerInterval);
    
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    
    document.getElementById('gameContainer').innerHTML = `
        <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; color: white;">
            <h1 style="font-size: 8vw; margin-bottom: 3vh;">게임 완료!</h1>
            <p style="font-size: 5vw; margin-bottom: 2vh;">최종 점수: ${score}점</p>
            <p style="font-size: 4vw; margin-bottom: 5vh;">소요 시간: ${minutes}분 ${seconds}초</p>
            <button onclick="location.reload()" style="padding: 3vh 8vw; font-size: 5vw; background: white; color: #667eea; border: none; border-radius: 50px; cursor: pointer; font-weight: bold;">다시 시작</button>
        </div>
    `;
}
