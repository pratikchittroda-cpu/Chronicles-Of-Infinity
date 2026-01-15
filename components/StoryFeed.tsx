import React, { useEffect, useRef } from 'react';
import { StorySegment } from '../types';
import ReactMarkdown from 'react-markdown';
import { Image } from 'lucide-react';

interface StoryFeedProps {
  history: StorySegment[];
  isGenerating: boolean;
}

export const StoryFeed: React.FC<StoryFeedProps> = ({ history, isGenerating }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isGenerating]);

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 pb-32">
      {history.map((segment) => (
        <div key={segment.id} className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Text Content */}
          <div className="prose prose-invert prose-amber max-w-none text-lg leading-relaxed">
            <ReactMarkdown>{segment.text}</ReactMarkdown>
          </div>

          {/* Image Content */}
          {segment.imageUrl ? (
            <div className="relative group rounded-xl overflow-hidden shadow-2xl border border-zinc-800 bg-zinc-950">
              <img 
                src={segment.imageUrl} 
                alt={segment.imagePrompt} 
                className="w-full h-auto object-cover max-h-[500px] transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-xs text-zinc-400 line-clamp-1 italic">{segment.imagePrompt}</p>
              </div>
            </div>
          ) : (
            <div className="w-full h-64 md:h-96 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col items-center justify-center gap-3 animate-pulse">
              <Image className="w-8 h-8 text-zinc-700" />
              <span className="text-sm text-zinc-600 font-medium">Manifesting vision...</span>
            </div>
          )}
        </div>
      ))}

      {isGenerating && (
        <div className="max-w-3xl mx-auto py-8 flex items-center gap-3 text-amber-500/80 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: '300ms' }}></div>
          <span className="text-sm font-medium tracking-widest uppercase ml-2">Weaving Fate</span>
        </div>
      )}
      
      <div ref={bottomRef} />
    </div>
  );
};
