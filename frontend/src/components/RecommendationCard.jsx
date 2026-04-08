import React from 'react';
import { AlertCircle, Gamepad2 } from 'lucide-react';

export default function RecommendationCard({ rec }) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-colors backdrop-blur-sm shadow-xl flex flex-col sm:flex-row group">
      
      {/* Image Panel */}
      {rec.background_image && (
        <div className="sm:w-2/5 md:w-1/3 relative h-56 sm:h-auto shrink-0 bg-gray-900">
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-gray-800/80 z-10" />
          <img 
            src={rec.background_image} 
            alt={rec.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      )}

      {/* Content Panel */}
      <div className="flex-1 flex flex-col z-20 relative bg-gray-800/50 sm:bg-transparent">
        <div className="p-5 border-b border-gray-700/50 flex justify-between items-start">
          <div>
            <h3 className="text-2xl font-black text-white mb-1.5 drop-shadow-sm">{rec.title}</h3>
            <p className="text-sm text-blue-300 font-semibold flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4" /> {rec.platform}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center bg-gray-900/80 rounded-xl p-2 px-3 border border-gray-700/80 shadow-inner">
            <span className="text-2xl font-black text-blue-400 leading-none">{rec.match_score}</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Match</span>
          </div>
        </div>
        
        <div className="p-5 space-y-4 flex-1 flex flex-col justify-center">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
              Why you'll love it
            </h4>
            <p className="text-sm text-gray-300 leading-relaxed font-medium">{rec.reasoning}</p>
          </div>
          
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 flex gap-3 items-start mt-auto">
            <AlertCircle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-1.5">Honest Caveat</h4>
              <p className="text-sm text-orange-200/90 leading-relaxed">{rec.caveat}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
