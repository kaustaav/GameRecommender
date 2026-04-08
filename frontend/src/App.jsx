import React, { useState } from 'react';
import GameBrowser from './components/GameBrowser';
import SelectionTray from './components/SelectionTray';
import ResultsPanel from './components/ResultsPanel';
import { useWebSocket } from './hooks/useWebSocket';

function App() {
  const [selectedGames, setSelectedGames] = useState([]);
  const [chatContext, setChatContext] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);

  // WS URL pointing to our FastAPI backend
  const wsUrl = "ws://localhost:8000/ws/recommend";
  const { streamData, recommendations, isStreaming, sendPayload } = useWebSocket(wsUrl);

  const toggleGameSelection = (game) => {
    setSelectedGames(prev => {
      const exists = prev.find(g => g.id === game.id);
      if (exists) {
        return prev.filter(g => g.id !== game.id);
      }
      return [...prev, game];
    });
  };

  const removeGame = (gameToRemove) => {
    setSelectedGames(prev => prev.filter(g => g.id !== gameToRemove.id));
  };

  const handleGetRecommendations = () => {
    // Reset conversation history for new request
    setConversationHistory([]);
    sendPayload({
      liked_games: selectedGames.map(g => g.name),
      disliked_games: [],
      chat_context: chatContext,
      conversation_history: []
    });
  };

  const handleFollowUp = (message) => {
    // We update conversation history locally to include user's new message
    const newHistory = [
      ...conversationHistory,
      { role: "user", content: message }
    ];
    setConversationHistory(newHistory);
    
    sendPayload({
      liked_games: selectedGames.map(g => g.name),
      disliked_games: [],
      chat_context: chatContext,
      conversation_history: newHistory
    });
  };

  return (
    <div className="h-screen w-full bg-gray-950 text-gray-100 overflow-hidden flex flex-col font-sans">
      <header className="h-16 border-b border-gray-800 flex items-center px-6 bg-gray-900 shrink-0">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-black">
              P
            </div>
            <h1 className="text-xl font-bold tracking-tight">PlayStation<span className="text-gray-500 font-normal">Recommender</span></h1>
         </div>
      </header>
      
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Search & Discovery */}
        <div className="w-[30%] min-w-[320px] h-full shrink-0">
          <GameBrowser 
            selectedGames={selectedGames}
            toggleGameSelection={toggleGameSelection}
          />
        </div>

        {/* Middle Panel: Core Selection */}
        <div className="w-[25%] min-w-[300px] h-full border-r border-gray-800 shrink-0 shadow-2xl relative z-10">
          <SelectionTray 
            selectedGames={selectedGames}
            removeGame={removeGame}
            chatContext={chatContext}
            setChatContext={setChatContext}
            onGetRecommendations={handleGetRecommendations}
            isStreaming={isStreaming}
          />
        </div>

        {/* Right Panel: Results & Chat */}
        <div className="flex-1 min-w-[400px] h-full bg-gray-900">
          <ResultsPanel 
            isStreaming={isStreaming}
            streamData={streamData}
            recommendations={recommendations}
            onFollowUp={handleFollowUp}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
