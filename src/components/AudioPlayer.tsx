import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

interface AudioPlayerProps {
  playTriggered?: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ playTriggered = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.4; // Soft background volume

    // Try loading custom music from public/music.mp3
    audio.src = `${import.meta.env.BASE_URL}music.mp3`;

    // Fallback if local file does not exist or fails to load
    const handleError = () => {
      console.log('Local /music.mp3 not found in public directory. Using romantic piano fallback...');
      audio.src = 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Gymnop%C3%A9die_No._1_by_Erik_Satie_performed_by_Laurence_Windsor.mp3';
      audio.removeEventListener('error', handleError);
    };

    audio.addEventListener('error', handleError);
    audioRef.current = audio;

    return () => {
      audio.removeEventListener('error', handleError);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // When parent triggers play (e.g. on gift box click), start playing if not already
    if (playTriggered && audioRef.current && !isPlaying) {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Autoplay blocked or audio interrupted:', err));
    }
  }, [playTriggered]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Audio playback failed:', err));
    }
  };

  return (
    <div className="fixed top-6 right-6 z-50 transition-all duration-500 ease-out select-none">
      <button
        onClick={togglePlay}
        className="glass-panel px-4 py-2.5 rounded-full flex items-center gap-2.5 text-xs text-rosepastel border border-pink-500/20 hover:border-pink-500/50 hover:bg-[#1a0f28]/70 shadow-lg cursor-pointer group active:scale-95 transition-all duration-300"
        title={isPlaying ? "Mute Background Music" : "Play Background Music"}
      >
        <div className="relative w-4 h-4 flex items-center justify-center">
          {isPlaying ? (
            <div className="flex gap-[2px] items-end h-3">
              <span className="w-[2px] bg-rosepastel rounded-full animate-[pulse_1.2s_infinite_alternate] h-3"></span>
              <span className="w-[2px] bg-purplepastel rounded-full animate-[pulse_0.8s_infinite_alternate] h-2 delay-150"></span>
              <span className="w-[2px] bg-rosepastel rounded-full animate-[pulse_1.0s_infinite_alternate] h-2.5 delay-300"></span>
            </div>
          ) : (
            <Music className="w-3.5 h-3.5 text-pink-400/60 group-hover:text-pink-400" />
          )}
        </div>
        
        <span className="font-medium tracking-wider text-[10px] uppercase font-sans">
          {isPlaying ? "Vina's Theme" : "Play Music"}
        </span>

        {isPlaying ? (
          <Volume2 className="w-4 h-4 text-rosepastel" />
        ) : (
          <VolumeX className="w-4 h-4 text-pink-400/60 group-hover:text-pink-400" />
        )}
      </button>
    </div>
  );
};
