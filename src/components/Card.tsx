import React from "react";
import { Card as CardType } from "../types";
import { suitSymbols, suitColors, rankLabels } from "../game/utils";

interface CardProps {
  card: CardType;
  isSelected?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  draggable?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

const Card: React.FC<CardProps> = ({
  card,
  isSelected = false,
  onClick,
  onDragStart,
  draggable = false,
  style,
  className,
}) => {
  const width = 100;
  const height = 140;
  const radius = 8;

  const cardStyle: React.CSSProperties = {
    cursor: onClick ? "pointer" : draggable ? "grab" : "default",
    ...style,
  };

  if (!card.faceUp) {
    return (
      <svg
        width={width}
        height={height}
        onClick={onClick}
        onDragStart={onDragStart}
        {...({ draggable } as any)}
        style={cardStyle}
        className={className}
      >
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx={radius}
          fill="#3f51b5"
          stroke="#1a237e"
          strokeWidth="2"
        />
        <rect
          x="5"
          y="5"
          width={width - 10}
          height={height - 10}
          rx={radius - 2}
          fill="#5c6bc0"
        />
        <circle cx={width / 2} cy={height / 2} r={20} fill="#7986cb" />
        <text
          x={width / 2}
          y={height / 2 + 5}
          textAnchor="middle"
          fill="#fff"
          fontSize="20"
          fontFamily="Arial"
        >
          ♠
        </text>
      </svg>
    );
  }

  const color = suitColors[card.suit];
  const label = rankLabels[card.rank];
  const symbol = suitSymbols[card.suit];

  return (
    <svg
      width={width}
      height={height}
      onClick={onClick}
      onDragStart={onDragStart}
      {...({ draggable } as any)}
      style={cardStyle}
      className={className}
    >
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        rx={radius}
        fill="#fff"
        stroke={isSelected ? "#ff9800" : "#bbb"}
        strokeWidth={isSelected ? 3 : 1}
      />
      <text
        x="8"
        y="20"
        fill={color}
        fontSize="14"
        fontFamily="Arial"
        fontWeight="bold"
      >
        {label}
      </text>
      <text x="8" y="36" fill={color} fontSize="14" fontFamily="Arial">
        {symbol}
      </text>
      <text
        x={width - 8}
        y={height - 8}
        fill={color}
        fontSize="14"
        fontFamily="Arial"
        fontWeight="bold"
        textAnchor="end"
        transform={`rotate(180, ${width - 8}, ${height - 8})`}
      >
        {label}
      </text>
      <text
        x={width - 8}
        y={height - 24}
        fill={color}
        fontSize="14"
        fontFamily="Arial"
        textAnchor="end"
        transform={`rotate(180, ${width - 8}, ${height - 24})`}
      >
        {symbol}
      </text>
      <text
        x={width / 2}
        y={height / 2 + 10}
        fill={color}
        fontSize="48"
        fontFamily="Arial"
        textAnchor="middle"
      >
        {symbol}
      </text>
    </svg>
  );
};

export default Card;
