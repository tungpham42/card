import React, { useReducer } from "react";
import Card from "./Card";
import { Card as CardType } from "../types";
import { klondikeReducer, initKlondikeGame } from "../game/klondike";
import { isAlternatingDescending } from "../game/utils";
import { soundManager } from "../sounds/SoundManager";

const KlondikeBoard: React.FC = () => {
  const [state, dispatch] = useReducer(
    klondikeReducer,
    undefined,
    initKlondikeGame,
  );

  const handleStockClick = () => {
    dispatch({ type: "DEAL_STOCK" });
    soundManager.playDeal();
  };

  const handleDragStart = (
    e: React.DragEvent,
    source: "waste" | "tableau" | "foundation",
    pileIndex: number,
    cardIndex?: number,
  ) => {
    // Determine if the card can be dragged (for tableau, sequence must be valid)
    let canDrag = true;
    if (source === "tableau") {
      const pile = state.tableau[pileIndex];
      const seq = pile.slice(cardIndex!);
      canDrag = seq.every((c) => c.faceUp) && isAlternatingDescending(seq);
    } else if (source === "foundation") {
      // Can drag from foundation? Usually not in Klondike, but we allow for simplicity? We'll disallow.
      canDrag = false;
    }
    if (!canDrag) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(
      "text/plain",
      JSON.stringify({ source, pileIndex, cardIndex }),
    );
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (
    e: React.DragEvent,
    target: "tableau" | "foundation",
    pileIndex: number,
  ) => {
    e.preventDefault();
    const dataStr = e.dataTransfer.getData("text/plain");
    if (!dataStr) return;
    const data = JSON.parse(dataStr);
    dispatch({
      type: "MOVE_CARDS",
      from: data,
      to: { target, pileIndex },
    });
    soundManager.playCardMove();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // Render foundations and stock/waste
  const renderTopArea = () => {
    // Stock and Waste
    const stockCard: CardType | null =
      state.stock.length > 0
        ? { ...state.stock[state.stock.length - 1], faceUp: false }
        : null;
    const wasteCard: CardType | null =
      state.waste.length > 0 ? state.waste[state.waste.length - 1] : null;

    return (
      <div className="top-area">
        <div className="stock-waste">
          <div
            onClick={handleStockClick}
            className="pile"
            style={{ width: 100, height: 140, cursor: "pointer" }}
          >
            {stockCard ? <Card card={stockCard} /> : <EmptySlot />}
          </div>
          <div className="pile" style={{ width: 100, height: 140 }}>
            {wasteCard && (
              <Card
                card={wasteCard}
                draggable
                onDragStart={(e) => handleDragStart(e, "waste", 0)}
              />
            )}
          </div>
        </div>
        <div className="foundations">
          {state.foundations.map((pile, idx) => (
            <div
              key={idx}
              className="foundation pile"
              onDrop={(e) => handleDrop(e, "foundation", idx)}
              onDragOver={handleDragOver}
              style={{ width: 100, height: 140 }}
            >
              {pile.length > 0 ? (
                <Card card={pile[pile.length - 1]} />
              ) : (
                <EmptySlot suit="hearts" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTableau = () => (
    <div className="tableau">
      {state.tableau.map((pile, pileIdx) => (
        <div
          key={pileIdx}
          className="tableau-pile"
          onDrop={(e) => handleDrop(e, "tableau", pileIdx)}
          onDragOver={handleDragOver}
          style={{ minHeight: 140, minWidth: 100 }}
        >
          {pile.length === 0 ? (
            <EmptySlot />
          ) : (
            pile.map((card, cardIdx) => {
              const seq = pile.slice(cardIdx);
              const draggable = card.faceUp && isAlternatingDescending(seq);
              return (
                <Card
                  key={card.id}
                  card={card}
                  draggable={draggable}
                  onDragStart={(e) =>
                    handleDragStart(e, "tableau", pileIdx, cardIdx)
                  }
                  style={{
                    marginBottom: cardIdx === pile.length - 1 ? 0 : -80,
                  }}
                />
              );
            })
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="klondike-board">
      {state.gameWon && <div className="win-message">You Win! 🎉</div>}
      {renderTopArea()}
      {renderTableau()}
    </div>
  );
};

// Simple empty slot component
const EmptySlot: React.FC<{ suit?: string }> = ({ suit }) => (
  <div
    style={{
      width: 100,
      height: 140,
      borderRadius: 8,
      border: "2px dashed #aaa",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#aaa",
    }}
  >
    {suit ? "♠" : ""}
  </div>
);

export default KlondikeBoard;
