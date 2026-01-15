import React from 'react';
import { GameState } from '../types';
import { Scroll, Backpack, MapPin, Sword } from 'lucide-react';

interface SidebarProps {
  gameState: GameState;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ gameState, className = '' }) => {
  return (
    <div className={`flex flex-col gap-6 p-6 bg-zinc-900 border-r border-zinc-800 h-full overflow-y-auto ${className}`}>
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-amber-600 rounded-lg">
          <Sword className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold font-serif text-amber-50">Chronicles</h1>
      </div>

      {/* Current Quest */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-amber-400 font-medium uppercase text-xs tracking-wider">
          <Scroll className="w-4 h-4" />
          <span>Current Quest</span>
        </div>
        <div className="p-3 bg-zinc-950/50 rounded border border-zinc-800 text-sm text-zinc-300 leading-relaxed shadow-inner">
          {gameState.currentQuest || "Survive the unknown..."}
        </div>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-amber-400 font-medium uppercase text-xs tracking-wider">
          <MapPin className="w-4 h-4" />
          <span>Location</span>
        </div>
        <div className="text-sm font-semibold text-zinc-200">
          {gameState.location || "Unknown"}
        </div>
      </div>

      {/* Inventory */}
      <div className="space-y-2 flex-1">
        <div className="flex items-center gap-2 text-amber-400 font-medium uppercase text-xs tracking-wider">
          <Backpack className="w-4 h-4" />
          <span>Inventory</span>
        </div>
        <ul className="space-y-2">
          {gameState.inventory.length === 0 ? (
            <li className="text-xs text-zinc-500 italic">Empty...</li>
          ) : (
            gameState.inventory.map((item, idx) => (
              <li key={idx} className="flex items-center gap-3 p-2 bg-zinc-800/50 rounded border border-zinc-700/50">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500/50"></div>
                <span className="text-sm text-zinc-300">{item}</span>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="mt-auto pt-6 border-t border-zinc-800 text-xs text-zinc-600 text-center">
        Turn {gameState.turnCount}
      </div>
    </div>
  );
};
