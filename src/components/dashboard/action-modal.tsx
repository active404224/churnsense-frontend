"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Copy, Loader2, Mail, Send, CheckCircle } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  action: "kp" | "remind" | "auto";
  context: string;
}

export function ActionModal({ isOpen, onClose, clientName, action, context }: ActionModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setDone(true);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getContent = () => {
    switch (action) {
      case "kp":
        return {
          title: `КП для ${clientName}`,
          text: `Коммерческое предложение\n\nКлиент: ${clientName}\nТовар: ${context}\n\nСпециальная цена: по запросу\nСрок действия: 7 дней\n\nС уважением,\nКоманда ChurnSense`,
          label: "Скопировать КП",
        };
      case "remind":
        return {
          title: `Напоминание для ${clientName}`,
          text: `Здравствуйте, ${clientName}!\n\nХотели напомнить, что у нас есть выгодное предложение по вашему товару.\n\nКонтекст: ${context}\n\nБудем рады ответить на вопросы!\n\nС уважением,\nКоманда ChurnSense`,
          label: "Скопировать текст",
        };
      case "auto":
        return {
          title: `Авто-рассылка для ${clientName}`,
          text: "",
          label: "",
        };
    }
  };

  const content = getContent();

  const handleAutoLaunch = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
      showToast("success", "Цепочка из 3 писем запущена. Первое письмо уйдёт завтра в 10:00.");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{content.title}</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {action === "auto" ? (
            <>
              <div className="bg-neutral p-4 rounded-lg space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Письмо 1 — Завтра 10:00</p>
                    <p className="text-xs text-gray-500">Тема: «С возвращением! Специальное предложение»</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Письмо 2 — Через 3 дня 10:00</p>
                    <p className="text-xs text-gray-500">Тема: «Вам доступна персональная скидка»</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Письмо 3 — Через 7 дней 10:00</p>
                    <p className="text-xs text-gray-500">Тема: «Последний шанс на спецпредложение»</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500">Контекст: {context}</p>
              {!done ? (
                <Button variant="primary" onClick={handleAutoLaunch} disabled={loading} className="w-full">
                  {loading ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Запускаем...</>
                  ) : (
                    <><Send className="w-4 h-4 mr-2" />Запустить цепочку</>
                  )}
                </Button>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-success/10 text-success rounded-lg text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Цепочка запущена! Первое письмо уйдёт завтра в 10:00.
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Контекст</label>
                <p className="text-sm text-gray-500 bg-neutral p-3 rounded-lg">{context}</p>
              </div>
              <Button variant="primary" onClick={handleGenerate} disabled={loading} className="w-full">
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Генерируем...</>
                ) : (
                  "Сгенерировать"
                )}
              </Button>
              {done && (
                <div>
                  <textarea
                    value={content.text}
                    readOnly
                    className="w-full h-40 p-3 border border-gray-200 rounded-lg text-sm resize-none"
                  />
                  <Button variant="secondary" size="sm" onClick={() => handleCopy(content.text)} className="mt-2">
                    <Copy className="w-4 h-4 mr-1" />
                    {copied ? "Скопировано" : content.label}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}