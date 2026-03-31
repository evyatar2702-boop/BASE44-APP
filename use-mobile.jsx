import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Customer } from "@/entities/Customer";
import { Search, Users } from "lucide-react";
import { useLanguage, t } from "@/lib/i18n";

const getReferralSources = () => [
  { key: "spetz",            label: t("referral.spetz") },
  { key: "zap",              label: t("referral.zap") },
  { key: "digital",          label: t("referral.digital") },
  { key: "customerReferral", label: t("referral.customerReferral") },
];

export default function ReferralSelector({ isOpen, onClose, onSelect, currentValue, currentCustomer }) {
  useLanguage(); // re-render on language change

  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSource, setSelectedSource] = useState(currentValue || "");
  const [selectedCustomer, setSelectedCustomer] = useState(currentCustomer || t("referral.unknownCustomer"));

  useEffect(() => {
    if (isOpen) loadCustomers();
  }, [isOpen]);

  const loadCustomers = async () => {
    try {
      const data = await Customer.list();
      setCustomers(data);
    } catch (error) {
      console.error("Error loading customers:", error);
    }
  };

  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleSelect = () => {
    const sources = getReferralSources();
    const sourceObj = sources.find(s => s.key === selectedSource);
    const sourceValue = sourceObj ? sourceObj.label : selectedSource;
    if (selectedSource === "customerReferral") {
      onSelect(sourceValue, selectedCustomer);
    } else {
      onSelect(sourceValue, null);
    }
    onClose();
  };

  const sources = getReferralSources();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="clay-card max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            {t("referral.title")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-2">
            {sources.map((source) => (
              <Button
                key={source.key}
                variant={selectedSource === source.key ? "default" : "outline"}
                className={`clay-button h-12 ${selectedSource === source.key ? 'bg-green-600 text-white' : 'hover:bg-green-50'}`}
                onClick={() => setSelectedSource(source.key)}
              >
                {source.label}
              </Button>
            ))}
          </div>

          {selectedSource === "customerReferral" && (
            <div className="space-y-3 pt-3 border-t border-gray-200">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder={t("referral.searchPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="clay-input pr-10"
                />
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                <div
                  className={`p-2 rounded clay-button cursor-pointer ${selectedCustomer === t("referral.unknownCustomer") ? 'bg-green-100 border border-green-300' : 'hover:bg-gray-50'}`}
                  onClick={() => setSelectedCustomer(t("referral.unknownCustomer"))}
                >
                  {t("referral.unknownCustomer")}
                </div>
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className={`p-2 rounded clay-button cursor-pointer ${selectedCustomer === customer.name ? 'bg-green-100 border border-green-300' : 'hover:bg-gray-50'}`}
                    onClick={() => setSelectedCustomer(customer.name)}
                  >
                    {customer.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <Button variant="outline" onClick={onClose} className="flex-1 clay-button">{t("referral.cancel")}</Button>
            <Button onClick={handleSelect} disabled={!selectedSource} className="flex-1 clay-button bg-green-600 hover:bg-green-700 text-white">
              {t("referral.confirm")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}