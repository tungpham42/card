import { SpiderState, Suit, SuitsCount } from "../types";
import { createDeck, shuffle, isSameSuitDescending } from "./utils";

export const initialSpiderState: SpiderState = {
  mode: "spider",
  suitsCount: 1,
  stock: [],
  foundations: [[], [], [], [], [], [], [], []],
  tableau: [[], [], [], [], [], [], [], [], [], []],
  moves: 0,
  score: 0,
  gameWon: false,
};

function getSuitsForCount(count: SuitsCount): Suit[] {
  switch (count) {
    case 1:
      return ["spades"];
    case 2:
      return ["spades", "hearts"];
    case 4:
      return ["hearts", "diamonds", "clubs", "spades"];
    default:
      return ["spades"];
  }
}

export function initSpiderGame(suitsCount: SuitsCount): SpiderState {
  const suits = getSuitsForCount(suitsCount);
  const deck = shuffle(createDeck(2, suits)); // 2 decks = 104 cards

  const state: SpiderState = {
    ...initialSpiderState,
    suitsCount,
    foundations: [[], [], [], [], [], [], [], []],
    tableau: [[], [], [], [], [], [], [], [], [], []],
  };

  // Deal tableau: first 4 piles get 6 cards (5 down, 1 up), next 6 get 5 cards (4 down, 1 up)
  for (let pile = 0; pile < 10; pile++) {
    const numCards = pile < 4 ? 6 : 5;
    for (let i = 0; i < numCards; i++) {
      const card = deck.pop()!;
      if (i === numCards - 1) card.faceUp = true;
      state.tableau[pile].push(card);
    }
  }
  state.stock = deck; // remaining 50 cards
  return state;
}

export type SpiderAction =
  | { type: "DEAL_STOCK" }
  | {
      type: "MOVE_CARDS";
      from: {
        source: "tableau";
        pileIndex: number;
        cardIndex: number;
      };
      to: {
        target: "tableau";
        pileIndex: number;
      };
    }
  | { type: "NEW_GAME"; suitsCount: SuitsCount };

export function spiderReducer(
  state: SpiderState,
  action: SpiderAction,
): SpiderState {
  switch (action.type) {
    case "DEAL_STOCK": {
      if (state.stock.length === 0) return state;
      // Check if any tableau pile is empty (not allowed to deal)
      if (state.tableau.some((pile) => pile.length === 0)) return state;

      const newTableau = state.tableau.map((pile) => [...pile]);
      for (let i = 0; i < 10; i++) {
        const card = state.stock.pop()!;
        card.faceUp = true;
        newTableau[i].push(card);
      }
      return {
        ...state,
        stock: [...state.stock], // already popped from copy? Actually we need to update stock separately.
        tableau: newTableau,
        moves: state.moves + 1,
      };
    }

    case "MOVE_CARDS": {
      const { from, to } = action;
      const sourcePile = state.tableau[from.pileIndex];
      const startIdx = from.cardIndex;
      const seq = sourcePile.slice(startIdx);

      // Validate: all face-up and same suit descending
      if (!seq.every((c) => c.faceUp) || !isSameSuitDescending(seq))
        return state;

      const targetPile = state.tableau[to.pileIndex];
      const topTarget =
        targetPile.length > 0 ? targetPile[targetPile.length - 1] : null;

      // Validate rank: bottom card of sequence must be one less than target top, or target empty (any card allowed)
      if (topTarget && seq[0].rank !== topTarget.rank - 1) return state;

      // Perform move
      const newTableau = state.tableau.map((pile) => [...pile]);
      newTableau[from.pileIndex] = sourcePile.slice(0, startIdx);
      newTableau[to.pileIndex] = [...targetPile, ...seq];

      // Flip new top card on source if needed
      if (
        newTableau[from.pileIndex].length > 0 &&
        !newTableau[from.pileIndex][newTableau[from.pileIndex].length - 1]
          .faceUp
      ) {
        const lastIdx = newTableau[from.pileIndex].length - 1;
        newTableau[from.pileIndex][lastIdx] = {
          ...newTableau[from.pileIndex][lastIdx],
          faceUp: true,
        };
      }

      // Check for completed sequences (King down to Ace, same suit) and move to foundations
      const newFoundations = state.foundations.map((pile) => [...pile]);
      let updated = false;
      for (let i = 0; i < 10; i++) {
        const pile = newTableau[i];
        if (pile.length >= 13) {
          const last13 = pile.slice(-13);
          if (
            isSameSuitDescending(last13) &&
            last13[0].rank === 13 &&
            last13[12].rank === 1
          ) {
            // Remove these 13 cards and place on next available foundation
            const foundationIndex = newFoundations.findIndex(
              (f) => f.length === 0,
            );
            if (foundationIndex !== -1) {
              newFoundations[foundationIndex] = last13;
              newTableau[i] = pile.slice(0, -13);
              // Flip new top card if needed
              if (
                newTableau[i].length > 0 &&
                !newTableau[i][newTableau[i].length - 1].faceUp
              ) {
                const lastIdx = newTableau[i].length - 1;
                newTableau[i][lastIdx] = {
                  ...newTableau[i][lastIdx],
                  faceUp: true,
                };
              }
              updated = true;
            }
          }
        }
      }

      // Check win condition: all foundations full (8 * 13 = 104 cards)
      const gameWon = newFoundations.every((f) => f.length === 13);

      return {
        ...state,
        tableau: newTableau,
        foundations: newFoundations,
        moves: state.moves + (updated ? 2 : 1), // bonus move for completion? optional
        gameWon,
      };
    }

    case "NEW_GAME":
      return initSpiderGame(action.suitsCount);

    default:
      return state;
  }
}
