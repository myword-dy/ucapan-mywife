import { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { BackgroundParticles } from './components/BackgroundParticles';
import { GiftBox } from './components/GiftBox';
import { ParticleExplosion } from './components/ParticleExplosion';
import { FloatingPhoto } from './components/FloatingPhoto';
import { BirthdayCard } from './components/BirthdayCard';
import { AudioPlayer } from './components/AudioPlayer';
import { Footer } from './components/Footer';
import { Sparkles, Heart } from 'lucide-react';
import gsap from 'gsap';

function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [playMusic, setPlayMusic] = useState(false);
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const promptTextRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Magic Sparkle SFX (free Pixabay URL, or replace with local /sfx.mp3)
    const audio = new Audio('https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=magic-wand-6214.mp3');
    audio.volume = 0.5;
    sfxRef.current = audio;
  }, []);

  // Smoothly fade out the introduction overlay on opening
  const handleOpenGift = () => {
    setIsOpened(true);
    if (sfxRef.current) {
      sfxRef.current.play().catch(e => console.log('SFX failed:', e));
    }

    if (introOverlayRef.current) {
      gsap.to(introOverlayRef.current, {
        opacity: 0,
        pointerEvents: 'none',
        duration: 1.2,
        ease: 'power3.out',
      });
    }
  };

  // Stagger in the intro text on page load
  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.5 });
    
    tl.fromTo('.intro-title',
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out' }
    );
    
    tl.fromTo(promptTextRef.current,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.0, ease: 'back.out(1.5)' },
      '-=0.6'
    );
  }, []);

  return (
    <div className="relative w-screen h-screen select-none overflow-hidden bg-[#030008]">
      {/* 0. FULLSCREEN START OVERLAY (To enable audio autoplay context & add romantic feel) */}
      {!hasStarted && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#030008] backdrop-blur-md">
          <div className="glass-panel p-8 rounded-3xl flex flex-col items-center text-center max-w-sm animate-pulse-slow border border-pink-500/30">
            <Heart className="w-12 h-12 text-rose-500 mb-4 animate-[pulse_1s_infinite] drop-shadow-[0_0_15px_rgba(244,114,182,0.8)]" />
            <h1 className="text-2xl font-serif text-gradient-rose-gold mb-2 text-glow-rose">Hai Sayang...</h1>
            <p className="text-xs text-rosepastel/70 mb-8 font-sans">Ada kejutan kecil buat kamu 💖</p>
            <button 
              onClick={() => {
                setHasStarted(true);
                setPlayMusic(true);
              }}
              className="px-8 py-3 rounded-full bg-rose-500/20 border border-rose-500/50 hover:bg-rose-500/40 transition-colors text-sm tracking-widest uppercase font-semibold text-rose-100 shadow-[0_0_15px_rgba(244,114,182,0.4)]"
            >
              Mulai
            </button>
          </div>
        </div>
      )}

      {/* 1. FLOATING AUDIO CONTROL */}
      <AudioPlayer playTriggered={playMusic} />

      {/* 2. 3D WEBGL CANVAS BACKGROUND */}
      <div id="canvas-container" className="absolute inset-0 w-full h-full z-10">
        <Canvas
          camera={{ position: [0, 0.4, 4.2], fov: 45 }}
          shadows
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            {/* Ambient Lighting */}
            <ambientLight intensity={0.4} />

            {/* Deep Cinematic Atmosphere Lighting */}
            <directionalLight
              position={[5, 8, 5]}
              intensity={1.5}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            
            <pointLight
              position={[-5, 5, -2]}
              intensity={0.6}
              color="#b388ff"
            />

            <pointLight
              position={[5, -5, 2]}
              intensity={0.4}
              color="#ff80ab"
            />

            {/* Interactive Background Particles and 3D Crystal Hearts */}
            <BackgroundParticles />

            {/* Centerpiece 3D Gift Box */}
            <GiftBox onOpen={handleOpenGift} isOpened={isOpened} />

            {/* Magical Burst Particles when Box opens */}
            <ParticleExplosion isTriggered={isOpened} />

            {/* Smooth 3D Photo that pops up from the box */}
            <FloatingPhoto isTriggered={isOpened} />
          </Suspense>
        </Canvas>
      </div>

      {/* 3. CINEMATIC INTRODUCTION OVERLAY */}
      <div
        ref={introOverlayRef}
        className="absolute inset-x-0 bottom-12 md:bottom-20 z-20 flex flex-col items-center text-center px-4 pointer-events-none"
      >
        <h2 className="intro-title text-slate-300 font-sans tracking-[0.16em] uppercase text-xs md:text-sm font-semibold opacity-0 drop-shadow-[0_0_12px_rgba(255,255,255,0.15)] mb-3">
          For My Beautiful Wife...
        </h2>
        <div
          ref={promptTextRef}
          className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-pink-500/10 text-rosepastel/80 animate-pulse font-sans tracking-wide text-[10px] md:text-xs font-medium uppercase shadow-lg select-none"
        >
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          <span>Click the magical gift box to open</span>
          <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin duration-3000" />
        </div>
      </div>

      {/* 4. BIRTHDAY MESSAGE GLASSMORPHIC CARD */}
      <BirthdayCard isOpen={isOpened} />

      {/* 5. FOOTER */}
      <Footer />
    </div>
  );
}

export default App;
