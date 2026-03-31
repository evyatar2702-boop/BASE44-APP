
import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Phone, MapPin, User, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
import { he } from "date-fns/locale";

const statusColors = {
  "מתוכנן": "bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700",
  "בוצע": "bg-gradient-to-r from-green-100 to-emerald-100 text-green-700",
  "בוטל": "bg-gradient-to-r from-red-100 to-pink-100 text-red-700"
};

export default function CustomerDetails({ customer, appointments, onBack }) {
  const customerName = customer.name || customer.customer_name;
  const customerPhone = customer.phone || customer.customer_phone;
  const customerAddress = customer.address || customer.customer_address;

  const stats = {
    totalSpent: appointments.reduce((sum, apt) => sum + (apt.price || 0), 0),
    completedCount: appointments.filter(apt => apt.status === "בוצע").length,
    totalAppointments: appointments.length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-card p-4">
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="clay-button w-10 h-10"
          >
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 clay-button bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-clay-text">{customerName}</h1>
              <p className="text-sm text-clay-text-light">פרטי לקוח</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-2">
          {customerPhone && (
            <div className="flex items-center gap-2 text-sm text-clay-text-light">
              <Phone className="w-4 h-4" />
              {customerPhone}
            </div>
          )}
          {customerAddress && (
            <div className="flex items-center gap-2 text-sm text-clay-text-light">
              <MapPin className="w-4 h-4" />
              {customerAddress}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="clay-card p-4">
        <h3 className="font-bold mb-4 text-clay-text">סיכום</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {stats.totalAppointments}
            </div>
            <div className="text-xs text-clay-text-light">תורים</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              ₪{stats.totalSpent}
            </div>
            <div className="text-xs text-clay-text-light">סה״כ</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {stats.completedCount}
            </div>
            <div className="text-xs text-clay-text-light">הושלמו</div>
          </div>
        </div>
      </div>

      {/* Appointments History */}
      <div className="clay-card p-4">
        <h3 className="font-bold mb-4 text-clay-text flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          היסטוריית עבודות
        </h3>
        
        {appointments.length === 0 ? (
          <div className="text-center py-6 text-clay-text-light">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>אין עבודות עדיין</p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments
              .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))
              .map((appointment) => (
                <div key={appointment.id} className="clay-card p-3 border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-clay-text text-sm">
                        {appointment.service_description}
                      </p>
                      <p className="text-xs text-clay-text-light">
                        {format(new Date(appointment.appointment_date), "d MMMM yyyy, HH:mm", { locale: he })}
                      </p>
                    </div>
                    
                    <div className="text-left">
                      <Badge className={`${statusColors[appointment.status]} border-none text-xs`}>
                        {appointment.status}
                      </Badge>
                      {appointment.price > 0 && (
                        <div className="text-sm font-bold text-green-600 mt-1">
                          ₪{appointment.price}
                        </div>
                      )}
                      {appointment.payment_method && (
                        <div className="text-xs text-clay-text-light">
                          {appointment.payment_method}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {appointment.notes && (
                    <div className="text-xs bg-yellow-50 p-2 rounded-lg text-yellow-800 border border-yellow-200 mt-2">
                      {appointment.notes}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
