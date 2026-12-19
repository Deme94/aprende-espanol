import { useState } from 'react';
import { Volume2, Snail, AlertCircle } from 'lucide-react';
import { speakSpanish, stopSpeaking } from '../utils/speech';
import { useProgress } from '../context/ProgressContext';

interface SpeakButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  showSlow?: boolean;
  label?: string;
  variant?: 'soft' | 'solid' | 'ghost';
  className?: string;
}

export function SpeakButton({
  text,
  size = 'md',
  showSlow = false,
  label,
  variant = 'soft',
  className = '',
}: SpeakButtonProps) {
  const { state } = useProgress();
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | null>(null);
  const [noVoiceWarn, setNoVoiceWarn] = useState(false);

  const play = (rate: number, mode: 'normal' | 'slow') => {
    setNoVoiceWarn(false);
    if (playingMode === mode) {
      stopSpeaking();
      setPlayingMode(null);
      return;
    }
    setPlayingMode(mode);
    speakSpanish(text, {
      rate,
      engine: state.settings.audioEngine ?? 'native',
      voiceURI: state.settings.preferredVoiceURI || undefined,
      onEnd: () => setPlayingMode(null),
      onError: (code) => {
        setPlayingMode(null);
        if (code === 'no-es-voice') {
          setNoVoiceWarn(true);
          setTimeout(() => setNoVoiceWarn(false), 3500);
        }
      },
    });
  };

  const sizeClass =
    size === 'sm'
      ? 'h-8 px-2.5 text-xs gap-1'
      : size === 'lg'
        ? 'h-12 px-5 text-sm font-semibold gap-2'
        : 'h-9 px-3 text-sm gap-1.5';

  const variantClass =
    variant === 'solid'
      ? 'bg-[#D94E3B] text-white hover:bg-[#B83B2A] shadow-sm'
      : variant === 'ghost'
        ? 'bg-transparent text-[#5B6470] hover:bg-[#F3EEE5] hover:text-[#1E242B]'
        : 'bg-[#FCECE9] text-[#B83B2A] hover:bg-[#F8DAD4]';

  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          play(state.settings.speechRate, 'normal');
        }}
        title="Escuchar en español de España (es-ES) / 朗读西班牙本土发音"
        aria-label={`Escuchar: ${text}`}
        className={`inline-flex items-center justify-center rounded-full font-medium transition active:scale-95 cursor-pointer ${sizeClass} ${variantClass} ${
          playingMode === 'normal' ? 'ring-2 ring-[#D94E3B]/40' : ''
        }`}
      >
        <Volume2 size={iconSize} className={playingMode === 'normal' ? 'animate-pulse' : ''} />
        {label && <span>{label}</span>}
      </button>
      {showSlow && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            play(0.7, 'slow');
          }}
          title="Escuchar despacio (0.7x) / 慢速朗读"
          aria-label={`Escuchar despacio: ${text}`}
          className={`inline-flex items-center justify-center gap-1 rounded-full border border-[#E8E1D5] bg-white px-2.5 font-medium text-[#5B6470] transition hover:border-[#D94E3B]/40 hover:text-[#B83B2A] active:scale-95 cursor-pointer ${
            size === 'sm' ? 'h-8 text-xs' : size === 'lg' ? 'h-12 text-sm px-3.5' : 'h-9 text-xs'
          } ${playingMode === 'slow' ? 'border-[#D94E3B] text-[#B83B2A] bg-[#FCECE9]' : ''}`}
        >
          <Snail size={size === 'lg' ? 16 : 13} />
          <span>0.7x</span>
        </button>
      )}
      {noVoiceWarn && (
        <span
          title="你的设备没有安装西班牙语语音包，请切换回“西班牙原生音频”模式"
          className="inline-flex items-center gap-1 rounded-full bg-[#FDF5E6] px-2 py-0.5 text-[10px] font-bold text-[#9C6615]"
        >
          <AlertCircle size={11} />
          <span>无西语语音</span>
        </span>
      )}
    </span>
  );
}
