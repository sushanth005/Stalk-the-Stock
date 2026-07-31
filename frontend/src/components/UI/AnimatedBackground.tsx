import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden bg-tv-bg pointer-events-none">
      {/* Deep Navy/Black Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(57,181,73,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(57,181,73,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
        }}
      />

      {/* Floating Deep Green Orbs for Premium Ambient Glow */}
      <motion.div
        animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
        transition={{ duration: 25, ease: 'linear', repeat: Infinity }}
        className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] rounded-full blur-[120px] mix-blend-screen"
        style={{ background: 'rgba(57,181,73,0.06)' }}
      />
      <motion.div
        animate={{ x: [0, -100, 0], y: [0, 50, 0] }}
        transition={{ duration: 30, ease: 'linear', repeat: Infinity }}
        className="absolute bottom-1/4 right-1/4 w-[50vw] h-[50vw] rounded-full blur-[150px] mix-blend-screen"
        style={{ background: 'rgba(26,122,39,0.04)' }}
      />

      {/* Subtle Navy highlight */}
      <motion.div
        animate={{ x: [0, 40, 0], y: [0, 60, 0] }}
        transition={{ duration: 20, ease: 'linear', repeat: Infinity }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30vw] h-[30vw] rounded-full blur-[100px]"
        style={{ background: 'rgba(10,21,32,0.8)' }}
      />
    </div>
  );
}
