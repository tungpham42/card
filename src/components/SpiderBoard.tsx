import React, { useReducer } from "react";
import Card from "./Card";
import { SuitsCount } from "../types";
import { spiderReducer, initSpiderGame } from "../game/spider";
import { isSameSuitDescending } from "../game/utils";
import { soundManager } from "../sounds/SoundManager";

interface SpiderBoardProps {
  suitsCount: SuitsCount;
}

const SpiderBoard: React.FC<SpiderBoardProps> = ({ suitsCount }) => {
  const [state, dispatch] = useReducer(spiderReducer, suitsCount, (sc) =>
    initSpiderGame(sc),
  );

  // When suitsCount changes, we need to reinitialize (handled by key in App)
  // But also handle via effect if needed.

  const handleStockClick = () => {
    dispatch({ type: "DEAL_STOCK" });
    soundManager.playDeal();
  };

  const handleDragStart = (
    e: React.DragEvent,
    pileIndex: number,
    cardIndex: number,
  ) => {
    const pile = state.tableau[pileIndex];
    const seq = pile.slice(cardIndex);
    const canDrag = seq.every((c) => c.faceUp) && isSameSuitDescending(seq);
    if (!canDrag) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(
      "text/plain",
      JSON.stringify({
        source: "tableau",
        pileIndex,
        cardIndex,
      }),
    );
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e: React.DragEvent, targetPileIndex: number) => {
    e.preventDefault();
    const dataStr = e.dataTransfer.getData("text/plain");
    if (!dataStr) return;
    const data = JSON.parse(dataStr);
    dispatch({
      type: "MOVE_CARDS",
      from: data,
      to: { target: "tableau", pileIndex: targetPileIndex },
    });
    soundManager.playCardMove();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  return (
    <div className="spider-board">
      {state.gameWon && <div className="win-message">You Win! 🎉</div>}
      <div className="top-area">
        <div
          className="stock"
          onClick={handleStockClick}
          style={{ cursor: "pointer" }}
        >
          {state.stock.length > 0 ? (
            <Card
              card={{ id: "stock", suit: "spades", rank: 1, faceUp: false }}
            />
          ) : (
            <EmptySlot />
          )}
        </div>
        <div className="foundations">
          {state.foundations.map((pile, idx) => (
            <div
              key={idx}
              className="foundation pile"
              style={{ width: 100, height: 140 }}
            >
              {pile.length > 0 ? (
                <Card card={pile[pile.length - 1]} />
              ) : (
                <EmptySlot />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="tableau">
        {state.tableau.map((pile, pileIdx) => (
          <div
            key={pileIdx}
            className="tableau-pile"
            onDrop={(e) => handleDrop(e, pileIdx)}
            onDragOver={handleDragOver}
            style={{ minHeight: 140, minWidth: 100 }}
          >
            {pile.length === 0 ? (
              <EmptySlot />
            ) : (
              pile.map((card, cardIdx) => {
                const seq = pile.slice(cardIdx);
                const draggable = card.faceUp && isSameSuitDescending(seq);
                return (
                  <Card
                    key={card.id}
                    card={card}
                    draggable={draggable}
                    onDragStart={(e) => handleDragStart(e, pileIdx, cardIdx)}
                    style={{
                      marginBottom: cardIdx === pile.length - 1 ? 0 : -90,
                    }}
                  />
                );
              })
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const EmptySlot: React.FC = () => (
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
    ♠
  </div>
);

export default SpiderBoard;
