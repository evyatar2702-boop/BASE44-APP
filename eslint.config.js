import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Banknote } from "lucide-react";
import { useCurrency } from "@/lib/i18n";

const paymentIcons = {
  "מזומן": Banknote,
  "ביט": CreditCard,
  "אשראי": CreditCard,
  "העברה בנקאית": CreditCard
};

const paymentColors = {
  "מזומן": "from-green-400 to-emerald-400",
  "ביט": "from-blue-400 to-cyan-400", 
  "אשראי": "from-purple-400 to-pink-400",
  "העברה בנקאית": "from-orange-400 to-yellow-400"
};

export default function PaymentBreakdown({ breakdown }) {
  const currency = useCurrency();
  const total = Object.values(breakdown).reduce((sum, amount) => sum + amount, 0);

  return (
    <Card className="clay-card border-none shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CreditCard className="w-5 h-5 text-purple-600" />
          פילוח תשלומים
        </CardTitle>
      </CardHeader>
      <CardContent>
        {Object.keys(breakdown).length === 0 ? (
          <div className="text-center py-6 text-clay-text-light">
            <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>אין נתוני תשלומים</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(breakdown).map(([method, amount]) => {
              const percentage = total > 0 ? (amount / total) * 100 : 0;
              const Icon = paymentIcons[method] || CreditCard;
              const colorClass = paymentColors[method] || "from-gray-400 to-gray-500";
              
              return (
                <div key={method} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-clay-text-light" />
                      <span className="text-sm font-medium text-clay-text">{method}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-clay-text">
                        {currency}{amount.toLocaleString()}
                      </div>
                      <div className="text-xs text-clay-text-light">
                        {percentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`bg-gradient-to-r ${colorClass} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}