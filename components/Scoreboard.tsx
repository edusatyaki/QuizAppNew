'use client';

import { motion } from 'framer-motion';
import { Trophy, CheckCircle, XCircle } from 'lucide-react';

interface ScoreboardProps {
    score: number;
    correct: number;
    wrong: number;
}

export default function Scoreboard({ score, correct, wrong }: ScoreboardProps) {
    return (
        <div className="glass-card flex flex-col gap-6 p-6 rounded-2xl text-white w-full max-w-xs relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
            <h2 className="text-2xl font-bold mb-4 text-center tracking-wide drop-shadow-md">Scoreboard</h2>

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                        <Trophy className="w-6 h-6 text-yellow-400" />
                    </div>
                    <span className="text-lg font-medium opacity-90">Score</span>
                </div>
                <motion.span
                    key={score}
                    initial={{ scale: 1.5, color: '#fbbf24' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    className="text-3xl font-bold drop-shadow-sm"
                >
                    {score}
                </motion.span>
            </div>

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/20 rounded-lg border border-green-500/30">
                        <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                    <span className="text-lg font-medium opacity-90">Correct</span>
                </div>
                <motion.span
                    key={correct}
                    initial={{ scale: 1.5, color: '#4ade80' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    className="text-3xl font-bold drop-shadow-sm"
                >
                    {correct}
                </motion.span>
            </div>

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-500/20 rounded-lg border border-red-500/30">
                        <XCircle className="w-6 h-6 text-red-400" />
                    </div>
                    <span className="text-lg font-medium opacity-90">Wrong</span>
                </div>
                <motion.span
                    key={wrong}
                    initial={{ scale: 1.5, color: '#f87171' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    className="text-3xl font-bold drop-shadow-sm"
                >
                    {wrong}
                </motion.span>
            </div>
        </div>
    );
}
