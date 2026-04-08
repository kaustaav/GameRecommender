import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useGameSearch } from '../hooks/useGameSearch';
import GameCard from './GameCard';

export default function GameBrowser({ selectedGames, toggleGameSelection }) {
  const [query, setQuery] = useState('');
  const { results, loading } = useGameSearch(query);

  return (
    <div className="h-full flex flex-col bg-gray-900 border-r border-gray-800">
      <div className="p-6 pb-2">
        <h2 className="text-2xl font-black text-white mb-6">Discover</h2>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search PlayStation games..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-gray-800 border-none rounded-full py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 placeholder-gray-500 shadow-inner"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 pt-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Scanning database...</p>
          </div>
        ) : query.length < 3 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-500 text-center px-4">
            <GamepadIcon className="w-12 h-12 mb-4 opacity-20" />
            <p>Type at least 3 characters to search.</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">No games found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.map(game => (
              <GameCard 
                key={game.id} 
                game={game} 
                isSelected={selectedGames.some(g => g.id === game.id)}
                onClick={() => toggleGameSelection(game)} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GamepadIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/>
      <line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/>
      <rect width="20" height="12" x="2" y="6" rx="2"/>
    </svg>
  );
}
