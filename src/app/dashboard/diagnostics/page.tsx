"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Loader2, AlertTriangle, TrendingDown, ArrowDown, MessageSquare } from "lucide-react";
import { HelpBadge } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ScriptModal } from "@/components/dashboard/script-modal";

interface ChurnReason {
  reason: string;
  count: number;
  color: string;
  clients: string[];
}

interface FunnelStep {
  step: string;
  clients: number;
  drop: number;
}

const mockReasons: ChurnReason[] = [
  { reason: "Цена", count: 156, color: "#F57C00", clients: ["ООО «СтальПром»", "АО «ТехПром»", "ООО «ЭлектроВек»"] },
  { reason: "Сервис", count: 98, color: "#C62828", clients: ["ИП Иванов А.А.", "ООО «БазаСтрой»"] },
  { reason: "Качество", count: 72, color: "#7B1FA2", clients: ["ООО «Ромашка»"] },
  { reason: "Конкуренты", count: 54, color: "#1565C0", clients: ["ГК «СтройМир»"] },
  { reason: "Неизвестно", count: 34, color: "#9E9E9E", clients: [] },
];

const mockFunnel: FunnelStep[] = [
  { step: "Первая покупка", clients: 487, drop: 0 },
  { step: "Повторная покупка", clients: 342, drop: 145 },
  { step: "Регулярные закупки", clients: 218, drop: 124 },
  { step: "Чемпионы", clients: 94, drop: 124 },
];

const mockHeatmap = {
  bottleneck: "Повторная покупка → Регулярные закупки",
  dropPercent: 36,
  reason: "Долгое выставление счёта (среднее 3 дня)",
  recommendation: "Автоматизируйте выставление счетов. Клиенты, получающие счёт быстрее 1 часа, возвращаются в 2 раза чаще.",
};

const heatmapMock = [
  { time: "9:00–12:00", values: [2, 3, 4, 5, 8, 1, 0] },
  { time: "12:00–15:00", values: [5, 6, 8, 12, 14, 3, 1] },
  { time: "15:00–18:00", values: [8, 10, 11, 15, 18, 4, 2] },
  { time: "18:00–21:00", values: [3, 4, 5, 7, 9, 2, 1] },
];

export default function DiagnosticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [scriptModal, setScriptModal] = useState({ open: false, client: "", context: "" });
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleBarClick = (data: any) => {
    if (data && data.reason) {
      const reason = mockReasons.find((r) => r.reason === data.reason);
      if (reason && reason.clients.length > 0) {
        router.push(`/dashboard/clients?search=${encodeURIComponent(reason.clients[0])}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Диагност</h1>
      <p className="text-sm text-gray-500 mb-6">Системный анализ причин оттока</p>

      {/* Причины оттока */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Причины оттока</h2>
          <HelpBadge term="" explanation="Кликните на столбец, чтобы увидеть клиентов этой категории." />
        </div>
        <div className="w-full h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockReasons} layout="vertical" margin={{ left: 10, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="reason" type="category" tick={{ fontSize: 13, fill: "#374151" }} width={100} />
              <Tooltip formatter={(value: number) => [`${value} клиентов`, "Причина"]} />
              <Bar dataKey="count" barSize={28} radius={[0, 4, 4, 0]} cursor="pointer" onClick={handleBarClick}>
                {mockReasons.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 space-y-2">
          {mockReasons.map((item) => (
            <div key={item.reason} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-gray-700">{item.reason}: {item.count} клиентов</span>
              </div>
              {item.clients.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setScriptModal({ open: true, client: item.clients.join(", "), context: `Причина оттока: ${item.reason}.` })}>
                  <MessageSquare className="w-4 h-4 mr-1" />Скрипт
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Воронка */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Воронка удержания</h2>
          <HelpBadge term="" explanation="Самое узкое место подсвечено красным." />
        </div>
        <div className="space-y-3 max-w-2xl">
          {mockFunnel.map((step, i) => {
            const maxClients = mockFunnel[0].clients;
            const widthPercent = (step.clients / maxClients) * 100;
            const isBottleneck = i === 2;
            return (
              <div key={step.step}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{step.step}</span>
                  <span className="text-sm text-gray-500">{step.clients} клиентов</span>
                </div>
                <div className="w-full h-8 bg-gray-100 rounded-lg overflow-hidden">
                  <div className={`h-full rounded-lg flex items-center px-3 transition-all ${isBottleneck ? "bg-danger" : "bg-primary"}`} style={{ width: `${widthPercent}%` }}>
                    {step.drop > 0 && <span className="text-white text-xs font-medium"><ArrowDown className="w-3 h-3 inline mr-1" />{step.drop}</span>}
                  </div>
                </div>
                {i < mockFunnel.length - 1 && <div className="flex justify-center py-1"><TrendingDown className="w-4 h-4 text-gray-300" /></div>}
              </div>
            );
          })}
        </div>
        <div className="mt-6 p-4 bg-danger/5 border border-danger/20 rounded-xl">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-900">{mockHeatmap.dropPercent}% клиентов отваливаются на этапе «{mockHeatmap.bottleneck}»</p>
              <p className="text-sm text-gray-600 mt-1">Причина: {mockHeatmap.reason}</p>
              <p className="text-sm text-primary font-medium mt-2">{mockHeatmap.recommendation}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Тепловая карта */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Активность по времени</h2>
          <HelpBadge term="" explanation="Наведите на ячейку — увидите количество негативных обращений." />
        </div>
        {hoveredCell && (
          <div className="mb-3 text-sm text-gray-500 bg-neutral px-3 py-1.5 rounded-lg inline-block">
            {hoveredCell}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-gray-400 font-medium">Время</th>
                {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => (
                  <th key={d} className="p-2 text-center text-gray-400 font-medium">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmapMock.map((row) => (
                <tr key={row.time}>
                  <td className="p-2 text-gray-500">{row.time}</td>
                  {row.values.map((v, i) => {
                    const intensity = v / 18;
                    const bg = `rgba(198, 40, 40, ${intensity})`;
                    const day = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][i];
                    return (
                      <td
                        key={i}
                        className="p-2 text-center font-medium rounded cursor-pointer transition-transform hover:scale-110"
                        style={{ backgroundColor: bg, color: intensity > 0.5 ? "white" : "#374151" }}
                        onMouseEnter={() => setHoveredCell(`${day} ${row.time}: ${v} негативных обращений`)}
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        {v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-4">Пик негативных обращений: пятница, 15:00–18:00. Рекомендация: усилить поддержку в это время.</p>
      </div>

      <ScriptModal isOpen={scriptModal.open} onClose={() => setScriptModal({ open: false, client: "", context: "" })} clientName={scriptModal.client} context={scriptModal.context} />
    </div>
  );
}