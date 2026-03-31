import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { User, Phone, Map, Wrench, CreditCard, StickyNote, Clock, MessageSquare, CheckCircle2, XCircle, Trash2, Pencil, Home, Building, Users as ReferralIcon, AlertCircle } from 'lucide-react';
import SlideToComplete from './SlideToComplete';
import ImageUploader from './ImageUploader';
import { useLanguage, useCurrency, t } from "@/lib/i18n";

export default function AppointmentDetailsModal({ appointment, isOpen, onClose, onStatusChange, onDelete, onEdit }) {
  useLanguage(); // re-render on language change
  const currency = useCurrency();

  const [editedPrice, setEditedPrice] = useState(0);
  const [editedPaymentMethod, setEditedPaymentMethod] = useState('cash');
  const [isPhoneActionOpen, setIsPhoneActionOpen] = useState(false);

  useEffect(() => {
    if (appointment) {
      setEditedPrice(appointment.price || 0);
      setEditedPaymentMethod(appointment.payment_method || 'cash');
    }
  }, [appointment]);

  if (!appointment) return null;

  const isCompleted = appointment.status === "בוצע" || appointment.status === t("status.completed");

  const formattedPhone = (phone) => {
    if (!phone) return '';
    return phone.replace(/[^0-9]/g, '').replace(/^0/, '972');
  };

  const handleMarkCompleted = () => {
    onStatusChange(appointment.id, "בוצע", editedPrice, editedPaymentMethod);
  };

  const DetailItem = ({ icon: Icon, label, value, children, className = "", onClick, href }) => {
    const isClickable = !!onClick || !!href;
    const Tag = href ? 'a' : 'div';
    return (
      <div className={`clay-card p-3 bg-green-50 border border-green-200 rounded-lg ${isClickable ? 'cursor-pointer hover:bg-green-100 transition-all' : ''}`}>
        {isClickable ? (
          <Tag href={href} target={href ? "_blank" : undefined} rel={href ? "noopener noreferrer" : undefined} onClick={onClick} className="block w-full h-full">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center">
                {typeof Icon === 'string' ? <span className="text-lg font-bold text-green-700">{Icon}</span> : <Icon className="w-5 h-5 text-green-700" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-clay-text-light mb-1">{label}</p>
                {value && <p className={`font-medium text-clay-text text-blue-600 ${className} whitespace-pre-wrap break-words`}>{value}</p>}
                {children}
              </div>
            </div>
          </Tag>
        ) : (
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center">
              {typeof Icon === 'string' ? <span className="text-lg font-bold text-green-700">{Icon}</span> : <Icon className="w-5 h-5 text-green-700" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-clay-text-light mb-1">{label}</p>
              {value && <p className={`font-medium text-clay-text ${className} whitespace-pre-wrap break-words`}>{value}</p>}
              {children}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="clay-card border-none shadow-lg max-w-md mx-auto rounded-t-3xl fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full h-[75vh] max-h-[75vh] overflow-hidden animate-in slide-in-from-bottom-full duration-300 p-0 flex flex-col">
          <DialogHeader className="text-center p-6 pb-4 border-b border-green-100 flex-shrink-0 relative">
            <div className="flex justify-center items-center">
              <DialogTitle className="flex items-center gap-3 text-xl font-bold text-green-800">
                <Clock className="w-6 h-6" />
                <User className="w-6 h-6" />
                {appointment.customer_name}
              </DialogTitle>
            </div>
            <div className="absolute top-4 left-4 flex gap-2">
              {appointment.needs_coordination && (
                <div className="w-9 h-9 clay-button bg-red-500 flex items-center justify-center rounded-lg" title={t("detail.needsCoordination")}>
                  <AlertCircle className="w-4 h-4 text-white" />
                </div>
              )}
              <Button size="icon" variant="outline" className="clay-button w-9 h-9" onClick={() => onEdit(appointment.id)}>
                <Pencil className="w-4 h-4 text-blue-600" />
              </Button>
              <Button size="icon" variant="destructive" className="clay-button w-9 h-9 bg-red-500 hover:bg-red-600" onClick={() => onDelete(appointment.id)}>
                <Trash2 className="w-4 h-4 text-white" />
              </Button>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-4 flex-grow overflow-y-auto">
            <DetailItem
              icon={Clock}
              label={t("detail.dateTime")}
              value={format(new Date(appointment.appointment_date), "EEEE, d MMMM yyyy, HH:mm")}
            />

            {appointment.customer_phone && (
              <DetailItem icon={Phone} label={t("detail.phone")} value={appointment.customer_phone} onClick={() => setIsPhoneActionOpen(true)} />
            )}

            {appointment.customer_address && (
              <DetailItem icon={Map} label={t("detail.address")} value={appointment.customer_address} href={`https://waze.com/ul?q=${encodeURIComponent(appointment.customer_address)}`} />
            )}

            {appointment.is_private_house ? (
              <DetailItem icon={Home} label={t("detail.propertyType")} value={t("detail.privateHouse")} />
            ) : (
              (appointment.floor || appointment.apartment || appointment.building_code) && (
                <DetailItem icon={Building} label={t("detail.buildingDetails")}>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-clay-text mt-1">
                    {appointment.floor && <span>{t("detail.floor")} {appointment.floor}</span>}
                    {appointment.apartment && <span>{t("detail.apt")} {appointment.apartment}</span>}
                    {appointment.building_code && <span>{t("detail.code")} {appointment.building_code}</span>}
                  </div>
                </DetailItem>
              )
            )}

            {appointment.referral_source && (
              <DetailItem
                icon={ReferralIcon}
                label={t("detail.referral")}
                value={
                  appointment.referral_source === 'לקוח הפנה' || appointment.referral_source === 'Customer Referral'
                    ? `${t("detail.customerReferral")} ${appointment.referring_customer || t("detail.unknownReferrer")}`
                    : appointment.referral_source
                }
              />
            )}

            <DetailItem icon={Wrench} label={t("detail.serviceDescription")} value={appointment.service_description} />

            {appointment.price > 0 && (
              <DetailItem icon={currency} label={t("detail.price")} value={`${currency}${appointment.price}`} />
            )}

            {appointment.payment_method && (
              <DetailItem icon={CreditCard} label={t("detail.paymentMethod")} value={appointment.payment_method} />
            )}

            {appointment.notes && (
              <DetailItem icon={StickyNote} label={t("detail.notes")} value={appointment.notes} className="bg-yellow-50 border-yellow-200" />
            )}

            {appointment.images && appointment.images.length > 0 && (
              <ImageUploader images={appointment.images} onChange={() => {}} readOnly={true} />
            )}
          </div>

          {!isCompleted && (
            <div className="p-6 pt-2 bg-gradient-to-t from-green-50 rounded-b-3xl flex-shrink-0">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm font-medium text-clay-text mb-2 block">{t("detail.paymentMethodLabel")}</label>
                  <Select value={editedPaymentMethod} onValueChange={setEditedPaymentMethod}>
                    <SelectTrigger className="clay-input text-lg font-bold">
                      <SelectValue placeholder="..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">{t("payment.cash")}</SelectItem>
                      <SelectItem value="bit">{t("payment.bit")}</SelectItem>
                      <SelectItem value="credit">{t("payment.credit")}</SelectItem>
                      <SelectItem value="bankTransfer">{t("payment.bankTransfer")}</SelectItem>
                      <SelectItem value="PayPal">{t("payment.paypal")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-clay-text mb-2 block">{t("detail.updatePrice")}</label>
                  <div className="relative">
                    <Input
                      type="number"
                      inputMode="numeric"
                      value={editedPrice}
                      onChange={(e) => setEditedPrice(Number(e.target.value))}
                      className="clay-input text-right text-lg font-bold"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-clay-text-light">{currency}</span>
                  </div>
                </div>
              </div>
              <SlideToComplete onComplete={handleMarkCompleted} />
            </div>
          )}

          {isCompleted && (
            <div className="p-6 flex-shrink-0">
              <div className="w-full clay-card bg-green-100 border border-green-300 h-14 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-700 me-2" />
                <span className="text-lg font-semibold text-green-700">{t("detail.completed")}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isPhoneActionOpen} onOpenChange={setIsPhoneActionOpen}>
        <DialogContent className="clay-card p-4 max-w-xs rounded-2xl border-none shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-center text-clay-text">{t("detail.chooseAction")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-2">
            <a href={`tel:${appointment.customer_phone}`} className="w-full">
              <Button className="w-full h-14 clay-button bg-green-700 text-white flex items-center gap-2">
                <Phone className="w-5 h-5" />
                <span>{t("detail.call")}</span>
              </Button>
            </a>
            <a href={`https://wa.me/${formattedPhone(appointment.customer_phone)}`} target="_blank" rel="noopener noreferrer" className="w-full">
              <Button className="w-full h-14 clay-button bg-[#25D366] text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                <span>{t("detail.whatsapp")}</span>
              </Button>
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}