export type Difficulty = 'normal' | 'boss';

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  difficulty: Difficulty;
  explanation: string;
}

export interface GameState {
  status: 'menu' | 'playing' | 'how-to-play' | 'finished';
  currentQuestionIndex: number;
  score: number;
  timeLeft: number;
  isBossMode: boolean;
  answers: { questionId: number; isCorrect: boolean; timeTaken: number }[];
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: string;
}
