"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Copy, Loader2, Download } from "lucide-react";

interface ScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  context: string;
}

export function ScriptModal({ isOpen, onClose, clientName, context }: ScriptModalProps) {
  const [type, setType] = useState("call");
  const [tone, setTone] = useState("polite");
  const [script, setScript] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setScript("");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setScript(
      `Здравствуйте, ${clientName}!\n\n` +
      `Это [Ваше имя], менеджер по работе с клиентами.\n\n` +
      `Заметили, что вы давно не размещали заказы. Хотим предложить персональную скидку 10% на следующий заказ.\n\n` +
      `Контекст: ${context}\n\n` +
      `Будем рады видеть вас снова!`
    );
    setIsGenerating(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Скрипт для {clientName}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Context */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Контекст</label>
            <p className="text-sm text-gray-500 bg-neutral p-3 rounded-lg">{context}</p>
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Тип коммуникации</label>
            <div className="flex gap-2">
              {[
                { value: "call", label: "Звонок" },
                { value: "email", label: "Email" },
                { value: "whatsapp", label: "WhatsApp" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    type === opt.value
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Тональность</label>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: "polite", label: "Вежливая" },
                { value: "friendly", label: "Дружеская" },
                { value: "urgent", label: "Срочная" },
                { value: "formal", label: "Формальная" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTone(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    tone === opt.value
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ИИ создаёт скрипт...
              </>
            ) : (
              "Сгенерировать скрипт"
            )}
          </Button>

          {/* Generated script */}
          {script && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Готовый скрипт</label>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                className="w-full h-40 p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <div className="flex gap-2 mt-2">
                <Button variant="secondary" size="sm" onClick={handleCopy}>
                  <Copy className="w-4 h-4 mr-1" />
                  {copied ? "Скопировано" : "Копировать"}
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4 mr-1" />
                  PDF
                </Button>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!script && !isGenerating && (
            <p className="text-sm text-gray-400 text-center py-4">
              Нажмите «Сгенерировать», чтобы ИИ создал персонализированный скрипт
            </p>
          )}
        </div>
      </div>
    </div>
  );
}