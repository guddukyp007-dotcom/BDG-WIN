
import React from 'react';
import { GameType } from '../types';

interface GameCardProps {
  type: GameType;
  title: string;
  subtitle: string;
  image: string;
  onClick: () => void;
  featured?: boolean;
}

const GameCard: React.FC<GameCardProps> = ({ title, subtitle, image, onClick, featured }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl cursor-pointer transition-transform hover:scale-[1.02] active:scale-95 ${
        featured ? 'col-span-2 h-40' : 'h-32'
      }`}
    >
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent p-4 flex flex-col justify-center">
        <h3 className="text-white font-bold text-lg">{title}</h3>
        <p className="text-gray-300 text-xs">{subtitle}</p>
        <div className="mt-2 inline-flex items-center px-2 py-1 bg-yellow-500 rounded-md text-black text-[10px] font-bold w-fit">
          PLAY NOW
        </div>
      </div>
    </div>
  );
};

export default GameCard;
