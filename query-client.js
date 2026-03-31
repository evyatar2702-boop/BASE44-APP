import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Clock } from 'lucide-react';
import { useLanguage, t } from "@/lib/i18n";

const ScrollPicker = ({ values, selectedValue, onSelect, className }) => {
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
      className={`h-40 w-24 overflow-y-scroll hide-scrollbar ${className}`}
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
          {String(val).padStart(2, '0')}
        </div>
      ))}
      <div style={{ height: `calc(50% - ${itemHeight / 2}px)` }}></div>
    </div>
  );
};

export default function TimePicker({ value, onChange }) {
  useLanguage();

  const getInitialMinute = (date) => {
    if (!date) return 0;
    return (Math.round(date.getMinutes() / 15) * 15) % 60;
  };

  const [selectedHour, setSelectedHour] = useState(value ? value.getHours() : 9);
  const [selectedMinute, setSelectedMinute] = useState(getInitialMinute(value));

  const handleTimeChange = useCallback((hour, minute) => {
    const newDate = new Date(value || Date.now());
    newDate.setHours(hour, minute, 0, 0);
    if (!value || newDate.getTime() !== value.getTime()) {
      onChange(newDate);
    }
  }, [value, onChange]);

  useEffect(() => {
    handleTimeChange(selectedHour, selectedMinute);
  }, [selectedHour, selectedMinute, handleTimeChange]);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 15, 30, 45];

  return (
    <div className="clay-card p-4 bg-green-50 border border-green-200">
      <h4 className="font-medium text-clay-text mb-3 flex items-center gap-2">
        <Clock className="w-4 h-4" />
        {t("calendar.selectTime")}
      </h4>
      <div className="flex items-center justify-center gap-4 relative" dir="ltr">
        <div className="absolute top-1/2 left-0 right-0 h-10 bg-green-200/50 rounded-lg -translate-y-1/2 pointer-events-none border-y-2 border-green-300 z-0"></div>
        <ScrollPicker values={hours} selectedValue={selectedHour} onSelect={setSelectedHour} />
        <span className="text-3xl font-bold text-clay-text-light z-10">:</span>
        <ScrollPicker values={minutes} selectedValue={selectedMinute} onSelect={setSelectedMinute} />
      </div>
    </div>
  );
}