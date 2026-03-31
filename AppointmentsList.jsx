import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Timer } from 'lucide-react';
import { useLanguage, t } from "@/lib/i18n";

const ScrollPicker = ({ values, selectedValue, onSelect, labelFn }) => {
  const scrollRef = useRef(null);
  const itemHeight = 40;
  const isInteracting = useRef(false);
  const interactionTimeout = useRef(null);
  const snapTimeout = useRef(null);

  const snapToValue = useCallback(() => {
    if (scrollRef.current) {
      const scrollTop = scrollRef.current.scrollTop;
      const selectedIndex = Math.round(scrollTop / itemHeight);
      const snappedScrollTop = selectedIndex * itemHeight;
      if (Math.abs(scrollTop - snappedScrollTop) > 1) {
        scrollRef.current.scrollTo({ top: snappedScrollTop, behavior: 'smooth' });
      }
      const newValue = values[selectedIndex];
      if (newValue !== undefined && newValue !== selectedValue) {
        onSelect(newValue);
      }
    }
  }, [itemHeight, onSelect, selectedValue, values]);

  useEffect(() => {
    if (scrollRef.current && !isInteracting.current) {
      const selectedIndex = values.indexOf(selectedValue);
      if (selectedIndex > -1) {
        scrollRef.current.scrollTop = selectedIndex * itemHeight;
      }
    }
  }, [selectedValue, values, itemHeight]);

  const handleScroll = () => {
    if (snapTimeout.current) clearTimeout(snapTimeout.current);
    snapTimeout.current = setTimeout(() => {
      if (!isInteracting.current) snapToValue();
    }, 150);
  };

  const handleInteractionStart = () => {
    isInteracting.current = true;
    if (interactionTimeout.current) clearTimeout(interactionTimeout.current);
  };

  const handleInteractionEnd = () => {
    interactionTimeout.current = setTimeout(() => {
      isInteracting.current = false;
      snapToValue();
    }, 200);
  };

  return (
    <div
      className="h-40 w-24 overflow-y-scroll hide-scrollbar"
      style={{ scrollSnapType: 'y mandatory', WebkitOverflowScrolling: 'touch' }}
      ref={scrollRef}
      onScroll={handleScroll}
      onTouchStart={handleInteractionStart}
      onTouchEnd={handleInteractionEnd}
      onMouseDown={handleInteractionStart}
      onMouseUp={handleInteractionEnd}
    >
      <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; } .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
      <div style={{ height: `calc(50% - ${itemHeight / 2}px)` }}></div>
      {values.map(val => (
        <div key={val} className="h-10 flex items-center justify-center text-3xl font-bold text-clay-text transition-transform" style={{ scrollSnapAlign: 'center' }}>
          {labelFn ? labelFn(val) : String(val).padStart(2, '0')}
        </div>
      ))}
      <div style={{ height: `calc(50% - ${itemHeight / 2}px)` }}></div>
    </div>
  );
};

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MINUTES = [0, 15, 30, 45];

export default function DurationPicker({ value = 90, onChange }) {
  useLanguage();
  const totalMinutes = value || 90;
  const initHours = Math.max(1, Math.min(10, Math.floor(totalMinutes / 60)));
  const initMinutes = totalMinutes % 60;
  const snappedInitMinutes = MINUTES.includes(initMinutes) ? initMinutes : 0;

  const [selectedHours, setSelectedHours] = useState(initHours);
  const [selectedMinutes, setSelectedMinutes] = useState(snappedInitMinutes);

  useEffect(() => {
    const total = selectedHours * 60 + selectedMinutes;
    if (total !== value) onChange(total);
  }, [selectedHours, selectedMinutes]);

  return (
    <div className="clay-card p-4 bg-blue-50 border border-blue-200">
      <h4 className="font-medium text-clay-text mb-3 flex items-center gap-2">
        <Timer className="w-4 h-4 text-blue-600" />
        {t("calendar.estimatedDuration")}
      </h4>
      <div className="flex items-center justify-center gap-2 relative" dir="ltr">
        <div className="absolute top-1/2 left-0 right-0 h-10 bg-blue-200/50 rounded-lg -translate-y-1/2 pointer-events-none border-y-2 border-blue-300 z-0"></div>
        <ScrollPicker values={HOURS} selectedValue={selectedHours} onSelect={setSelectedHours} />
        <span className="text-xl font-bold text-clay-text-light z-10">{t("calendar.hours")}</span>
        <ScrollPicker values={MINUTES} selectedValue={selectedMinutes} onSelect={setSelectedMinutes} labelFn={(v) => String(v).padStart(2, '0')} />
        <span className="text-xl font-bold text-clay-text-light z-10">{t("calendar.minutes")}</span>
      </div>
    </div>
  );
}