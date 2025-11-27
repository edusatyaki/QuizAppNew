import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
}

const QuestionSchema: Schema = new Schema({
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: String, required: true },
    explanation: { type: String },
});

export default mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
