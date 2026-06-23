export interface Question {
  id: string;
  question: string;
  answer: string;
  points: number;
}

export interface Game {
  id: string;
  title: string;
  createdAt: string;
  questions: Question[];
}
