import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { format } from 'date-fns';
import { Clock, User, MapPin } from 'lucide-react';
import { useLanguage, t } from "@/lib/i18n";

export default function DayAppointmentsModal({ isOpen, onClose, date, appointments }) {
  useLanguage(); // re-render on language change
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="clay-card">
        <DialogHeader>
          <DialogTitle>{t("dayModal.title")} {format(date, 'd MMMM yyyy')}</DialogTitle>
          <DialogDescription>
            {t("dayModal.totalJobs")} {appointments.length} {t("dayModal.scheduledJobs")}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
          {appointments.length > 0 ? (
            appointments
              .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date))
              .map(apt => (
                <div key={apt.id} className="clay-card p-3 border border-gray-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-purple-600" />
                        <span className="font-medium text-clay-text text-sm">{apt.customer_name}</span>
                      </div>
                      {apt.customer_address && (
                        <div className="flex items-center gap-2 text-xs text-clay-text-light">
                          <MapPin className="w-3 h-3" />
                          <span>{apt.customer_address}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-clay-text-light shrink-0 ms-2">
                      <Clock className="w-3 h-3" />
                      {format(new Date(apt.appointment_date), 'HH:mm')}
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-center text-clay-text-light py-4">{t("dayModal.noJobs")}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}