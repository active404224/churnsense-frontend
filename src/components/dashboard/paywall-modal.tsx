"use client";

import { Button } from "@/components/ui/button";
import { X, Check, ArrowRight } from "lucide-react";

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature: string;
}

const plans = [
  {
    name: "Lite",
    price: "2 990 ₽/мес",
    clients: "До 500",
    features: ["RFM-сегментация", "Action List полностью", "10 скриптов/мес", "Загрузка CSV"],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "4 990 ₽/мес",
    clients: "До 5 000",
    features: ["Всё из Lite", "Smart Cross-Sell", "Диагност", "Безлимит скриптов", "Приоритетная поддержка"],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Индивидуально",
    clients: "5 000+",
    features: ["Всё из Pro", "White Label", "API доступ", "On-premise", "Выделенный менеджер"],
    highlighted: false,
  },
];

export function PaywallModal({ isOpen, onClose, feature }: PaywallModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Расширьте возможности</h2>
            <p className="text-sm text-gray-500 mt-1">
              {feature} — доступно на платных тарифах
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plans */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border-2 p-5 relative ${
                  plan.highlighted
                    ? "border-primary shadow-lg shadow-primary/10"
                    : "border-gray-200"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-white text-xs font-bold rounded-full">
                    Рекомендуем
                  </span>
                )}
                <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
                <p className="text-2xl font-bold text-gray-900 mt-2">{plan.price}</p>
                <p className="text-sm text-gray-500">{plan.clients} клиентов</p>
                <ul className="mt-4 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check className="w-4 h-4 text-success flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.highlighted ? "primary" : "secondary"}
                  size="sm"
                  className="w-full mt-4"
                >
                  Выбрать {plan.name}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral text-center">
          <p className="text-xs text-gray-400">
            Оплата картой или счёт для юрлиц. Авто-акты ежемесячно.
          </p>
        </div>
      </div>
    </div>
  );
}