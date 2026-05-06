"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  text: string;
  quickActions?: { label: string; action: () => void }[];
}

interface ClientData {
  name: string;
  id: string;
  risk: number;
  segment: string;
  mrr: string;
  health: number;
  rfm?: { r: number; f: number; m: number };
  reasons?: string[];
  lastPurchase: string;
}

const CLIENTS_DB: Record<string, ClientData> = {
  "стальпром": { name: "ООО «СтальПром»", id: "1", risk: 87, segment: "Чемпион", mrr: "420 000 ₽", health: 62, rfm: { r: 2, f: 5, m: 5 }, reasons: ["Снижение частоты закупок на 40%", "Средний чек упал с 45 000 до 20 000 ₽", "Упоминание конкурента «Ромашка»"], lastPurchase: "45 дней назад" },
  "иванов": { name: "ИП Иванов А.А.", id: "2", risk: 45, segment: "Лояльный", mrr: "180 000 ₽", health: 62, lastPurchase: "7 дней назад" },
  "ромашка": { name: "ООО «Ромашка»", id: "3", risk: 78, segment: "Новый", mrr: "55 000 ₽", health: 30, lastPurchase: "30 дней назад" },
  "строймир": { name: "ГК «СтройМир»", id: "4", risk: 8, segment: "Чемпион", mrr: "890 000 ₽", health: 92, lastPurchase: "вчера" },
  "электровек": { name: "ООО «ЭлектроВек»", id: "5", risk: 67, segment: "Спящий", mrr: "210 000 ₽", health: 45, lastPurchase: "45 дней назад" },
  "агроснаб": { name: "ООО «АгроСнаб»", id: "6", risk: 32, segment: "Лояльный", mrr: "340 000 ₽", health: 71, lastPurchase: "3 дня назад" },
  "техпром": { name: "АО «ТехПром»", id: "7", risk: 91, segment: "Зона риска", mrr: "95 000 ₽", health: 22, lastPurchase: "60 дней назад" },
  "базастрой": { name: "ООО «БазаСтрой»", id: "8", risk: 55, segment: "Спящий", mrr: "150 000 ₽", health: 50, lastPurchase: "21 день назад" },
};

function findClient(query: string): ClientData | null {
  const q = query.toLowerCase();
  for (const [key, client] of Object.entries(CLIENTS_DB)) {
    if (q.includes(key)) return client;
  }
  return null;
}

function findTopRisks(count: number): ClientData[] {
  return Object.values(CLIENTS_DB).sort((a, b) => b.risk - a.risk).slice(0, count);
}

function findSegmentClients(segment: string): ClientData[] {
  return Object.values(CLIENTS_DB).filter((c) => c.segment.toLowerCase().includes(segment.toLowerCase()));
}

