import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Question from '../models/Question';

dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('Please define the MONGODB_URI environment variable inside .env.local');
    process.exit(1);
}

// Simple CSV parser that handles quoted fields
function parseCSV(text: string) {
    const lines = text.split('\n');
    const result = [];
    const headers = lines[0].split(',').map(h => h.trim());

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const row: string[] = [];
        let currentField = '';
        let insideQuotes = false;

        for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
                if (insideQuotes && line[j + 1] === '"') {
                    currentField += '"';
                    j++;
                } else {
                    insideQuotes = !insideQuotes;
                }
            } else if (char === ',' && !insideQuotes) {
                row.push(currentField.trim());
                currentField = '';
            } else {
                currentField += char;
            }
        }
        row.push(currentField.trim());
        result.push(row);
    }
    return result;
}

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI!);
        console.log('Connected to MongoDB');

        await Question.deleteMany({});
        console.log('Cleared existing questions');

        const csvPath = path.join(process.cwd(), 'questions.csv');
        const csvContent = fs.readFileSync(csvPath, 'utf-8');
        const rows = parseCSV(csvContent);

        // Rows structure based on CSV:
        // 0: Sr. No.
        // 1: Chapter
        // 2: Sub-Chapter
        // 3: Syntax (MongoDB Shell Command) -> This is the ANSWER
        // 4: Explanation -> This is the QUESTION (or part of it)

        const questionsToInsert = [];

        // Collect all answers to use as distractors
        const allAnswers = rows.map(r => r[3]).filter(a => a);

        for (const row of rows) {
            if (row.length < 5) continue;

            const answer = row[3];
            const explanation = row[4];

            // Construct a question. 
            // If explanation is present, use it as the question.
            // "What is the command to: <Explanation>?"
            const questionText = `What is the command to: ${explanation}`;

            // Generate 3 random wrong options
            const wrongOptions = new Set<string>();
            while (wrongOptions.size < 3) {
                const randomAns = allAnswers[Math.floor(Math.random() * allAnswers.length)];
                if (randomAns !== answer && randomAns) {
                    wrongOptions.add(randomAns);
                }
            }

            const options = [answer, ...Array.from(wrongOptions)];
            // Shuffle options
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            questionsToInsert.push({
                question: questionText,
                options,
                correctAnswer: answer,
                explanation: explanation
            });
        }

        await Question.insertMany(questionsToInsert);
        console.log(`Seeded ${questionsToInsert.length} questions`);

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seed();
