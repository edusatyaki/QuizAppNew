'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface QuestionCardProps {
    question: string;
    options: string[];
    onAnswer: (selected: string) => void;
    correctAnswer: string | null; // Pass this only after answered to show reveal
    isAnswered: boolean;
    currentIndex: number;
    totalQuestions: number;
    onNext: () => void;
    explanation?: string;
}

export default function QuestionCard({ question, options, onAnswer, correctAnswer, isAnswered, currentIndex, totalQuestions, onNext, explanation }: QuestionCardProps) {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    // Reset local state when question changes
    useEffect(() => {
        setSelectedOption(null);
    }, [question]);

    const handleSelect = (option: string) => {
        if (isAnswered) return;
        setSelectedOption(option);
        onAnswer(option);
    };

    const getOptionStyle = (option: string) => {
        if (!isAnswered) return '';
        if (option === correctAnswer) return 'border-green-500 !important';
        if (option === selectedOption && option !== correctAnswer) return 'border-red-500 !important';
        return '';
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.3 }}
                className="main-quiz-card"
            >
                {/* Question Badge */}
                <div className="mb-8">
                    <span className="question-badge">
                        Question {currentIndex + 1} of {totalQuestions}
                    </span>
                </div>

                {/* Question Text */}
                <h2 className="text-3xl font-bold mb-10 leading-snug" style={{ color: 'var(--text-dark)' }}>
                    {question}
                </h2>

                {/* Options */}
                <div className="flex flex-col gap-6">
                    {options.map((option, index) => {
                        const isSelected = option === selectedOption;
                        const isCorrect = option === correctAnswer;
                        const showCorrect = isAnswered && isCorrect;
                        const showWrong = isAnswered && isSelected && !isCorrect;

                        let optionClass = "answer-option";
                        if (showCorrect) optionClass += " correct";
                        else if (showWrong) optionClass += " wrong";
                        else if (isSelected && !isAnswered) optionClass += " selected";

                        return (
                            <motion.button
                                key={index}
                                whileTap={!isAnswered ? { scale: 0.98 } : {}}
                                onClick={() => handleSelect(option)}
                                disabled={isAnswered}
                                className={optionClass}
                            >
                                <div className="flex items-center gap-4">
                                    <span className="letter-badge">
                                        {String.fromCharCode(65 + index)}
                                    </span>
                                    <span className="font-medium flex-1 text-left" style={{ color: 'var(--text-dark)', fontSize: '18px' }}>
                                        {option}
                                    </span>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Explanation - Shows inline after answering */}
                {isAnswered && explanation && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.5, delay: 1 }}
                        className="mt-8 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6"
                    >
                        <div className="flex items-start gap-4">
                            <div className="bg-blue-500 rounded-full p-2 flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h4 className="text-lg font-bold text-blue-900 mb-2">Explanation</h4>
                                <p className="text-gray-700 leading-relaxed">{explanation}</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Next Button */}
                {isAnswered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-8 flex justify-end"
                    >
                        <button
                            onClick={onNext}
                            className="button-33 flex items-center gap-2"
                        >
                            Next
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </button>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
}
