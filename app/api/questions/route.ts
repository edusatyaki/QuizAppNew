import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Question from '@/models/Question';

export async function GET() {
    try {
        await dbConnect();
        // Fetch all questions or a random subset
        // For now, let's fetch all and shuffle on client, or shuffle here.
        // Let's shuffle here to avoid sending too much data if we limit.
        // But user asked for 100 questions, so sending all 100 is fine.

        const questions = await Question.find({});

        // Shuffle questions
        const shuffled = questions.sort(() => 0.5 - Math.random());

        return NextResponse.json(shuffled);
    } catch (error) {
        console.error('Error fetching questions:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
