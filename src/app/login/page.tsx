"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogIn, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@churnsense.ru");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    document.title = "Вход — ChurnSense";
  }, []);

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = "Введите email";
    else if (!email.includes("@")) errors.email = "Неверный формат email";
    if (!password) errors.password = "Введите пароль";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push("/dashboard");
    } catch (err) {
      setError("Неверный email или пароль. Попробуйте снова.");
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail("demo@churnsense.ru");
    setPassword("demo1234");
    setFieldErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4">
            <span className="text-white font-bold text-xl">C</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Вход в ChurnSense</h1>
          <p className="mt-1 text-sm text-gray-500">ИИ-командный центр для Anti-Churn аналитики</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Войти в аккаунт</h2>

          {error && (
            <div className="flex items-start gap-2 p-3 mb-4 rounded-lg bg-danger/10 text-danger text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="company@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldErrors({}); }}
              error={fieldErrors.email}
              required
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label="Пароль"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFieldErrors({}); }}
                error={fieldErrors.password}
                required
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600" tabIndex={-1}>
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={() => router.push("/reset-password")} className="text-xs text-primary hover:underline">
                Забыли пароль?
              </button>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={isLoading}>
              {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Входим...</> : <><LogIn className="w-4 h-4 mr-2" />Войти</>}
            </Button>
          </form>

          <div className="mt-4 space-y-2">
            <p className="text-center text-sm text-gray-500">
              Нет аккаунта?{" "}
              <button onClick={() => router.push("/register")} className="text-primary font-medium hover:underline">Зарегистрироваться</button>
            </p>
            <p className="text-center text-xs text-gray-400">
              Демо-доступ:{" "}
              <button onClick={fillDemo} className="text-primary hover:underline font-medium">demo@churnsense.ru / demo1234</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}