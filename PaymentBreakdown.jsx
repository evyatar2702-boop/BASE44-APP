import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Minus, Wrench } from "lucide-react";
import { useLanguage, useCurrency, t } from "@/lib/i18n";

const getServices = () => [
  { id: "sofa",     nameKey: "service.sofa",     icon: "🛋️", price: 500 },
  { id: "ac",       nameKey: "service.ac",        icon: "❄️", price: 200 },
  { id: "mattress", nameKey: "service.mattress",  icon: "🛏️", price: 250 },
  { id: "car",      nameKey: "service.car",       icon: "🚗", price: 300 },
  { id: "armchair", nameKey: "service.armchair",  icon: "🪑", price: 0, customPrice: true },
  { id: "carpet",   nameKey: "service.carpet",    icon: "🪤", price: 50, perSquareMeter: true }
];

export default function ServiceSelector({ onServiceChange, initialServices = {}, discountedPrice, onDiscountedPriceChange, initialCustomPrices = {}, initialSquareMeters = {} }) {
  useLanguage(); // re-render on language change
  const currency = useCurrency();
  const services = getServices();

  const [selectedServices, setSelectedServices] = useState(initialServices);
  const [customPrices, setCustomPrices] = useState(initialCustomPrices);
  const [squareMeters, setSquareMeters] = useState(initialSquareMeters);

  const notifyParent = (newSelected, newCustom, newSquare) => {
    const totalPrice = calculateTotalPrice(newSelected, newCustom, newSquare);
    const description = generateDescription(newSelected, newSquare);
    onServiceChange({ services: newSelected, totalPrice, description });
  };

  const handleQuantityChange = (serviceId, quantity) => {
    const newSelected = { ...selectedServices };
    if (quantity > 0) {
      newSelected[serviceId] = quantity;
    } else {
      delete newSelected[serviceId];
    }
    setSelectedServices(newSelected);
    const newCustom = { ...customPrices };
    const newSquare = { ...squareMeters };
    if (quantity <= 0) {
      delete newCustom[serviceId];
      delete newSquare[serviceId];
      setCustomPrices(newCustom);
      setSquareMeters(newSquare);
    }
    notifyParent(newSelected, newCustom, newSquare);
  };

  const handleCustomPriceChange = (serviceId, price) => {
    const newCustom = { ...customPrices, [serviceId]: price };
    setCustomPrices(newCustom);
    notifyParent(selectedServices, newCustom, squareMeters);
  };

  const handleSquareMeterChange = (serviceId, meters) => {
    const newSquare = { ...squareMeters, [serviceId]: meters };
    setSquareMeters(newSquare);
    const newSelected = { ...selectedServices };
    if (parseFloat(meters) > 0) {
      newSelected[serviceId] = 1;
    } else {
      delete newSelected[serviceId];
    }
    setSelectedServices(newSelected);
    notifyParent(newSelected, customPrices, newSquare);
  };

  const getServicePrice = (service, quantity, currentCustomPrices, currentSquareMeters) => {
    if (service.customPrice) return (parseFloat(currentCustomPrices[service.id]) || 0) * quantity;
    if (service.perSquareMeter) return service.price * (parseFloat(currentSquareMeters[service.id]) || 0);
    return service.price * quantity;
  };

  const calculateTotalPrice = (selectedServicesObj, currentCustomPrices, currentSquareMeters) => {
    return Object.entries(selectedServicesObj).reduce((total, [serviceId, quantity]) => {
      const service = services.find(s => s.id === serviceId);
      return total + getServicePrice(service, quantity, currentCustomPrices, currentSquareMeters);
    }, 0);
  };

  const generateDescription = (selectedServicesObj, currentSquareMeters) => {
    const descriptions = Object.entries(selectedServicesObj).map(([serviceId, quantity]) => {
      const service = services.find(s => s.id === serviceId);
      const name = t(service.nameKey);
      if (service.perSquareMeter) {
        const meters = parseFloat(currentSquareMeters[serviceId]) || 0;
        return `${name} ${meters} ${t("service.sqm")}`;
      }
      return `${quantity} ${name}`;
    });
    return descriptions.join(" + ");
  };

  const currentTotalPrice = calculateTotalPrice(selectedServices, customPrices, squareMeters);

  return (
    <Card className="clay-card shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Wrench className="w-5 h-5 text-green-700" />
          {t("service.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {services.map((service) => {
            const quantity = selectedServices[service.id] || 0;
            const isSelected = quantity > 0;
            return (
              <div key={service.id} className="space-y-2">
                <div
                  className={`clay-card p-4 text-center cursor-pointer transition-all ${isSelected ? 'bg-green-50 border-2 border-green-200' : 'border border-gray-200'}`}
                  onClick={() => {
                    if (service.perSquareMeter) {
                      if (squareMeters[service.id]) {
                        handleSquareMeterChange(service.id, "");
                      } else {
                        setSelectedServices(prev => ({ ...prev, [service.id]: 1 }));
                      }
                    } else {
                      handleQuantityChange(service.id, isSelected ? 0 : 1);
                    }
                  }}
                >
                  <div className="text-2xl mb-2">{service.icon}</div>
                  <div className="text-sm font-medium text-clay-text">{t(service.nameKey)}</div>
                  {service.customPrice ? (
                    <div className="text-xs text-orange-600">{t("service.variablePrice")}</div>
                  ) : service.perSquareMeter ? (
                    <div className="text-xs text-green-600">{currency}{service.price}/{t("service.sqm")}</div>
                  ) : (
                    <div className="text-xs text-green-600">{currency}{service.price}</div>
                  )}
                </div>

                {isSelected && (
                  <div className="space-y-2">
                    {!service.perSquareMeter && (
                      <div className="flex items-center justify-center gap-2">
                        <Button type="button" size="icon" variant="outline" className="w-8 h-8 clay-button" onClick={() => handleQuantityChange(service.id, Math.max(0, quantity - 1))}>
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center font-medium text-clay-text">{quantity}</span>
                        <Button type="button" size="icon" variant="outline" className="w-8 h-8 clay-button" onClick={() => handleQuantityChange(service.id, quantity + 1)}>
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    )}

                    {service.customPrice && (
                      <div className="px-2">
                        <Label className="text-xs text-clay-text mb-1 block">{t("service.pricePerArmchair")}</Label>
                        <div className="relative">
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={customPrices[service.id] || ""}
                            onChange={(e) => handleCustomPriceChange(service.id, e.target.value)}
                            placeholder="0"
                            className="clay-input text-center text-sm h-8"
                          />
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-clay-text-light">{currency}</span>
                        </div>
                      </div>
                    )}

                    {service.perSquareMeter && (
                      <div className="px-2">
                        <Label className="text-xs text-clay-text mb-1 block">{t("service.howManySqm")}</Label>
                        <div className="relative">
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={squareMeters[service.id] || ""}
                            onChange={(e) => handleSquareMeterChange(service.id, e.target.value)}
                            placeholder="0"
                            className="clay-input text-center text-sm h-8"
                          />
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-clay-text-light">{t("service.sqm")}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {Object.keys(selectedServices).length > 0 && (
          <div className="clay-card p-4 bg-green-50">
            <h4 className="font-medium text-clay-text mb-2">{t("service.summary")}</h4>
            <p className="text-sm text-clay-text mb-3">{generateDescription(selectedServices, squareMeters)}</p>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-medium text-clay-text">{t("service.totalPrice")}</span>
                <span className="text-lg font-bold text-green-600">{currency}{currentTotalPrice}</span>
              </div>
              <div>
                <Label htmlFor="discounted_price" className="text-clay-text font-medium mb-2 block">
                  {t("service.discountedPrice")}
                </Label>
                <div className="relative">
                  <Input
                    id="discounted_price"
                    type="text"
                    inputMode="decimal"
                    value={discountedPrice}
                    onChange={(e) => onDiscountedPriceChange(e.target.value)}
                    placeholder={currentTotalPrice.toString()}
                    className="clay-input text-right"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-clay-text-light">{currency}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}