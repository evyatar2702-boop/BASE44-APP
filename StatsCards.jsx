import React from "react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Map, MessageSquare, CheckCircle2, Clock, XCircle, Home, Building, AlertCircle } from "lucide-react";
import { getAreaFromCity, getAreaConfig } from "@/components/cityAreaMap";
import { useLanguage, useCurrency, t } from "@/lib/i18n";

export default function AppointmentCard({ appointment, onStatusChange, onCardClick }) {
  useLanguage(); // re-render on language change
  const currency = useCurrency();

  const handleActionClick = (e) => { e.stopPropagation(); };

  const areaName = getAreaFromCity(appointment.customer_city);
  const areaConfig = areaName ? getAreaConfig(areaName) : null;

  const formattedPhone = (phone) => {
    if (!phone) return '';
    return phone.replace(/[^0-9]/g, '').replace(/^0/, '972');
  };

  const isCompleted = appointment.status === t("status.completed") || appointment.status === "בוצע";
  const isCancelled = appointment.status === t("status.cancelled") || appointment.status === "בוטל";

  return (
    <Card
      style={appointment.needs_coordination ? { outline: "2.5px solid #ef4444", outlineOffset: "0px" } : {}}
      className={`clay-card shadow-none hover:shadow-lg transition-all duration-200 cursor-pointer relative ${isCompleted ? "bg-gradient-to-r from-green-50 to-emerald-50" : ""}`}
      onClick={onCardClick}
    >
      <CardContent className="p-4 pb-8 flex gap-3 relative">
        <div className="flex-1">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className={`font-bold ${isCompleted ? "text-green-800" : "text-clay-text"}`}>
                  {appointment.customer_name}
                </h3>
              </div>
              <p className={`text-sm mb-2 ${isCompleted ? "text-green-700" : "text-clay-text"}`}>
                {appointment.service_description}
              </p>
              {appointment.customer_city && (
                <div className={`text-sm font-bold mb-2 px-2 py-0.5 rounded-full inline-flex items-center gap-1 border ${areaConfig ? areaConfig.color : "bg-gray-100 text-gray-700 border-gray-300"}`}>
                  {areaConfig && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${areaConfig.dot}`}></span>}
                  {areaName || appointment.customer_city}
                </div>
              )}
              {appointment.customer_address && (
                <div className="space-y-1 mb-1">
                  <div className={`text-xs flex items-center gap-1 ${isCompleted ? "text-green-600" : "text-clay-text-light"}`}>
                    <Map className="w-3 h-3" />
                    <span className="truncate">{appointment.customer_address}</span>
                  </div>
                  {!appointment.is_private_house && (appointment.floor || appointment.apartment || appointment.building_code) && (
                    <div className={`text-xs flex items-center gap-1 ${isCompleted ? "text-green-600" : "text-clay-text-light"}`}>
                      <Building className="w-3 h-3" />
                      <div className="flex gap-2">
                        {appointment.floor && <span>{t("card.floor")} {appointment.floor}</span>}
                        {appointment.apartment && <span>{t("card.apt")} {appointment.apartment}</span>}
                        {appointment.building_code && <span>{t("card.code")} {appointment.building_code}</span>}
                      </div>
                    </div>
                  )}
                  {appointment.is_private_house && (
                    <div className={`text-xs flex items-center gap-1 ${isCompleted ? "text-green-600" : "text-clay-text-light"}`}>
                      <Home className="w-3 h-3" />
                      <span>{t("card.privateHouse")}</span>
                    </div>
                  )}
                </div>
              )}
              <div className="text-xs text-clay-text-light flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {format(new Date(appointment.appointment_date), "HH:mm")}
              </div>
            </div>
            <div className="text-right">
              {appointment.price > 0 && (
                <div className={`text-lg font-bold flex items-center gap-1 ${isCompleted ? "text-green-700" : "text-green-600"}`}>
                  {currency}{appointment.price}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center items-center gap-2" onClick={handleActionClick}>
          {appointment.customer_address && (
            <a href={`https://waze.com/ul?q=${encodeURIComponent(appointment.customer_address)}`} target="_blank" rel="noopener noreferrer">
              <Button size="icon" className="clay-button rounded-full w-10 h-10 bg-blue-500 hover:bg-blue-600">
                <Map className="w-5 h-5 text-white" />
              </Button>
            </a>
          )}
          {appointment.customer_phone && (
            <a href={`tel:${appointment.customer_phone}`}>
              <Button size="icon" className="clay-button rounded-full w-10 h-10 bg-green-700 hover:bg-green-800">
                <Phone className="w-5 h-5 text-white" />
              </Button>
            </a>
          )}
          {appointment.customer_phone && (
            <a href={`https://wa.me/${formattedPhone(appointment.customer_phone)}`} target="_blank" rel="noopener noreferrer">
              <Button size="icon" className="clay-button rounded-full w-10 h-10 bg-[#25D366] hover:bg-[#1DA851]">
                <MessageSquare className="w-5 h-5 text-white" />
              </Button>
            </a>
          )}
        </div>

        {isCompleted ? (
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-white" />
          </div>
        ) : isCancelled ? (
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-sm">
            <XCircle className="w-4 h-4 text-white" />
          </div>
        ) : (
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
            <Clock className="w-4 h-4 text-white" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}