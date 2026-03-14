// 단어 학습 플래시 카드 앱
class FlashCardApp {
    constructor() {
        this.words = [];
        this.currentWords = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.totalQuestions = 10;
        this.scores = [];
        
        this.initializeElements();
        this.bindEvents();
        this.loadWords();
        this.initializeScores();
    }

    initializeElements() {
        // 화면 요소
        this.startScreen = document.getElementById('startScreen');
        this.studyScreen = document.getElementById('studyScreen');
        this.resultScreen = document.getElementById('resultScreen');
        
        // 버튼 요소
        this.startBtn = document.getElementById('startBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.homeBtn = document.getElementById('homeBtn');
        this.scoresBtn = document.getElementById('scoresBtn');
        this.clearScoresBtn = document.getElementById('clearScoresBtn');
        
        // 학습 화면 요소
        this.currentWordEl = document.getElementById('currentWord');
        this.optionsContainer = document.getElementById('optionsContainer');
        this.progressBar = document.getElementById('progressBar');
        this.currentQuestionEl = document.getElementById('currentQuestion');
        this.totalQuestionsEl = document.getElementById('totalQuestions');
        this.resultAlert = document.getElementById('resultAlert');
        this.resultContent = document.getElementById('resultContent');
        
        // 결과 화면 요소
        this.finalScoreEl = document.getElementById('finalScore');
        this.finalTotalEl = document.getElementById('finalTotal');
        this.finalProgressEl = document.getElementById('finalProgress');
        this.scoreMessageEl = document.getElementById('scoreMessage');
        
        // 점수 모달 요소
        this.scoresModal = new bootstrap.Modal(document.getElementById('scoresModal'));
        this.scoresList = document.getElementById('scoresList');
        this.noScores = document.getElementById('noScores');
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startStudy());
        this.restartBtn.addEventListener('click', () => this.startStudy());
        this.homeBtn.addEventListener('click', () => this.showStartScreen());
        this.scoresBtn.addEventListener('click', () => this.showScores());
        this.clearScoresBtn.addEventListener('click', () => this.clearScores());
    }

    async loadWords() {
        try {
            const response = await fetch('words.json');
            const data = await response.json();
            this.words = data;
            console.log(`총 ${this.words.length}개의 단어를 로드했습니다.`);
        } catch (error) {
            console.error('단어 데이터 로딩 실패:', error);
            this.showError('단어 데이터를 로드하는데 실패했습니다.');
        }
    }

    startStudy() {
        if (this.words.length < this.totalQuestions) {
            this.showError('학습할 단어가 충분하지 않습니다.');
            return;
        }

        // 랜덤으로 10개 단어 선택
        this.currentWords = this.shuffleArray([...this.words]).slice(0, this.totalQuestions);
        this.currentQuestionIndex = 0;
        this.score = 0;

        this.showStudyScreen();
        this.showCurrentQuestion();
    }

    showCurrentQuestion() {
        if (this.currentQuestionIndex >= this.currentWords.length) {
            this.showResults();
            return;
        }

        const currentWord = this.currentWords[this.currentQuestionIndex];
        this.currentWordEl.textContent = currentWord.word;
        this.currentQuestionEl.textContent = this.currentQuestionIndex + 1;
        this.totalQuestionsEl.textContent = this.totalQuestions;

        // 진행 바 업데이트
        const progress = ((this.currentQuestionIndex) / this.totalQuestions) * 100;
        this.progressBar.style.width = `${progress}%`;

        // 선택지 생성
        this.createOptions(currentWord);

        // 결과 알림 숨기기
        this.resultAlert.classList.add('d-none');
    }

