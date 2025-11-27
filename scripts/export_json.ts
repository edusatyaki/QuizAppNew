
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

async function generateJson() {
    try {
        const csvFilePath = path.join(process.cwd(), 'questions.csv');
        const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

        const rows = parse(fileContent, {
            columns: false,
            skip_empty_lines: true,
            from_line: 2
        });

        const allAnswers = rows.map((r: any) => r[3]).filter((a: any) => a);
        const questions = [];

        for (const row of rows) {
            if (row.length < 5) continue;

            const answer = row[3];
            const explanation = row[4];
            const questionText = `What is the command to: ${explanation}`;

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

            questions.push({
                question: questionText,
                options,
                correctAnswer: answer,
                explanation: explanation
            });
        }

        const outputPath = path.join(process.cwd(), 'vanilla', 'questions.json');
        fs.writeFileSync(outputPath, JSON.stringify(questions, null, 2));
        console.log(`Successfully wrote ${questions.length} questions to ${outputPath}`);

    } catch (error) {
        console.error('Error generating JSON:', error);
    }
}

generateJson();
