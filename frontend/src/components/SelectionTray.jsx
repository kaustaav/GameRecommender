import React from 'react';
import { X, Sparkles } from 'lucide-react';

export default function SelectionTray({ selectedGames, removeGame, chatContext, setChatContext, onGetRecommendations, isStreaming }) {
  return (
    <div className="h-full flex flex-col bg-gray-900/50">
      <div className="p-6 flex-1 flex flex-col">
        <h2 className="text-2xl font-black text-white mb-6">Your Profile</h2>
        
        <div className="mb-6 flex-1 max-h-[40%] overflow-y-auto pr-2">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Selected Games ({selectedGames.length})</h3>
          
          {selectedGames.length === 0 ? (
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center text-gray-500">
              Select games you enjoy from the browser.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {selectedGames.map(game => (
                <div key={game.id} className="relative group bg-gray-800 border border-gray-700 pr-8 pl-3 py-1.5 rounded-full flex items-center gap-2 hover:border-gray-500 transition-colors">
                  <span className="text-sm font-medium text-gray-200 truncate max-w-[150px]">{game.name}</span>
                  <button 
                    onClick={() => removeGame(game)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-full bg-gray-700/50 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-end">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Vibe Check (Optional)</h3>
          <textarea
            value={chatContext}
            onChange={(e) => setChatContext(e.target.value)}
            placeholder="Tell me more... e.g. 'I love deep stories but hate grinding', 'Looking for something shorter than 20 hours', 'Sci-fi only'."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl p-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 placeholder-gray-600 shadow-inner"
          />
        </div>
      </div>

      <div className="p-6 border-t border-gray-800 bg-gray-900/80">
        <button
          onClick={onGetRecommendations}
          disabled={selectedGames.length === 0 || isStreaming}
          className="w-full relative overflow-hidden bg-white text-gray-900 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed font-bold py-4 px-6 rounded-xl transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 group"
        >
          {isStreaming ? (
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-gray-900 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-900 rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-gray-900 rounded-full animate-bounce delay-200"></span>
            </span>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span>Get Recommendations</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
