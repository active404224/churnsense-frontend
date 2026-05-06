"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { UserPlus, Loader2, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [step, setStep] = useState<"form" | "onboarding">("form");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    document.title = "Регистрация — ChurnSense";
  }, []);

  const [form, setForm] = useState({
    email: "", company: "", phone: "", password: "", repeatPassword: "",
    agreeOferta: false, agreeData: false,
  });

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email.trim()) errs.email = "Введите email";
    else if (!form.email.includes("@") || !form.email.includes(".")) errs.email = "Неверный формат email";
    if (!form.company.trim()) errs.company = "Введите название компании";
    else if (form.company.trim().length < 2) errs.company = "Минимум 2 символа";
    if (!form.password) errs.password = "Введите пароль";
    else if (form.password.length < 8) errs.password = "Минимум 8 символов";
    else if (!/\d/.test(form.password)) errs.password = "Должна быть хотя бы 1 цифра";
    if (!form.repeatPassword) errs.repeatPassword = "Повторите пароль";
    else if (form.password !== form.repeatPassword) errs.repeatPassword = "Пароли не совпадают";
    if (!form.agreeOferta) errs.agreeOferta = "Примите условия Оферты";
    if (!form.agreeData) errs.agreeData = "Примите условия обработки данных";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setStep("onboarding");
  };

  if (step === "onboarding") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral p-4">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-success mb-4"><span className="text-white font-bold text-2xl">✓</span></div>
            <h1 className="text-2xl font-bold text-gray-900">Регистрация завершена</h1>
            <p className="text-sm text-gray-500 mt-2">Добро пожаловать в ChurnSense!</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h2 className="font-semibold text-gray-900 mb-6">Быстрый старт — 3 шага</h2>
            <div className="space-y-4">
              {[
                { num: 1, title: "Загрузите CSV с историей продаж", desc: "Скачайте шаблон и загрузите данные клиентов" },
                { num: 2, title: "Проверьте RFM-сегментацию", desc: "Система распределит клиентов по сегментам" },
                { num: 3, title: "Получите первые рекомендации", desc: "Action List подскажет, с кем работать сегодня" },
              ].map((item) => (
                <div key={item.num} className="flex items-start gap-4 p-4 bg-neutral rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold flex-shrink-0">{item.num}</div>
                  <div><p className="font-medium text-gray-900">{item.title}</p><p className="text-sm text-gray-500">{item.desc}</p></div>
                </div>
              ))}
            </div>
            <Button variant="primary" size="lg" className="w-full mt-6" onClick={() => router.push("/dashboard/upload")}>Начать загрузку <ArrowRight className="w-4 h-4 ml-2" /></Button>
            <button onClick={() => router.push("/dashboard")} className="w-full text-center text-sm text-gray-400 mt-3 hover:text-gray-600">Пропустить, посмотреть демо</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4"><span className="text-white font-bold text-xl">C</span></div>
          <h1 className="text-2xl font-bold text-gray-900">Регистрация</h1>
          <p className="mt-1 text-sm text-gray-500">Создайте аккаунт ChurnSense</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
          <form onSubmit={handleRegister} noValidate className="space-y-4">
            <Input label="Email" type="email" placeholder="company@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} required />
            <Input label="Название компании" placeholder="ООО «Название»" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} error={errors.company} required />
            <Input label="Телефон (необязательно)" type="tel" placeholder="+7 (___) ___-__-__" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

            <div className="relative">
              <Input label="Пароль" type={showPass ? "text" : "password"} placeholder="Минимум 8 символов, 1 цифра" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} required />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600" tabIndex={-1}>{showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>

            <div className="relative">
              <Input label="Повторите пароль" type={showRepeat ? "text" : "password"} placeholder="••••••••" value={form.repeatPassword} onChange={(e) => setForm({ ...form, repeatPassword: e.target.value })} error={errors.repeatPassword} required />
              <button type="button" onClick={() => setShowRepeat(!showRepeat)} className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600" tabIndex={-1}>{showRepeat ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            </div>

            <div className="space-y-2">
              <label className={`flex items-start gap-2 cursor-pointer ${errors.agreeOferta ? "text-danger" : ""}`}>
                <input type="checkbox" checked={form.agreeOferta} onChange={(e) => setForm({ ...form, agreeOferta: e.target.checked })} className="mt-1 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="text-xs text-gray-600">Я принимаю условия Оферты и согласен на обработку данных с использованием ИИ</span>
              </label>
              {errors.agreeOferta && <p className="text-xs text-danger">{errors.agreeOferta}</p>}

              <label className={`flex items-start gap-2 cursor-pointer ${errors.agreeData ? "text-danger" : ""}`}>
                <input type="checkbox" checked={form.agreeData} onChange={(e) => setForm({ ...form, agreeData: e.target.checked })} className="mt-1 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="text-xs text-gray-600">Я согласен на обработку персональных данных в соответствии с Политикой конфиденциальности</span>
              </label>
              {errors.agreeData && <p className="text-xs text-danger">{errors.agreeData}</p>}
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Регистрирую...</> : <><UserPlus className="w-4 h-4 mr-2" />Зарегистрироваться</>}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            Уже есть аккаунт?{" "}
            <button onClick={() => router.push("/login")} className="text-primary font-medium hover:underline">Войти</button>
          </p>
        </div>
      </div>
    </div>
  );
}