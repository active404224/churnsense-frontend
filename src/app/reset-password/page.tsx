"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, Loader2, CheckCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4">
            <span className="text-white font-bold text-xl">C</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Восстановление пароля</h1>
          <p className="mt-1 text-sm text-gray-500">
            {sent ? "Проверьте почту" : "Отправим ссылку для сброса пароля"}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
          {sent ? (
            <div className="text-center">
              <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
              <p className="font-medium text-gray-900 mb-2">Ссылка отправлена</p>
              <p className="text-sm text-gray-500 mb-6">
                Мы отправили ссылку для сброса пароля на <strong>{email}</strong>. Если письма нет, проверьте папку «Спам».
              </p>
              <Button variant="ghost" onClick={() => router.push("/login")} className="w-full">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Вернуться к входу
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="company@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {error && <p className="text-sm text-danger">{error}</p>}
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading || !email}>
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Отправляем...</> : <><Mail className="w-4 h-4 mr-2" />Отправить ссылку</>}
              </Button>
              <button type="button" onClick={() => router.push("/login")} className="w-full text-center text-sm text-gray-500 hover:text-gray-700">
                <ArrowLeft className="w-3 h-3 inline mr-1" />Вернуться к входу
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}