import React, { useState, useRef } from "react";
import { getAreaFromCity, getAreaConfig } from "@/components/cityAreaMap";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

function LeadCard({ appointment, onClick }) {
  const areaName = getAreaFromCity(appointment.customer_city);
  const areaConfig = areaName ? getAreaConfig(areaName) : null;

  return (
    <div
      className="clay-card p-4 cursor-pointer active:opacity-80 transition-opacity flex-shrink-0 w-full flex justify-between items-start"
      style={{ outline: "2.5px solid #ef4444", outlineOffset: "0px" }}
      onClick={onClick}
    >
      {/* Right: name + description */}
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-bold text-clay-text mb-1">{appointment.customer_name}</h3>
        {appointment.service_description && (
          <p className="text-sm text-clay-text-light">{appointment.service_description}</p>
        )}
      </div>

      {/* Left: area + price */}
      <div className="flex flex-col items-end gap-1 mr-3 shrink-0">
        {(areaName || appointment.customer_city) && (
          <div className={`text-xs font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 border ${areaConfig ? areaConfig.color : "bg-gray-100 text-gray-700 border-gray-300"}`}>
            {areaConfig && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${areaConfig.dot}`}></span>}
            {areaName || appointment.customer_city}
          </div>
        )}
        {appointment.price != null && (
          <span className="text-sm font-bold text-green-700">₪{appointment.price}</span>
        )}
      </div>
    </div>
  );
}

export default function LeadsPopup({ leads, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentIndex < leads.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else if (diff < 0 && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    }
  };

  const handleCardClick = (appointment) => {
    onClose();
    navigate(createPageUrl(`AddAppointment?id=${appointment.id}`));
  };

  if (leads.length === 0) {
    return (
      <div className="fixed top-0 left-0 right-0 z-40 mx-4 mt-4">
        <div className="clay-card p-4">
          <p className="text-sm text-clay-text-light text-center py-2">אין לידים הממתינים לתיאום</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-40 mx-4 mt-4">
      <div className="clay-card p-4">
        {/* Carousel */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <LeadCard
            appointment={leads[currentIndex]}
            onClick={() => handleCardClick(leads[currentIndex])}
          />
        </div>

        {/* Dots */}
        {leads.length > 1 && (
          <div className="flex justify-center gap-1.5 mt-3">
            {leads.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`rounded-full transition-all ${i === currentIndex ? 'w-4 h-2 bg-green-600' : 'w-2 h-2 bg-gray-300'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}