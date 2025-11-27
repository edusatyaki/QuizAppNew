'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import Scoreboard from './Scoreboard';
import QuestionCard from './QuestionCard';
import { Loader2, AlertCircle } from 'lucide-react';

interface Question {
    _id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
}

export default function QuizBoard() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [score, setScore] = useState(0);
    const [correct, setCorrect] = useState(0);
    const [wrong, setWrong] = useState(0);

    const [isAnswered, setIsAnswered] = useState(false);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            const res = await fetch('/api/questions');
            if (!res.ok) throw new Error('Failed to fetch questions');
            const data = await res.json();
            setQuestions(data);
        } catch (err) {
            setError('Failed to load questions. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (selected: string) => {
        if (isAnswered) return;

        const currentQuestion = questions[currentIndex];
        const isCorrect = selected === currentQuestion.correctAnswer;

        setIsAnswered(true);

        if (isCorrect) {
            setScore(s => s + 10); // +10 points for correct
            setCorrect(c => c + 1);
            triggerConfetti();
            // Optional: Play sound here
        } else {
            setWrong(w => w + 1);
        }
    };

    const triggerConfetti = () => {
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
            confetti({
                particleCount: 2,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#bb0000', '#ffffff']
            });
            confetti({
                particleCount: 2,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#bb0000', '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };
        frame();
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setIsAnswered(false);
        } else {
            // Quiz Finished
            alert(`Quiz Finished! Final Score: ${score}`);
            // Reset or redirect
            window.location.reload();
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-white">
                <Loader2 className="w-12 h-12 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-red-400 gap-4">
                <AlertCircle className="w-12 h-12" />
                <p className="text-xl">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen text-white">
                <p className="text-xl">No questions found.</p>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];

    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 1000 : -1000,
            opacity: 0,
            scale: 0.9
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
            scale: 1
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? 1000 : -1000,
            opacity: 0,
            scale: 0.9
        })
    };

    const swipeConfidenceThreshold = 10000;
    const swipePower = (offset: number, velocity: number) => {
        return Math.abs(offset) * velocity;
    };

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--navy-bg)' }}>
            {/* Navbar with Scoreboard */}
            <nav className="px-8 py-5 flex items-center justify-between max-w-6xl mx-auto border-b border-white/10">
                <div className="text-white text-xl font-bold">
                    MONGO<span className="text-emerald-400">DB</span> QUIZ
                </div>

                {/* Scoreboard in Separate Boxes */}
                <div className="flex items-center gap-4">
                    {/* Score Box */}
                    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-6 py-3 flex flex-col items-center min-w-[100px]">
                        <span className="text-xs text-white/70 uppercase tracking-wider mb-1">Score</span>
                        <span className="text-2xl font-bold text-yellow-400">{score}</span>
                    </div>

                    {/* Correct Box */}
                    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-6 py-3 flex flex-col items-center min-w-[100px]">
                        <span className="text-xs text-white/70 uppercase tracking-wider mb-1">Correct</span>
                        <span className="text-2xl font-bold text-emerald-400">{correct}</span>
                    </div>

                    {/* Wrong Box */}
                    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-6 py-3 flex flex-col items-center min-w-[100px]">
                        <span className="text-xs text-white/70 uppercase tracking-wider mb-1">Wrong</span>
                        <span className="text-2xl font-bold text-red-400">{wrong}</span>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex items-center justify-center px-4" style={{ minHeight: 'calc(100vh - 90px)' }}>
                <AnimatePresence initial={false} custom={1} mode="wait">
                    <motion.div
                        key={currentIndex}
                        custom={1}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.2 }
                        }}
                        className="w-full"
                    >
                        <QuestionCard
                            question={currentQuestion.question}
                            options={currentQuestion.options}
                            correctAnswer={currentQuestion.correctAnswer}
                            onAnswer={handleAnswer}
                            isAnswered={isAnswered}
                            currentIndex={currentIndex}
                            totalQuestions={questions.length}
                            onNext={nextQuestion}
                            explanation={currentQuestion.explanation}
                        />
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
}
