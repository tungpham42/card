import { Card, Suit, Rank } from "../types";

export function createDeck(
  numDecks: number,
  suits: Suit[] = ["hearts", "diamonds", "clubs", "spades"],
): Card[] {
  const deck: Card[] = [];
  for (let d = 0; d < numDecks; d++) {
    for (const suit of suits) {
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({
          id: `${d}-${suit}-${rank}`,
          suit,
          rank: rank as Rank,
          faceUp: false,
        });
      }
    }
  }
  return deck;
}

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isRed(suit: Suit): boolean {
  return suit === "hearts" || suit === "diamonds";
}

// Klondike: descending rank and alternating color
export function isAlternatingDescending(cards: Card[]): boolean {
  if (cards.length === 0) return false;
  for (let i = 0; i < cards.length - 1; i++) {
    const current = cards[i];
    const next = cards[i + 1];
    if (
      current.rank !== next.rank + 1 ||
      isRed(current.suit) === isRed(next.suit)
    ) {
      return false;
    }
  }
  return true;
}

// Spider: descending rank and same suit
export function isSameSuitDescending(cards: Card[]): boolean {
  if (cards.length === 0) return false;
  const suit = cards[0].suit;
  for (let i = 0; i < cards.length - 1; i++) {
    if (cards[i].suit !== suit || cards[i].rank !== cards[i + 1].rank + 1) {
      return false;
    }
  }
  return true;
}

export const suitSymbols: Record<Suit, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

export const suitColors: Record<Suit, string> = {
  hearts: "#d32f2f",
  diamonds: "#d32f2f",
  clubs: "#212121",
  spades: "#212121",
};

export const rankLabels: Record<Rank, string> = {
  1: "A",
  2: "2",
  3: "3",
  4: "4",
  5: "5",
  6: "6",
  7: "7",
  8: "8",
  9: "9",
  10: "10",
  11: "J",
  12: "Q",
  13: "K",
};