function generateResponse(input: string, router: any): { text: string; quickActions?: { label: string; action: () => void }[] } {
  const q = input.toLowerCase();

  if (q.includes("привет") || q.includes("здравствуй") || q.includes("help") || q.includes("помощь")) {
    return {
      text: "Привет! 👋 Я ИИ-ассистент ChurnSense. Я могу:\n\n📊 **Аналитика:** «Топ-5 рисков», «Клиенты в зоне риска», «Покажи Чемпионов»\n🔍 **Поиск:** «Что со СтальПромом?», «Расскажи про Иванова»\n✍️ **Действия:** «Скрипт для СтальПрома», «КП для Иванова»\n❓ **Помощь:** «Что такое RFM?», «Как загрузить CSV?»",
      quickActions: [
        { label: "📊 Топ-5 рисков", action: () => {} },
        { label: "❓ Что такое RFM?", action: () => {} },
        { label: "✍️ Что делать сегодня?", action: () => {} },
      ],
    };
  }

  if (q.includes("что делать") || q.includes("сегодня") || q.includes("action list")) {
    const top = findTopRisks(3);
    return {
      text: `📋 **На сегодня:**\n\n${top.map((c, i) => `**${i + 1}. ${c.name}** — риск ${c.risk}%, сегмент «${c.segment}», последняя покупка: ${c.lastPurchase}.\n   🎯 Рекомендация: ${c.risk > 70 ? "Срочный звонок" : c.risk > 40 ? "Отправить КП" : "Авто-рассылка"}`).join("\n\n")}`,
    };
  }

  if (q.includes("топ") && (q.includes("риск") || q.includes("опасн"))) {
    const top = findTopRisks(5);
    return {
      text: `🔴 **Топ-5 клиентов по риску оттока:**\n\n${top.map((c, i) => `**${i + 1}.** ${c.name} — ${c.risk}% (${c.segment}, ${c.mrr})`).join("\n")}`,
      quickActions: [
        { label: "📋 Детали по СтальПрому", action: () => router.push("/dashboard/clients/1") },
        { label: "📋 Детали по ТехПрому", action: () => router.push("/dashboard/clients/7") },
      ],
    };
  }

  if (q.includes("чемпион") || q.includes("лояльн") || q.includes("спящ") || q.includes("зона риска")) {
    const seg = q.includes("чемпион") ? "Чемпион" : q.includes("лояльн") ? "Лояльный" : q.includes("спящ") ? "Спящий" : "Зона риска";
    const clients = findSegmentClients(seg);
    return {
      text: `📊 **Сегмент «${seg}»:** ${clients.length} клиентов\n\n${clients.map((c) => `• ${c.name} — риск ${c.risk}%, ${c.mrr}`).join("\n")}`,
      quickActions: [{ label: `📋 Открыть всех ${seg}`, action: () => router.push(`/dashboard/actions?segment=${encodeURIComponent(seg)}`) }],
    };
  }

  if (q.includes("кросс") || q.includes("cross") || q.includes("неликвид")) {
    return {
      text: "🚀 **Возможности Cross-Sell:**\n\n• **ООО «СтальПром»** — Фреза D12 (300 шт)\n• **ИП Иванов** — Бумага А3 (50 пачек)\n• **ООО «Ромашка»** — Кабель КГ (500 м)\n\nЗагрузите складские остатки для полного списка.",
      quickActions: [{ label: "📦 Загрузить склад", action: () => router.push("/dashboard/upload") }],
    };
  }

  if (q.includes("rfm") || q.includes("что такое")) {
    return {
      text: "📚 **RFM-сегментация:**\n\n• **R (Recency)** — давность последней покупки (1-5 баллов)\n• **F (Frequency)** — частота заказов за 6 месяцев\n• **M (Monetary)** — сумма покупок\n\nСегменты: Чемпионы (555-444), Лояльные, Спящие, Зона риска.",
    };
  }

  if (q.includes("csv") || q.includes("загрузить") || q.includes("загрузк")) {
    return {
      text: "📂 **Загрузка данных:**\n\n1. Перейдите на страницу «Загрузка данных»\n2. Скачайте шаблон CSV\n3. Заполните данные клиентов\n4. Загрузите файл обратно\n\nПринимаются файлы .csv до 50 МБ.",
      quickActions: [{ label: "📂 Перейти к загрузке", action: () => router.push("/dashboard/upload") }],
    };
  }

  if (q.includes("скрипт") || q.includes("кп") || q.includes("написа")) {
    const client = findClient(q);
    if (client) {
      return {
        text: `✍️ Открываю генератор для **${client.name}**...`,
        quickActions: [
          { label: `✍️ Сгенерировать`, action: () => window.dispatchEvent(new CustomEvent("churnsense:open-script", { detail: { client: client.name, context: client.reasons?.[0] || `Риск: ${client.risk}%` } })) },
          { label: `📋 Открыть карточку`, action: () => router.push(`/dashboard/clients/${client.id}`) },
        ],
      };
    }
    return { text: "🤔 Для какого клиента нужен скрипт? Например: «Скрипт для СтальПрома»." };
  }

  const client = findClient(q);
  if (client) {
    return {
      text: `📋 **${client.name}**\n\n• Сегмент: **${client.segment}**\n• Риск оттока: **${client.risk}%**\n• Выручка: **${client.mrr}**\n• Здоровье: **${client.health}/100**\n• Последняя покупка: **${client.lastPurchase}**${client.reasons ? `\n\n⚠️ Причины:\n${client.reasons.map((r: string) => `• ${r}`).join("\n")}` : ""}`,
      quickActions: [
        { label: "📋 Открыть карточку", action: () => router.push(`/dashboard/clients/${client.id}`) },
        { label: "✍️ Сгенерировать скрипт", action: () => window.dispatchEvent(new CustomEvent("churnsense:open-script", { detail: { client: client.name, context: client.reasons?.[0] || `Риск: ${client.risk}%` } })) },
      ],
    };
  }

  if (q.includes("кто уходит") || q.includes("уход") || q.includes("потери")) {
    const atRisk = Object.values(CLIENTS_DB).filter((c) => c.risk > 70);
    const totalMRR = atRisk.reduce((sum, c) => sum + parseInt(c.mrr.replace(/[^\d]/g, "")), 0);
    return {
      text: `⚠️ **Клиенты с высоким риском (>70%):** ${atRisk.length}\n\n${atRisk.map((c) => `• ${c.name} — ${c.risk}%, ${c.mrr}`).join("\n")}\n\n💰 **Под угрозой:** ~${(totalMRR / 1000).toFixed(1)} млн ₽`,
    };
  }

  if (q.includes("прогноз") || q.includes("ltv") || q.includes("потеряем")) {
    const atRisk = Object.values(CLIENTS_DB).filter((c) => c.risk > 60);
    const totalMRR = atRisk.reduce((sum, c) => sum + parseInt(c.mrr.replace(/[^\d]/g, "")), 0);
    return {
      text: `📊 **Прогноз на месяц:**\n\n• Клиентов с риском >60%: **${atRisk.length}**\n• Потенциальные потери: **~${(totalMRR / 1000).toFixed(1)} млн ₽**\n• При удержании 50%: сохраним **~${(totalMRR / 2000).toFixed(1)} млн ₽**`,
    };
  }

  if (q.includes("сколько") && (q.includes("клиент") || q.includes("всего"))) {
    const total = Object.keys(CLIENTS_DB).length;
    const segments: Record<string, number> = {};
    Object.values(CLIENTS_DB).forEach((c) => {
      if (!segments[c.segment]) segments[c.segment] = 0;
      segments[c.segment]++;
    });
    return {
      text: `📊 **Всего клиентов: ${total}**\n\n${Object.entries(segments).map(([k, v]) => `• ${k}: ${v}`).join("\n")}`,
    };
  }

  return {
    text: "Я понимаю вопросы о клиентах, рисках, сегментах, скриптах и RFM. Попробуйте:\n\n• «Топ-5 рисков»\n• «Что со СтальПромом?»\n• «Скрипт для Иванова»\n• «Покажи Чемпионов»\n• «Что такое RFM?»\n• «Что делать сегодня?»",
  };
}

