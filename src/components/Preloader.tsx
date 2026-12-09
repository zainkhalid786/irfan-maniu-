import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IrfanLogo } from './BrandMark';
import { Language } from '../data/site';

interface PreloaderProps {
  lang: Language;
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ lang, onComplete }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 400 : 1950;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, duration);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="irfan-preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#2A0A0E] via-[#4D0B1B] to-[#7A0E2A] text-[#F3E6D3] px-6"
          aria-live="polite"
        >
          {/* Rising steam / ember sparks */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-14 flex gap-3 pointer-events-none" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 12, scale: 0.7 }}
                  animate={{
                    opacity: [0, 0.9, 0],
                    y: [-4, -36 - i * 4],
                    scale: [0.7, 1.15, 0.5],
                  }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.18,
                    ease: 'easeOut',
                  }}
                  className={`w-1.5 h-1.5 rounded-full ${
                    i % 2 === 0 ? 'bg-[#F5C518]' : 'bg-[#FF6B35]'
                  }`}
                />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="scale-125 sm:scale-150 mb-6"
            >
              <IrfanLogo />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#F3E6D3]/85 text-center mt-2"
            >
              {lang === 'ar'
                ? 'مطبخ باكستاني أصيل · الرفاع الشرقي'
                : 'Authentic Pakistani Kitchen · Riffa East'}
            </motion.p>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-40 h-0.5 bg-[#F5C518] origin-left mt-5 rounded-full"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
