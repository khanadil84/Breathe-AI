import { SUGGESTED_PROMPTS } from '../../data/mock/aiKnowledge';

export interface SuggestionChipsProps {
  onPick: (question: string) => void;
  disabled?: boolean;
  exclude?: string[];
}

/** Quick-start prompts covering every supported knowledge topic. */
export function SuggestionChips({ onPick, disabled = false, exclude = [] }: SuggestionChipsProps) {
  const prompts = SUGGESTED_PROMPTS.filter((prompt) => !exclude.includes(prompt)).slice(0, 6);

  if (prompts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onPick(prompt)}
          className="focus-ring rounded-full border border-forest-100 bg-white px-3.5 py-2 text-left text-xs font-medium text-forest-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-300 hover:bg-mint-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
