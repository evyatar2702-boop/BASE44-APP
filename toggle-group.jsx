import React from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Grid3X3, List } from "lucide-react";
import { t, useLanguage } from "@/lib/i18n";

const viewOptions = [
  { value: "day", labelKey: "view.day", icon: List },
  { value: "week", labelKey: "view.week", icon: Calendar },
  { value: "month", labelKey: "view.month", icon: Grid3X3 }
];

export default function ViewToggle({ currentView, onViewChange }) {
  useLanguage(); // re-render on language change
  return (
    <div className="grid grid-cols-3 gap-2 clay-card p-1 rounded-2xl">
      {viewOptions.map((option) => {
        const Icon = option.icon;
        const isActive = currentView === option.value;
        
        return (
          <Button
            key={option.value}
            variant={isActive ? "default" : "ghost"}
            onClick={() => onViewChange(option.value)}
            className={`clay-button flex items-center justify-center gap-2 transition-all h-14 min-w-[90px] rounded-xl text-base ${
              isActive 
                ? 'bg-green-700 hover:bg-green-800 text-white shadow-inner' 
                : 'text-clay-text-light hover:text-clay-text hover:bg-green-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="font-medium">{t(option.labelKey)}</span>
          </Button>
        );
      })}
    </div>
  );
}