export function ChatBot() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Привет! 👋 Я ИИ-ассистент ChurnSense. Спросите меня о клиентах, рисках или просто скажите «Что делать сегодня?»",
      quickActions: [
        { label: "📊 Топ-5 рисков", action: () => {} },
        { label: "❓ Что такое RFM?", action: () => {} },
        { label: "⚠️ Кто уходит?", action: () => {} },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || loading) return;

    const userMsg: Message = { role: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));

    const response = generateResponse(msg, router);
    setMessages((prev) => [...prev, { role: "assistant", ...response }]);
    setLoading(false);
  };

  const handleQuickAction = (action: { label: string; action: () => void }) => {
    if (action.label.startsWith("📊") || action.label.startsWith("❓") || action.label.startsWith("⚠️")) {
      handleSend(action.label.replace(/^[^\s]+\s/, ""));
    } else {
      action.action();
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-primary text-white shadow-lg hover:bg-primary-light transition-all hover:scale-105 flex items-center justify-center animate-pulse"
        >
          <Sparkles className="w-6 h-6" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] h-[540px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-primary to-primary-light text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold text-sm">ChurnSense AI</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap",
                  msg.role === "user" ? "bg-primary text-white rounded-br-md" : "bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100"
                )}>
                  <p className="leading-relaxed" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>") }} />
                  {msg.quickActions && msg.quickActions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {msg.quickActions.map((action, j) => (
                        <button
                          key={j}
                          onClick={() => handleQuickAction(action)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-bl-md shadow-sm border border-gray-100 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && (
            <div className="px-4 py-2 bg-gray-50 flex gap-1.5 overflow-x-auto">
              {["Что делать сегодня?", "Топ-5 рисков", "Кто уходит?", "Что такое RFM?"].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="px-3 py-1.5 rounded-full text-xs bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 whitespace-nowrap transition-colors flex-shrink-0"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
                placeholder="Спросите о клиентах, рисках..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                disabled={loading}
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}