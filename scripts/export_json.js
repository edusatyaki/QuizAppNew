
const fs = require('fs');
const path = require('path');

function parseCSV(text) {
    const lines = text.split('\n');
    const result = [];
    // Skip header
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Simple CSV parser handling quotes
        const row = [];
        let inQuote = false;
        let current = '';

        for (let char of line) {
            if (char === '"') {
                inQuote = !inQuote;
            } else if (char === ',' && !inQuote) {
                row.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        row.push(current.trim());
        result.push(row);
    }
    return result;
}

async function generateJson() {
    try {
        const csvFilePath = path.join(process.cwd(), 'questions.csv');
        const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

        const rows = parseCSV(fileContent);

        // Index 3 is Answer, Index 4 is Explanation
        const allAnswers = rows.map(r => r[3]).filter(a => a);
        const questions = [];

        for (const row of rows) {
            if (row.length < 5) continue;

            const answer = row[3];
            const explanation = row[4];

            // Clean up quotes if present
            const cleanAnswer = answer ? answer.replace(/^"|"$/g, '') : '';
            const cleanExplanation = explanation ? explanation.replace(/^"|"$/g, '') : '';

            if (!cleanAnswer || !cleanExplanation) continue;

            const questionText = `What is the command to: ${cleanExplanation}`;

            const wrongOptions = new Set();
            while (wrongOptions.size < 3) {
                const randomAns = allAnswers[Math.floor(Math.random() * allAnswers.length)];
                const cleanRandom = randomAns ? randomAns.replace(/^"|"$/g, '') : '';

                if (cleanRandom !== cleanAnswer && cleanRandom) {
                    wrongOptions.add(cleanRandom);
                }
            }

            const options = [cleanAnswer, ...Array.from(wrongOptions)];
            // Shuffle options
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            questions.push({
                question: questionText,
                options,
                correctAnswer: cleanAnswer,
                explanation: cleanExplanation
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
