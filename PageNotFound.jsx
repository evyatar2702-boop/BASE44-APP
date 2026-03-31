import React, { useState, useRef, useEffect } from 'react';
import { Check } from 'lucide-react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { useLanguage, t } from "@/lib/i18n";

export default function SlideToComplete({ onComplete }) {
  useLanguage(); // re-render on language change
  const containerRef = useRef(null);
  const handleRef = useRef(null);

  const [completed, setCompleted] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  const x = useMotionValue(0);
  const controls = useAnimation();

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.offsetWidth);
    }
  }, []);

  const handleWidth = handleRef.current ? handleRef.current.offsetWidth : 64;
  const slideDistance = containerWidth - handleWidth - 8;

  const textOpacity = useTransform(x, [0, slideDistance / 3], [1, 0]);

  const handleDragEnd = (event, info) => {
    if (x.get() >= slideDistance * 0.85) {
      setCompleted(true);
      controls.start({ x: slideDistance });
      setTimeout(onComplete, 200);
    } else {
      controls.start({ x: 0 });
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={e => e.stopPropagation()}
      onTouchMove={e => e.stopPropagation()}
      onTouchEnd={e => e.stopPropagation()}
      className="w-full h-16 bg-gradient-to-r from-green-50 to-emerald-50 rounded-full flex items-center p-1 relative clay-card border border-green-200"
    >
      <motion.div
        ref={handleRef}
        drag="x"
        dragConstraints={{ left: 0, right: slideDistance }}
        dragElastic={0.1}
        style={{ x }}
        animate={controls}
        onDragEnd={handleDragEnd}
        className="w-14 h-14 bg-green-700 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing z-10 shadow-lg"
      >
        <Check className="w-8 h-8 text-white" />
      </motion.div>
      <motion.span
        style={{ opacity: textOpacity }}
        className="absolute w-full text-center text-green-800 font-semibold pointer-events-none z-0"
      >
        {t("detail.slideToComplete")}
      </motion.span>
    </div>
  );
}