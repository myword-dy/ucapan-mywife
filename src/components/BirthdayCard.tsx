import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Heart } from 'lucide-react';

interface BirthdayCardProps {
  isOpen: boolean;
}

export const BirthdayCard: React.FC<BirthdayCardProps> = ({ isOpen }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const heartRef = useRef<HTMLDivElement | null>(null);

  const rawMessage = "Heeewoooo, sayangku! Paket modem sama vacuum udah mendarat ya. Maaf kalau rasanya sederhana dan belum bisa kasih yang berlebih hari ini. Tapi semoga yang aku kirim ini fungsional buat istri aku. Thank you for being the best part of my life. I love you Moreee Sayang aku Istriku tercinta";
  const words = rawMessage.split(" ");

  useEffect(() => {
    if (isOpen) {
      // Create clean timelines for opening transitions
      const tl = gsap.timeline({ delay: 0.6 });

      // Animate container and card sliding up
      tl.to(containerRef.current, {
        display: 'flex',
        opacity: 1,
        duration: 0.2,
      })
        .fromTo(cardRef.current,
          { y: 80, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: "power4.out" }
        );

      // Title typing / scaling
      tl.fromTo(titleRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.0, ease: "back.out(1.5)" },
        "-=0.6"
      );

      // Divider line expansion
      tl.fromTo(dividerRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.8, ease: "power3.inOut" },
        "-=0.4"
      );

      // Heart beat jump in
      tl.fromTo(heartRef.current,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)" },
        "-=0.3"
      );

      // Animate message words staggering in beautifully
      tl.to(".revealed-word", {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: "power2.out"
      }, "-=0.2");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      style={{ display: 'none', opacity: 0 }}
      className="fixed inset-0 z-40 items-center justify-center p-4 bg-black/40 backdrop-blur-[3px] select-none"
    >
      <div
        ref={cardRef}
        className="glass-panel w-full max-w-xl p-8 md:p-10 rounded-3xl relative flex flex-col items-center text-center overflow-hidden border border-pink-500/20 max-h-[85vh] overflow-y-auto"
      >
        {/* Glow Effects inside card */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Elegant Beating Heart */}
        <div
          ref={heartRef}
          className="mb-4 text-rose-500 relative flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-rose-500/20 rounded-full blur-md animate-ping scale-75"></div>
          <Heart className="w-10 h-10 fill-current animate-[pulse_1s_infinite] drop-shadow-[0_0_8px_rgba(244,114,182,0.6)]" />
        </div>

        {/* Cinematic Gradient Heading */}
        <h1
          ref={titleRef}
          className="text-3xl md:text-4xl font-serif font-bold text-gradient-rose-gold mb-2 text-glow-rose tracking-wide"
        >
          For you, Biniku Tercinta 💖
        </h1>

        {/* Styled divider line */}
        <div
          ref={dividerRef}
          className="w-24 h-[1.5px] bg-gradient-to-r from-transparent via-pink-400 to-transparent my-4"
        />

        {/* Glassmorphic Paragraph */}
        <div className="mt-2 text-slate-200/90 leading-relaxed font-sans text-sm md:text-base text-justify md:text-center max-w-md">
          {words.map((word, idx) => (
            <span
              key={idx}
              className="revealed-word inline-block mr-1 opacity-0 translate-y-3"
              style={{
                display: 'inline-block',
                fontWeight: word.includes("love") || word.includes("sayangku") ? '600' : 'normal',
                color: word.includes("love") || word.includes("sayangku") ? '#ffb3c6' : 'inherit'
              }}
            >
              {word}
            </span>
          ))}
        </div>

        {/* Signature Element */}
        <div className="mt-8 text-glow-gold flex flex-col items-center">
          <p className="text-[10px] uppercase font-sans tracking-widest text-yellow-300/40">Forever & Always</p>
          <span className="font-serif italic text-yellow-300/80 text-sm mt-1">Dandy</span>
        </div>
      </div>
    </div>
  );
};
