const SPANISH_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];

interface AccentBarProps {
  onInsert: (char: string) => void;
  className?: string;
}

export function AccentBar({ onInsert, className = '' }: AccentBarProps) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`} aria-label="Caracteres especiales del español">
      <span className="mr-1 text-xs font-medium text-[#5B6470]">特殊字符:</span>
      {SPANISH_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onClick={() => onInsert(ch)}
          className="h-8 min-w-8 rounded-lg border border-[#E8E1D5] bg-white px-2 text-sm font-semibold text-[#1E242B] shadow-2xs transition hover:border-[#D94E3B] hover:bg-[#FCECE9] hover:text-[#B83B2A] active:scale-95 cursor-pointer"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}
