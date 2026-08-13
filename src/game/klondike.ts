import { KlondikeState, Card } from "../types";
import { createDeck, shuffle, isRed, isAlternatingDescending } from "./utils";

export const initialKlondikeState: KlondikeState = {
  mode: "klondike",
  stock: [],
  waste: [],
  foundations: [[], [], [], []],
  tableau: [[], [], [], [], [], [], []],
  moves: 0,
  score: 0,
  gameWon: false,
};

export function initKlondikeGame(): KlondikeState {
  const deck = shuffle(createDeck(1));
  const state: KlondikeState = {
    ...initialKlondikeState,
    foundations: [[], [], [], []],
    tableau: [[], [], [], [], [], [], []],
  };

  // Deal tableau
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j <= i; j++) {
      const card = deck.pop()!;
      if (j === i) card.faceUp = true;
      state.tableau[i].push(card);
    }
  }
  state.stock = deck;
  return state;
}

export type KlondikeAction =
  | { type: "DEAL_STOCK" }
  | {
      type: "MOVE_CARDS";
      from: {
        source: "waste" | "tableau" | "foundation";
        pileIndex: number;
        cardIndex?: number; // for tableau, index of first card to drag
      };
      to: {
        target: "tableau" | "foundation";
        pileIndex: number;
      };
    }
  | { type: "NEW_GAME" };

export function klondikeReducer(
  state: KlondikeState,
  action: KlondikeAction,
): KlondikeState {
  switch (action.type) {
    case "DEAL_STOCK": {
      if (state.stock.length === 0) {
        // Reset waste back to stock (all face down)
        const waste = state.waste.map((c) => ({ ...c, faceUp: false }));
        return {
          ...state,
          stock: waste.reverse(),
          waste: [],
        };
      }
      const card = state.stock[state.stock.length - 1];
      const newStock = state.stock.slice(0, -1);
      return {
        ...state,
        stock: newStock,
        waste: [...state.waste, { ...card, faceUp: true }],
      };
    }

    case "MOVE_CARDS": {
      const { from, to } = action;
      let movedCards: Card[] = [];
      let newState: KlondikeState = { ...state };

      // Extract cards from source
      if (from.source === "waste") {
        if (state.waste.length === 0) return state;
        movedCards = [state.waste[state.waste.length - 1]];
        newState.waste = state.waste.slice(0, -1);
      } else if (from.source === "tableau") {
        const pile = state.tableau[from.pileIndex];
        const startIdx = from.cardIndex!;
        // Validate the sequence is draggable (alternating descending, face-up)
        const seq = pile.slice(startIdx);
        if (!seq.every((c) => c.faceUp) || !isAlternatingDescending(seq))
          return state;
        movedCards = seq;
        newState.tableau = [...state.tableau];
        newState.tableau[from.pileIndex] = pile.slice(0, startIdx);
        // Flip new top card if needed
        const newPile = newState.tableau[from.pileIndex];
        if (newPile.length > 0 && !newPile[newPile.length - 1].faceUp) {
          newState.tableau[from.pileIndex] = [
            ...newPile.slice(0, -1),
            { ...newPile[newPile.length - 1], faceUp: true },
          ];
        }
      } else {
        // from foundation
        const pile = state.foundations[from.pileIndex];
        if (pile.length === 0) return state;
        movedCards = [pile[pile.length - 1]];
        newState.foundations = [...state.foundations];
        newState.foundations[from.pileIndex] = pile.slice(0, -1);
      }

      // Validate and place on target
      if (to.target === "tableau") {
        const targetPile = newState.tableau[to.pileIndex];
        const topTarget =
          targetPile.length > 0 ? targetPile[targetPile.length - 1] : null;
        const bottomMoved = movedCards[0];

        if (targetPile.length === 0) {
          // Only King can be placed on empty tableau
          if (bottomMoved.rank !== 13) return state;
        } else {
          // Must be opposite color and rank one less than target top
          if (
            bottomMoved.rank !== topTarget!.rank - 1 ||
            isRed(bottomMoved.suit) === isRed(topTarget!.suit)
          ) {
            return state;
          }
        }
        newState.tableau = [...newState.tableau];
        newState.tableau[to.pileIndex] = [...targetPile, ...movedCards];
      } else if (to.target === "foundation") {
        if (movedCards.length !== 1) return state; // Only single cards to foundation
        const card = movedCards[0];
        const targetPile = newState.foundations[to.pileIndex];
        const topTarget =
          targetPile.length > 0 ? targetPile[targetPile.length - 1] : null;

        if (topTarget === null) {
          if (card.rank !== 1) return state; // Ace starts foundation
        } else {
          if (card.suit !== topTarget.suit || card.rank !== topTarget.rank + 1)
            return state;
        }
        newState.foundations = [...newState.foundations];
        newState.foundations[to.pileIndex] = [...targetPile, card];
      }

      // Check win condition
      const totalInFoundations = newState.foundations.reduce(
        (sum, pile) => sum + pile.length,
        0,
      );
      const gameWon = totalInFoundations === 52;

      return {
        ...newState,
        moves: newState.moves + 1,
        gameWon,
      };
    }

    case "NEW_GAME":
      return initKlondikeGame();

    default:
      return state;
  }
}
