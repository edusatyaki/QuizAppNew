
let questions = [];
let currentIndex = 0;
let score = 0;
let correct = 0;
let wrong = 0;
let isAnswered = false;

// DOM Elements
const scoreEl = document.getElementById('score');
const correctEl = document.getElementById('correct');
const wrongEl = document.getElementById('wrong');
const questionBadgeEl = document.getElementById('question-badge');
const questionTextEl = document.getElementById('question-text');
const optionsContainerEl = document.getElementById('options-container');
const explanationContainerEl = document.getElementById('explanation-container');
const explanationTextEl = document.getElementById('explanation-text');
const nextBtnContainerEl = document.getElementById('next-btn-container');
const nextBtnEl = document.getElementById('next-btn');
const quizContainerEl = document.getElementById('quiz-container');

// Fetch questions
async function loadQuestions() {
    try {
        const response = await fetch('vanilla/questions.json');
        questions = await response.json();
        // Shuffle questions
        questions = questions.sort(() => 0.5 - Math.random());
        loadQuestion(0);
    } catch (error) {
        console.error('Error loading questions:', error);
        questionTextEl.textContent = 'Error loading questions. Please try again.';
    }
}

function loadQuestion(index) {
    if (index >= questions.length) {
        // Quiz Finished
        quizContainerEl.innerHTML = `
            <div class="main-quiz-card text-center">
                <h2 class="mb-4">Quiz Completed!</h2>
                <p class="fs-4 mb-4">Your Score: <span class="text-emerald fw-bold">${score}</span></p>
                <div class="d-flex justify-content-center gap-4 mb-4">
                    <div class="text-success">Correct: ${correct}</div>
                    <div class="text-danger">Wrong: ${wrong}</div>
                </div>
                <button class="button-33" onclick="location.reload()">Play Again</button>
            </div>
        `;
        return;
    }

    const currentQuestion = questions[index];
    isAnswered = false;

    // Update UI
    questionBadgeEl.textContent = `Question ${index + 1} of ${questions.length}`;
    questionTextEl.textContent = currentQuestion.question;

    // Reset UI states
    explanationContainerEl.classList.add('d-none');
    nextBtnContainerEl.classList.add('d-none');

    // Render Options
    optionsContainerEl.innerHTML = '';
    currentQuestion.options.forEach((option, i) => {
        const button = document.createElement('button');
        button.className = 'answer-option';
        button.innerHTML = `
            <span class="letter-badge">${String.fromCharCode(65 + i)}</span>
            <span class="option-text">${option}</span>
        `;
        button.onclick = () => handleAnswer(option, currentQuestion.correctAnswer, button);
        optionsContainerEl.appendChild(button);
    });

    // Animation reset
    const card = document.querySelector('.main-quiz-card');
    card.classList.remove('fade-in-up');
    void card.offsetWidth; // trigger reflow
    card.classList.add('fade-in-up');
}

function handleAnswer(selectedOption, correctAnswer, buttonEl) {
    if (isAnswered) return;
    isAnswered = true;

    const isCorrect = selectedOption === correctAnswer;
    const buttons = optionsContainerEl.querySelectorAll('.answer-option');

    // Update Score
    if (isCorrect) {
        score += 10;
        correct++;
        scoreEl.textContent = score;
        correctEl.textContent = correct;
        buttonEl.classList.add('correct');
        triggerConfetti();
    } else {
        wrong++;
        wrongEl.textContent = wrong;
        buttonEl.classList.add('wrong');
        // Highlight correct answer
        buttons.forEach(btn => {
            if (btn.querySelector('.option-text').textContent === correctAnswer) {
                btn.classList.add('correct');
            }
        });
    }

    // Disable all buttons
    buttons.forEach(btn => btn.disabled = true);

    // Show Explanation after 1 second
    setTimeout(() => {
        const currentQuestion = questions[currentIndex];
        if (currentQuestion.explanation) {
            explanationTextEl.textContent = currentQuestion.explanation;
            explanationContainerEl.classList.remove('d-none');
            // Add slide down animation class if needed
        }
        nextBtnContainerEl.classList.remove('d-none');
    }, 1000);
}

nextBtnEl.onclick = () => {
    currentIndex++;
    loadQuestion(currentIndex);
};

function triggerConfetti() {
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
    });
}

// Start
loadQuestions();
