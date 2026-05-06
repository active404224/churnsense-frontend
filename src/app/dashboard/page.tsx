"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  BarChart, Bar, PieChart, Pie, Cell, Legend, ResponsiveContainer
} from "recharts";
import { cn } from "@/lib/utils";
import { HelpBadge } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { CardSkeleton, ChartSkeleton } from "@/components/ui/skeleton";
import { ActionModal } from "@/components/dashboard/action-modal";
import { EmptyState } from "@/components/ui/empty-state";

const riskHistogramData = [
  { range: "0-20%", count: 210, color: "#2E7D32" },
  { range: "20-40%", count: 134, color: "#4CAF50" },
  { range: "40-60%", count: 72, color: "#F57C00" },
  { range: "60-80%", count: 45, color: "#EF6C00" },
  { range: "80-100%", count: 26, color: "#C62828" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [churnTrend, setChurnTrend] = useState<any[]>([]);
  const [riskFactors, setRiskFactors] = useState<any[]>([]);
  const [rfmData, setRfmData] = useState<any[]>([]);
  const [crossSell, setCrossSell] = useState<any[]>([]);
  const [actionModal, setActionModal] = useState({ open: false, client: "", context: "", action: "kp" as "kp" | "remind" | "auto" });
  const [stockLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      api.dashboard.getChurnTrend(),
      api.dashboard.getRiskFactors(),
      api.dashboard.getRfmSegments(),
      api.dashboard.getCrossSell(),
    ]).then(([trend, factors, rfm, cs]) => {
      setChurnTrend(trend);
      setRiskFactors(factors);
      setRfmData(rfm);
      setCrossSell(cs);
      setLoading(false);
    });
  }, []);

  const handlePieClick = (data: any) => {
    if (data && data.name) {
      router.push(`/dashboard/actions?segment=${encodeURIComponent(data.name)}`);
    }
  };

  const handleHistogramClick = (data: any) => {
    if (data && data.range) {
      router.push(`/dashboard/clients?risk=${encodeURIComponent(data.range)}`);
    }
  };

  const handleKpiClick = (label: string) => {
    if (label === "Всего клиентов") router.push("/dashboard/clients");
    else if (label === "В зоне риска") router.push("/dashboard/clients?segment=Зона+риска");
    else if (label === "Уровень удержания") router.push("/dashboard/diagnostics");
    else if (label === "Прогноз потерь") router.push("/dashboard/actions");
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Дашборд</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[1,2,3,4].map(i => <CardSkeleton key={i} />)}</div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"><ChartSkeleton /><ChartSkeleton /></div>
        <ChartSkeleton />
      </div>
    );
  }

  const getActionType = (actionText: string): "kp" | "remind" | "auto" => {
    if (actionText.includes("КП")) return "kp";
    if (actionText.includes("Напомнить")) return "remind";
    return "auto";
  };

  const priorityColors: Record<string, string> = { high: "bg-danger", medium: "bg-warning", low: "bg-gray-400" };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Дашборд</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Всего клиентов", value: "487", change: "+12", color: "bg-primary", help: "Общее количество активных контрагентов в базе" },
          { label: "В зоне риска", value: "47", change: "+3", color: "bg-danger", help: "Клиенты с вероятностью оттока выше 70%" },
          { label: "Уровень удержания", value: "93,1%", change: "+2,1%", color: "bg-success", help: "Доля клиентов, продолжающих покупать" },
          { label: "Прогноз потерь", value: "4,2 млн ₽", change: "-5%", color: "bg-warning", help: "Сумма выручки клиентов из зоны риска" },
        ].map((card) => (
          <div
            key={card.label}
            onClick={() => handleKpiClick(card.label)}
            className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <HelpBadge term={card.label} explanation={card.help} />
              <div className={`w-3 h-3 rounded-full ${card.color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">
              <span className="text-success font-medium">{card.change}</span> за месяц
            </p>
          </div>
        ))}
      </div>

      {/* Row 1: Churn Trend + Risk Factors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Тренд оттока</h2>
            <HelpBadge term="" explanation="Процент клиентов, прекративших покупки, по месяцам." />
          </div>
          <div className="w-full h-[260px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={churnTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} domain={[0, 10]} unit="%" />
                <RechartsTooltip formatter={(value: number) => [`${value}%`, "Отток"]} />
                <Line type="monotone" dataKey="rate" stroke="#C62828" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Причины оттока</h2>
            <HelpBadge term="" explanation="ИИ-анализ факторов оттока." />
          </div>
          <div className="w-full h-[260px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskFactors} layout="vertical" margin={{ left: 0, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} unit="%" />
                <YAxis dataKey="factor" type="category" tick={{ fontSize: 12 }} width={80} />
                <RechartsTooltip formatter={(value: number) => [`${value}%`, "Доля"]} />
                <Bar dataKey="value" fill="#1E3A5F" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Risk Histogram */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Распределение рисков</h2>
          <HelpBadge term="" explanation="Сколько клиентов в каждом диапазоне вероятности оттока. Кликните на столбец для фильтрации." />
        </div>
        <div className="w-full h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskHistogramData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="range" tick={{ fontSize: 12, fill: "#374151" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <RechartsTooltip formatter={(value: number, name: string) => [`${value} клиентов`, name === "count" ? "Вероятность" : name]} />
              <Bar dataKey="count" barSize={50} radius={[4, 4, 0, 0]} cursor="pointer" onClick={handleHistogramClick}>
                {riskHistogramData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: RFM + Cross-Sell */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">RFM-сегменты</h2>
            <HelpBadge term="" explanation="Кликните на сегмент для фильтрации Action List." />
          </div>
          <div className="w-full h-[260px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={rfmData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" onClick={handlePieClick} style={{ cursor: "pointer" }}>
                  {rfmData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value: number, name: string) => [`${value} клиентов`, name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Смарт Cross-Sell</h2>
            <HelpBadge term="" explanation="ИИ находит покупателей на неликвид." />
          </div>
          {stockLoaded ? (
            crossSell.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="Совпадений не найдено"
                description="ИИ проанализировал складские остатки и историю покупок. На данный момент подходящих пар «неликвид-клиент» не найдено."
                action={{ label: "Загрузить обновлённый сток", onClick: () => router.push("/dashboard/upload") }}
              />
            ) : (
              <div className="space-y-2">
                {crossSell.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-neutral hover:bg-neutral-dark/50 transition-colors">
                    <div className={cn("w-2 h-2 rounded-full flex-shrink-0", priorityColors[item.priority])} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 truncate">{item.client}</span>
                        <span className="text-xs text-gray-400">{item.segment}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{item.stock}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.signal}</p>
                    </div>
                    <button
                      onClick={() => setActionModal({ open: true, client: item.client, context: `${item.stock}. ${item.signal}`, action: getActionType(item.action) })}
                      className={cn("text-xs px-2 py-1 rounded-full font-medium flex-shrink-0 hover:opacity-80", item.priority === "high" ? "bg-danger/10 text-danger" : item.priority === "medium" ? "bg-warning/10 text-warning" : "bg-gray-100 text-gray-600")}
                    >
                      {item.action}
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            <EmptyState
              icon="📦"
              title="Складские остатки не загружены"
              description="Загрузите stock_remains.csv, чтобы ИИ находил покупателей на неликвид."
              action={{ label: "Загрузить CSV", onClick: () => router.push("/dashboard/upload") }}
            />
          )}
        </div>
      </div>

      <ActionModal
        isOpen={actionModal.open}
        onClose={() => setActionModal({ open: false, client: "", context: "", action: "kp" })}
        clientName={actionModal.client}
        context={actionModal.context}
        action={actionModal.action}
      />
    </div>
  );
}