    createOptions(word) {
        this.optionsContainer.innerHTML = '';
        
        // 정답과 보기들을 섞기
        const allOptions = [...word.options];
        const shuffledOptions = this.shuffleArray(allOptions);

        shuffledOptions.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'col-12 col-md-6';

            const button = document.createElement('button');
            button.className = 'btn option-btn';
            button.innerHTML = `
                <span class="option-number">${index + 1}</span>
                <span>${option}</span>
            `;
            button.addEventListener('click', () => this.selectAnswer(option, word.meaning, button));

            optionDiv.appendChild(button);
            this.optionsContainer.appendChild(optionDiv);
        });
    }

    selectAnswer(selectedAnswer, correctAnswer, button) {
        // 모든 버튼 비활성화
        const allButtons = this.optionsContainer.querySelectorAll('.option-btn');
        allButtons.forEach(btn => btn.disabled = true);

        // 정답 확인
        const isCorrect = selectedAnswer === correctAnswer;
        
        if (isCorrect) {
            button.classList.add('correct');
            this.score++;
            this.showResult(true, correctAnswer);
        } else {
            button.classList.add('incorrect');
            // 정답 버튼도 표시
            allButtons.forEach(btn => {
                if (btn.textContent.includes(correctAnswer)) {
                    btn.classList.add('correct');
                }
            });
            this.showResult(false, correctAnswer);
        }

        // 2초 후 다음 문제로
        setTimeout(() => {
            this.currentQuestionIndex++;
            this.showCurrentQuestion();
        }, 2000);
    }

    showResult(isCorrect, correctAnswer) {
        this.resultAlert.classList.remove('d-none', 'alert-success', 'alert-danger');
        this.resultAlert.classList.add(isCorrect ? 'alert-success' : 'alert-danger');

        const icon = isCorrect ? '✓' : '✗';
        const message = isCorrect ? 
            '정답입니다!' : 
            `오답입니다. 정답은 "${correctAnswer}"입니다.`;

        this.resultContent.innerHTML = `
            <div class="d-flex align-items-center">
                <span class="me-2" style="font-size: 1.5rem;">${icon}</span>
                <span>${message}</span>
            </div>
        `;
    }

    showResults() {
        // 마지막 진행 바 업데이트
        this.progressBar.style.width = '100%';

        // 점수 저장
        this.saveScore();

        // 결과 화면 표시
        this.finalScoreEl.textContent = this.score;
        this.finalTotalEl.textContent = this.totalQuestions;
        
        const percentage = (this.score / this.totalQuestions) * 100;
        this.finalProgressEl.style.width = `${percentage}%`;

        // 점수 메시지
        let message = '';
        if (percentage === 100) {
            message = '완벽합니다! 모든 문제를 맞추셨습니다! 🎉';
        } else if (percentage >= 80) {
            message = '훌륭합니다! 높은 점수를 기록했습니다! 👏';
        } else if (percentage >= 60) {
            message = '잘 하셨습니다! 더 노력해봅시다! 💪';
        } else {
            message = '더 많은 연습이 필요합니다. 다시 도전해보세요! 📚';
        }
        this.scoreMessageEl.textContent = message;

        this.showResultScreen();
    }

    async saveScore() {
        const scoreData = {
            score: this.score,
            total: this.totalQuestions,
            percentage: Math.round((this.score / this.totalQuestions) * 100),
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        try {
            const response = await fetch('tables/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(scoreData)
            });

            if (!response.ok) {
                throw new Error('점수 저장 실패');
            }

            console.log('점수가 저장되었습니다.');
        } catch (error) {
            console.error('점수 저장 실패:', error);
            // 로컬 스토리지에 백업 저장
            this.scores.unshift(scoreData);
            localStorage.setItem('flashcard_scores', JSON.stringify(this.scores));
        }
    }

    async loadScores() {
        try {
            const response = await fetch('tables/scores?limit=50&sort=timestamp');
            if (!response.ok) {
                throw new Error('점수 데이터 로딩 실패');
            }
            
            const data = await response.json();
            return data.data || [];
        } catch (error) {
            console.error('점수 데이터 로딩 실패:', error);
            // 로컬 스토리지에서 백업 데이터 로드
            const saved = localStorage.getItem('flashcard_scores');
            return saved ? JSON.parse(saved) : [];
        }
    }

    async showScores() {
        this.scores = await this.loadScores();
        this.scoresList.innerHTML = '';
        
        if (this.scores.length === 0) {
            this.noScores.classList.remove('d-none');
        } else {
            this.noScores.classList.add('d-none');
            
            this.scores.forEach(scoreData => {
                const scoreItem = document.createElement('div');
                scoreItem.className = 'score-item';
                
                const date = new Date(scoreData.date);
                const dateStr = date.toLocaleDateString('ko-KR') + ' ' + date.toLocaleTimeString('ko-KR', {hour: '2-digit', minute: '2-digit'});
                
                scoreItem.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="score-result">${scoreData.score}/${scoreData.total}</div>
                            <div class="score-date">${dateStr}</div>
                        </div>
                        <div class="score-percentage">${scoreData.percentage}%</div>
                    </div>
                `;
                
                this.scoresList.appendChild(scoreItem);
            });
        }

        this.scoresModal.show();
    }

    clearScores() {
        if (confirm('모든 점수 기록을 삭제하시겠습니까?')) {
            this.scores = [];
            localStorage.removeItem('flashcard_scores');
            this.showScores();
        }
    }

    // 화면 전환 메서드들
    showStartScreen() {
        this.startScreen.classList.remove('d-none');
        this.studyScreen.classList.add('d-none');
        this.resultScreen.classList.add('d-none');
    }

    showStudyScreen() {
        this.startScreen.classList.add('d-none');
        this.studyScreen.classList.remove('d-none');
        this.resultScreen.classList.add('d-none');
    }

    showResultScreen() {
        this.startScreen.classList.add('d-none');
        this.studyScreen.classList.add('d-none');
        this.resultScreen.classList.remove('d-none');
    }

    // 유틸리티 메서드들
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    showError(message) {
        alert(message);
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new FlashCardApp();
});