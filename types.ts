
export enum GameState {
  MENU = 'MENU',
  BRIEFING = 'BRIEFING',
  PLAYING = 'PLAYING',
  RESULTS = 'RESULTS',
  LOADING_ROAST = 'LOADING_ROAST',
  ARCHIVE = 'ARCHIVE'
}

export interface GrammarPoint {
  title: string;
  syntax: string;
  useCase: string;
  keywords: string[];
  example: string;
  commonError: string;
}

export interface Question {
  id: number;
  text: string;
  expectedTense: string;
  hint: string;
}

export interface Scenario {
  id: string;
  title: string;
  context: string;
  story: string;
  tone: string;
  npcName: string;
  questions: Question[];
  level: 1 | 2;
}

export interface UserAnswer {
  questionId: number;
  questionText: string;
  answer: string;
  errors: {
    message: string;
    explanation: string;
  }[];
  suggestions?: string[];
}

export interface GrammarRule {
  regex: RegExp;
  message: string;
  templateCategory: string;
}

export interface UserStats {
  bestTimes: Record<string, number>;
  mistakeFrequency: Record<string, number>;
  totalSessions: number;
}
