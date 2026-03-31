import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, User, Trash2 } from "lucide-react";

export default function CustomerCard({ customer, stats, onClick, onDelete }) {
  const customerName = customer.name || customer.customer_name;
  const customerPhone = customer.phone || customer.customer_phone;
  const customerAddress = customer.address || customer.customer_address;

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete();
    }
  };

  return (
    <Card 
      className="clay-card border-none shadow-none hover:shadow-lg transition-all duration-200 cursor-pointer relative"
      onClick={() => onClick(customer)}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 clay-button bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-clay-text">{customerName}</h3>
              <div className="flex items-center gap-2 mt-1">
                {customerPhone && (
                  <div className="flex items-center gap-1 text-xs text-clay-text-light">
                    <Phone className="w-3 h-3" />
                    {customerPhone}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-700">
              {stats.totalAppointments} עבודות
            </Badge>
            {onDelete && (
              <Button
                size="icon"
                variant="destructive"
                className="w-8 h-8 clay-button bg-red-500 hover:bg-red-600"
                onClick={handleDeleteClick}
              >
                <Trash2 className="w-4 h-4 text-white" />
              </Button>
            )}
          </div>
        </div>

        {customerAddress && (
          <div className="flex items-center gap-1 text-xs text-clay-text-light mb-3">
            <MapPin className="w-3 h-3" />
            {customerAddress}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">₪{stats.totalSpent}</div>
            <div className="text-xs text-clay-text-light">סה״כ</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{stats.completedCount}</div>
            <div className="text-xs text-clay-text-light">הושלמו</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}