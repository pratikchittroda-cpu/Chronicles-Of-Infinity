export type ImageSize = '1K' | '2K' | '4K';

export interface GameState {
  inventory: string[];
  currentQuest: string;
  location: string;
  turnCount: number;
  characterDescription: string;
}

export interface StorySegment {
  id: string;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  choices: string[];
  isThinking?: boolean;
}

export interface StoryResponse {
  storyText: string;
  choices: string[];
  inventoryAdd?: string[];
  inventoryRemove?: string[];
  questUpdate?: string;
  locationUpdate?: string;
  imageDescription: string;
  characterVisualContext?: string; // To keep consistency
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}
