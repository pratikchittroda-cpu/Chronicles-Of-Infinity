import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { StoryFeed } from './components/StoryFeed';
import { Controls } from './components/Controls';
import { ChatInterface } from './components/ChatInterface';
import { generateStorySegment, generateGameImage } from './services/gemini';
import { GameState, StorySegment, ImageSize } from './types';
import { Settings, Image as ImageIcon, Loader2 } from 'lucide-react';

// Removed conflicting global declaration for window.aistudio. 
// We will cast window to any when accessing aistudio to avoid conflicts with existing types.

const INITIAL_STATE: GameState = {
  inventory: [],
  currentQuest: "Begin your journey.",
  location: "The Void",
  turnCount: 0,
  characterDescription: "A weary traveler with a mysterious past, wearing a tattered cloak and carrying a simple iron dagger."
};

const App: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [history, setHistory] = useState<StorySegment[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  
  // API Key State
  const [hasKey, setHasKey] = useState(false);
  const [keyCheckLoading, setKeyCheckLoading] = useState(true);

  // Check for API Key on mount
  useEffect(() => {
    const checkKey = async () => {
      try {
        // Cast window to any to access aistudio without type conflicts with global declarations
        const win = window as any;
        if (win.aistudio && win.aistudio.hasSelectedApiKey) {
          const selected = await win.aistudio.hasSelectedApiKey();
          setHasKey(selected);
        } else {
          // Fallback for dev/testing without the wrapper
          setHasKey(true); 
        }
      } catch (e) {
        console.error("Key check failed", e);
        // Assume failure means we need to try selecting
        setHasKey(false);
      } finally {
        setKeyCheckLoading(false);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    const win = window as any;
    if (win.aistudio && win.aistudio.openSelectKey) {
      await win.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  // Initial Story Load
  const startStory = useCallback(async () => {
    if (history.length > 0) return;
    
    await handleChoice("Start the adventure");
  }, [history.length]);

  // Effect to trigger start once key is valid
  useEffect(() => {
    if (hasKey && !keyCheckLoading && history.length === 0 && !isGenerating) {
      startStory();
    }
  }, [hasKey, keyCheckLoading, startStory, history.length, isGenerating]);


  const handleChoice = async (choice: string) => {
    setIsGenerating(true);
    
    // Optimistic update for UI feedback if needed, but we usually wait for stream
    // For this implementation, we'll just show the loading state.

    try {
      // 1. Generate Text & Game State
      const historyText = history.map(h => `User: ${h.choices.find(c => c === choice) || choice}\nNarrator: ${h.text}`).join('\n');
      
      const response = await generateStorySegment(historyText, gameState, choice);

      // Create new segment ID
      const segmentId = Date.now().toString();

      // Update Game State
      setGameState(prev => {
        const newInventory = [...prev.inventory];
        response.inventoryAdd?.forEach(item => {
           if (!newInventory.includes(item)) newInventory.push(item);
        });
        response.inventoryRemove?.forEach(item => {
          const idx = newInventory.indexOf(item);
          if (idx > -1) newInventory.splice(idx, 1);
        });

        return {
          ...prev,
          inventory: newInventory,
          currentQuest: response.questUpdate || prev.currentQuest,
          location: response.locationUpdate || prev.location,
          turnCount: prev.turnCount + 1,
          characterDescription: response.characterVisualContext || prev.characterDescription
        };
      });

      // Add text segment first (without image)
      const newSegment: StorySegment = {
        id: segmentId,
        text: response.storyText,
        imagePrompt: response.imageDescription,
        choices: response.choices,
        imageUrl: undefined
      };

      setHistory(prev => [...prev, newSegment]);

      // 2. Generate Image in parallel (or after text to show text ASAP)
      // We start image gen now.
      generateGameImage(response.imageDescription, imageSize)
        .then(url => {
          setHistory(prev => prev.map(s => 
            s.id === segmentId ? { ...s, imageUrl: url } : s
          ));
        })
        .catch(err => console.error("Image gen failed", err));

    } catch (error) {
      console.error("Story generation failed", error);
      // Fallback UI or retry logic could go here
    } finally {
      setIsGenerating(false);
    }
  };

  if (keyCheckLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-zinc-950 text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-zinc-950 text-zinc-200 p-8 space-y-6 text-center">
        <h1 className="text-4xl font-serif text-amber-500">Chronicles of Infinity</h1>
        <p className="max-w-md text-zinc-400">
          To embark on this visual journey powered by Gemini 3 Pro, you must select an API key.
        </p>
        <button 
          onClick={handleSelectKey}
          className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
        >
          Select API Key
        </button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-sm text-zinc-500 underline hover:text-zinc-300">
          Billing Information
        </a>
      </div>
    );
  }

  const currentSegment = history[history.length - 1];
  const currentChoices = currentSegment ? currentSegment.choices : [];

  return (
    <div className="flex h-full bg-zinc-950">
      
      {/* Mobile Sidebar Toggle could go here, for now using responsive grid */}
      
      {/* Sidebar - Hidden on small mobile, visible on lg */}
      <div className="hidden lg:block w-80 h-full flex-shrink-0">
        <Sidebar gameState={gameState} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Top Bar / Settings */}
        <div className="absolute top-0 right-0 p-4 z-20 flex gap-2">
          <div className="bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-lg p-1 flex items-center">
             <ImageIcon className="w-4 h-4 text-zinc-400 ml-2 mr-2" />
             <select 
               value={imageSize}
               onChange={(e) => setImageSize(e.target.value as ImageSize)}
               className="bg-transparent text-xs font-medium text-zinc-300 border-none outline-none cursor-pointer pr-1"
             >
               <option value="1K">1K</option>
               <option value="2K">2K</option>
               <option value="4K">4K</option>
             </select>
          </div>
        </div>

        {/* Story Feed */}
        <StoryFeed history={history} isGenerating={isGenerating} />
        
        {/* Controls Overlay */}
        <Controls 
          choices={currentChoices} 
          onChoose={handleChoice} 
          disabled={isGenerating} 
        />

        {/* Chat Bot */}
        <ChatInterface context={history.map(h => h.text).join('\n')} />
      </div>

    </div>
  );
};

export default App;