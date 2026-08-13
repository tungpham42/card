export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
}

export type GameMode = "klondike" | "spider";
export type SuitsCount = 1 | 2 | 4;

export interface KlondikeState {
  mode: "klondike";
  stock: Card[];
  waste: Card[];
  foundations: Card[][]; // 4 piles
  tableau: Card[][]; // 7 piles
  moves: number;
  score: number;
  gameWon: boolean;
}

export interface SpiderState {
  mode: "spider";
  suitsCount: SuitsCount;
  stock: Card[]; // remaining cards to deal (multiples of 10)
  foundations: Card[][]; // 8 piles for completed sequences
  tableau: Card[][]; // 10 piles
  moves: number;
  score: number;
  gameWon: boolean;
}

export type GameState = KlondikeState | SpiderState;
