import React from 'react';
import { Check } from 'lucide-react';

export default function GameCard({ game, isSelected, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`relative rounded-xl overflow-hidden cursor-pointer transition-all duration-200 group
        ${isSelected ? 'ring-4 ring-blue-500 scale-[0.98]' : 'hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/10'}`}
    >
      <div className="aspect-[16/9] w-full bg-gray-800">
        <img 
          src={game.background_image || '/placeholder-game.jpg'} 
          alt={game.name}
          className="w-full h-full object-cover"
        />
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
      </div>
      
      {isSelected && (
        <div className="absolute inset-0 bg-blue-500/20 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-blue-500 rounded-full p-2 shadow-lg scale-110">
            <Check className="w-8 h-8 text-white" />
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="font-bold text-lg text-white leading-tight mb-1">{game.name}</h3>
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <span>★ {game.rating}</span>
          <span>•</span>
          <span className="truncate">{game.genres?.join(', ') || 'Unknown'}</span>
        </div>
      </div>
    </div>
  );
}
