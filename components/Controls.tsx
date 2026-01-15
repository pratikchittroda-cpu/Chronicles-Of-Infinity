import React from 'react';

interface ControlsProps {
  choices: string[];
  onChoose: (choice: string) => void;
  disabled: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ choices, onChoose, disabled }) => {
  if (choices.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 md:p-8 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent z-10">
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
        {choices.map((choice, idx) => (
          <button
            key={idx}
            onClick={() => onChoose(choice)}
            disabled={disabled}
            className="flex-1 p-4 bg-zinc-900/90 hover:bg-amber-900/30 border border-zinc-700 hover:border-amber-500/50 text-zinc-200 hover:text-amber-100 rounded-lg transition-all duration-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg backdrop-blur-sm text-left group"
          >
            <span className="block text-xs text-zinc-500 mb-1 group-hover:text-amber-500/80">Option {idx + 1}</span>
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
};
