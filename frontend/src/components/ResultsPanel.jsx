import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles } from 'lucide-react';
import RecommendationCard from './RecommendationCard';

export default function ResultsPanel({ isStreaming, streamData, recommendations, onFollowUp }) {
  const [followUpMsg, setFollowUpMsg] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [streamData]);

  const handleSend = (e) => {
    e.preventDefault();
    if (followUpMsg.trim() && !isStreaming) {
      onFollowUp(followUpMsg);
      setFollowUpMsg('');
    }
  };

  if (!isStreaming && recommendations.length === 0 && !streamData) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-900/30 text-gray-500 font-medium">
        <Sparkles className="w-16 h-16 mb-4 opacity-20" />
        <p>Your tailored picks will appear here.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900/30">
      <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
        {/* If we have complete recommendations, show the cards */}
        {recommendations.length > 0 ? (
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-white mb-8">Your Matches</h2>
            {recommendations.map((rec, i) => (
              <RecommendationCard key={i} rec={rec} />
            ))}
          </div>
        ) : (
          /* Streaming view */
          <div className="prose prose-invert prose-blue max-w-none">
            {/* During stream, we might just have a loading state or raw markdown */}
            <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-inner font-mono text-sm leading-relaxed text-blue-300">
               {streamData || "Connecting to intelligence matrix..."}
               {isStreaming && <span className="animate-pulse">▋</span>}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {recommendations.length > 0 && (
        <div className="p-6 border-t border-gray-800 bg-gray-900 border-l">
          <form onSubmit={handleSend} className="relative">
            <input
              type="text"
              value={followUpMsg}
              onChange={(e) => setFollowUpMsg(e.target.value)}
              placeholder="Refine results? e.g. 'Too many RPGs, give me action.'"
              className="w-full bg-gray-800 border-none py-4 pl-4 pr-14 rounded-xl text-white focus:ring-2 focus:ring-blue-500 shadow-inner"
              disabled={isStreaming}
            />
            <button
              type="submit"
              disabled={!followUpMsg.trim() || isStreaming}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:bg-gray-700 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
