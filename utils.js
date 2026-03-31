import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar, Plus } from "lucide-react";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay } from "date-fns";
import TimePicker from "./TimePicker";
import DurationPicker from "./DurationPicker";
import DayAppointmentsModal from "./DayAppointmentsModal";
import { useLanguage, t } from "@/lib/i18n";

export default function WeeklyCalendar({ appointments, selectedDateTime, onDateTimeChange, vacationDays, estimatedDuration, onDurationChange }) {
  const lang = useLanguage();

  const [currentWeek, setCurrentWeek] = useState(selectedDateTime ? new Date(selectedDateTime) : new Date());
  const [selectedDate, setSelectedDate] = useState(selectedDateTime ? new Date(selectedDateTime) : null);

  useEffect(() => {
    if (selectedDateTime) {
      const d = new Date(selectedDateTime);
      setSelectedDate(d);
      setCurrentWeek(d);
    }
  }, [selectedDateTime?.toString()]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({ date: new Date(), appointments: [] });

  const navigateWeek = (direction) => {
    setCurrentWeek(direction > 0 ? addWeeks(currentWeek, 1) : subWeeks(currentWeek, 1));
  };

  const isVacationDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return vacationDays.some(vd => vd.date === dateStr);
  };

  const getAppointmentsForDate = (date) => {
    return appointments.filter(apt => isSameDay(new Date(apt.appointment_date), date));
  };

  const handleShowAppointments = (e, day, dayAppointments) => {
    e.stopPropagation();
    setModalData({ date: day, appointments: dayAppointments });
    setIsModalOpen(true);
  };

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Day labels: Sun-Sat in English or Hebrew abbreviations
  const dayLabels = lang === "he"
    ? ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <>
      <Card className="clay-card shadow-none border border-green-200">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-green-700" />
            {t("calendar.selectDateTime")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Week Navigation */}
          <div className="flex items-center justify-between mb-4" dir="ltr">
            <Button type="button" variant="ghost" size="icon" onClick={() => navigateWeek(-1)} className="clay-button w-10 h-10">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="text-center">
              <h4 className="font-medium text-clay-text">
                {format(weekStart, "d MMM")} - {format(addDays(weekStart, 6), "d MMM yyyy")}
              </h4>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => navigateWeek(1)} className="clay-button w-10 h-10">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Week Days */}
          <div className="grid grid-cols-7 gap-2 md:gap-3">
            {weekDays.map((day, idx) => {
              const dayAppointments = getAppointmentsForDate(day);
              const isToday = isSameDay(day, new Date());
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isVacation = isVacationDay(day);

              return (
                <div
                  key={day.toISOString()}
                  className={`rounded-lg p-2 md:p-3 text-center cursor-pointer transition-all h-28 md:h-32 flex flex-col relative overflow-hidden ${
                    isSelected ? 'bg-green-600 border-2 border-green-800 shadow-md' :
                    isToday ? 'clay-card border-2 border-green-500' :
                    isVacation ? 'clay-card bg-red-100 border border-red-200' : 'clay-card border border-gray-200'
                  } ${isVacation ? 'cursor-not-allowed opacity-60' : ''}`}
                  onClick={() => {
                    if (isVacation) return;
                    setSelectedDate(day);
                    if (selectedDateTime) {
                      const existing = new Date(selectedDateTime);
                      const newDateTime = new Date(day);
                      newDateTime.setHours(existing.getHours(), existing.getMinutes());
                      onDateTimeChange(newDateTime);
                    }
                  }}
                >
                  <div className="w-full text-center mb-1">
                    <div className={`text-xs font-medium mb-0.5 ${isSelected ? 'text-white' : isToday ? 'text-green-600' : 'text-clay-text-light'}`}>
                      {dayLabels[idx]}
                    </div>
                    <div className={`text-lg md:text-xl font-bold ${isSelected ? 'text-white' : isToday ? 'text-green-600' : 'text-clay-text'}`}>
                      {format(day, "d")}
                    </div>
                  </div>
                  <div className="flex-1 w-full flex flex-col items-center justify-center">
                    {isVacation ? (
                      <div className="text-xs text-red-600 font-bold">{t("calendar.vacationDay")}</div>
                    ) : dayAppointments.length > 0 ? (
                      <div className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-green-600'}`}>
                        {dayAppointments.length}
                      </div>
                    ) : null}
                  </div>
                  {!isVacation && dayAppointments.length > 0 && (
                    <div className="w-full flex justify-center pb-1">
                      <button
                        type="button"
                        className="w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center clay-button bg-green-200 hover:bg-green-300 transition-colors"
                        onClick={(e) => handleShowAppointments(e, day, dayAppointments)}
                      >
                        <Plus className="w-2.5 h-2.5 md:w-3 md:h-3 text-green-700" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {selectedDate && !isVacationDay(selectedDate) && (
            <>
              <TimePicker
                value={selectedDateTime}
                onChange={(time) => {
                  const newDateTime = new Date(selectedDate);
                  newDateTime.setHours(time.getHours(), time.getMinutes());
                  onDateTimeChange(newDateTime);
                }}
              />
              <DurationPicker value={estimatedDuration} onChange={onDurationChange} />
            </>
          )}
        </CardContent>
      </Card>

      <DayAppointmentsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        date={modalData.date}
        appointments={modalData.appointments}
      />
    </>
  );
}