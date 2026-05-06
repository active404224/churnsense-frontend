"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ArrowLeft, CreditCard, Building2, Loader2, CheckCircle } from "lucide-react";

const PLANS: Record<string, { name: string; monthly: number; yearly: number }> = {
  lite: { name: "Lite", monthly: 2990, yearly: 32292 },
  pro: { name: "Pro", monthly: 4990, yearly: 53892 },
};

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const planFromUrl = searchParams.get("plan") || "pro";
  const [plan, setPlan] = useState(planFromUrl);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [method, setMethod] = useState<"card" | "invoice">("card");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    inn: "",
    company: "",
    email: "demo@churnsense.ru",
  });

  const planData = PLANS[plan] || PLANS.pro;
  const price = period === "month" ? planData.monthly : planData.yearly;
  const discount = period === "year" ? 10 : 0;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (method === "invoice") {
      if (!form.inn.trim()) errs.inn = "Введите ИНН";
      else if (!/^\d{10,12}$/.test(form.inn.trim())) errs.inn = "ИНН должен содержать 10 или 12 цифр";
      if (!form.company.trim()) errs.company = "Введите название организации";
    }
    if (!form.email.trim() || !form.email.includes("@")) errs.email = "Введите email для чека";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePay = async () => {
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    setLoading(false);
    setSuccess(true);
    showToast("success", `Оплата прошла. Тариф: ${planData.name}`);
  };

  return (
    <div className="min-h-screen bg-neutral p-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Назад
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Оплата тарифа</h1>

        {success ? (
          <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
            <CheckCircle className="w-16 h-16 text-success mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Оплата прошла успешно</h2>
            <p className="text-gray-500 mb-6">Ваш тариф: <strong>{planData.name}</strong></p>
            <Button variant="primary" onClick={() => router.push("/dashboard")}>Вернуться в дашборд</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left */}
            <div className="lg:col-span-2 space-y-4">
              {/* Plan selector */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Тариф</h3>
                <div className="flex gap-3">
                  {Object.entries(PLANS).map(([key, p]) => (
                    <button
                      key={key}
                      onClick={() => setPlan(key)}
                      className={`flex-1 p-4 rounded-xl border-2 text-left transition-colors ${plan === key ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      <p className="font-bold">{p.name}</p>
                      <p className="text-sm text-gray-500">{p.monthly.toLocaleString()} ₽/мес</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Period */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Период оплаты</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => setPeriod("month")}
                    className={`flex-1 p-4 rounded-xl border-2 text-left transition-colors ${period === "month" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <p className="font-bold text-lg">{planData.monthly.toLocaleString()} ₽</p>
                    <p className="text-sm text-gray-500">в месяц</p>
                  </button>
                  <button
                    onClick={() => setPeriod("year")}
                    className={`flex-1 p-4 rounded-xl border-2 text-left transition-colors ${period === "year" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <p className="font-bold text-lg">{(planData.yearly / 12).toFixed(0).toLocaleString()} ₽</p>
                    <p className="text-sm text-gray-500">в месяц</p>
                    <span className="inline-block px-2 py-0.5 mt-2 rounded-full bg-success/10 text-success text-xs font-medium">–10%</span>
                  </button>
                </div>
              </div>

              {/* Method */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Способ оплаты</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => setMethod("card")}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-colors ${method === "card" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <CreditCard className="w-5 h-5 text-gray-500" />
                    <div className="text-left"><p className="font-medium">Карта</p><p className="text-xs text-gray-400">Visa, MC, МИР</p></div>
                  </button>
                  <button
                    onClick={() => setMethod("invoice")}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-colors ${method === "invoice" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <Building2 className="w-5 h-5 text-gray-500" />
                    <div className="text-left"><p className="font-medium">Счёт для юрлиц</p><p className="text-xs text-gray-400">Закрывающие документы</p></div>
                  </button>
                </div>
              </div>

              {/* Invoice fields */}
              {method === "invoice" && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-3">
                  <Input label="ИНН организации" value={form.inn} onChange={(e) => setForm({ ...form, inn: e.target.value })} placeholder="7700000000" error={errors.inn} />
                  <Input label="Название организации" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="ООО «Компания»" error={errors.company} />
                  <Input label="Email для чека" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
                </div>
              )}
            </div>

            {/* Right: summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-fit">
              <h3 className="font-semibold text-gray-900 mb-4">Итого</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Тариф {planData.name}</span><span>{price.toLocaleString()} ₽</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Период</span><span>{period === "month" ? "Месяц" : "Год"}</span></div>
                {discount > 0 && <div className="flex justify-between text-success"><span>Скидка</span><span>–{discount}%</span></div>}
                <hr className="border-gray-100 my-2" />
                <div className="flex justify-between font-bold text-base"><span>К оплате</span><span>{price.toLocaleString()} ₽</span></div>
                {period === "year" && <p className="text-xs text-gray-400">Экономия {(planData.monthly * 12 - planData.yearly).toLocaleString()} ₽ в год</p>}
              </div>
              <Button variant="primary" size="lg" className="w-full mt-6" onClick={handlePay} disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Перенаправляем...</> : <>Оплатить {price.toLocaleString()} ₽</>}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}