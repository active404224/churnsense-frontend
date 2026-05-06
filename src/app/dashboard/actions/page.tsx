"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { MessageSquare, Phone, Mail, MoreHorizontal, Lock, ChevronLeft, ChevronRight, Send, ChevronDown, ChevronUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScriptModal } from "@/components/dashboard/script-modal";
import { PaywallModal } from "@/components/dashboard/paywall-modal";
import { api } from "@/lib/api";
import { TableSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

interface Action {
  id: string;
  client: string;
  segment: string;
  priority: "high" | "medium" | "low";
  signal: string;
  recommendation: string;
  action_type: "call" | "email" | "auto";
  category: "anti-churn" | "cross-sell";
}

const priorityConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  high: { bg: "bg-danger/10", text: "text-danger", dot: "bg-danger", label: "Высокий" },
  medium: { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning", label: "Средний" },
  low: { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400", label: "Фоновый" },
};

const actionIcons: Record<string, React.ReactNode> = {
  call: <Phone className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  auto: <MoreHorizontal className="w-4 h-4" />,
};

const PAGE_SIZE = 10;
const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };

const SEGMENTS = ["Все", "Чемпион", "Лояльный", "Спящий", "Зона риска", "Новый"];
const PRIORITIES = ["Все", "Высокий", "Средний", "Фоновый"];
const CATEGORIES = ["Все", "Anti-Churn", "Cross-Sell"];

export default function ActionsPage() {
  const searchParams = useSearchParams();
  const initialSegment = searchParams.get("segment") || "Все";
  const { showToast } = useToast();

  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [scriptModal, setScriptModal] = useState({ open: false, client: "", context: "" });
  const [paywall, setPaywall] = useState({ open: false, feature: "" });
  const [page, setPage] = useState(1);
  const [filterSegment, setFilterSegment] = useState(initialSegment);
  const [filterPriority, setFilterPriority] = useState("Все");
  const [filterCategory, setFilterCategory] = useState("Все");
  const [sortField, setSortField] = useState<"priority" | "client" | "segment">("priority");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const isFreePlan = true;

  useEffect(() => {
    api.actions.getAll().then((data) => {
      const withCategory = (data as any[]).map((a, i) => ({
        ...a,
        category: i < 3 ? "anti-churn" : "cross-sell",
      }));
      setActions(withCategory as Action[]);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setFilterSegment(initialSegment);
    setPage(1);
  }, [initialSegment]);

  const hasFilters = filterSegment !== "Все" || filterPriority !== "Все" || filterCategory !== "Все";

  const clearFilters = () => {
    setFilterSegment("Все");
    setFilterPriority("Все");
    setFilterCategory("Все");
    setPage(1);
  };

  const handleSort = (field: "priority" | "client" | "segment") => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ChevronDown className="w-3 h-3 text-gray-300" />;
    return sortDir === "asc" ? <ChevronUp className="w-3 h-3 text-primary" /> : <ChevronDown className="w-3 h-3 text-primary" />;
  };

  const filtered = actions
    .filter((a) => {
      if (filterSegment !== "Все" && a.segment !== filterSegment) return false;
      if (filterPriority !== "Все") {
        const pMap: Record<string, string> = { "Высокий": "high", "Средний": "medium", "Фоновый": "low" };
        if (a.priority !== pMap[filterPriority]) return false;
      }
      if (filterCategory !== "Все") {
        const cMap: Record<string, string> = { "Anti-Churn": "anti-churn", "Cross-Sell": "cross-sell" };
        if (a.category !== cMap[filterCategory]) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortField === "priority") {
        const diff = priorityOrder[a.priority] - priorityOrder[b.priority];
        return sortDir === "asc" ? diff : -diff;
      }
      const aVal = a[sortField];
      const bVal = b[sortField];
      return sortDir === "asc" ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
    });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const visibleActions = isFreePlan ? paginated.slice(0, 5) : paginated;
  const hasMore = isFreePlan && filtered.length > 5;

  const handleAutoLaunch = (client: string) => {
    showToast("success", `Авто-рассылка для ${client} запущена. Первое письмо — завтра в 10:00.`);
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Action List</h1>
        <p className="text-sm text-gray-500 mb-6">Что делать сегодня</p>
        <TableSkeleton rows={6} cols={1} />
      </div>
    );
  }

  if (actions.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Action List</h1>
        <p className="text-sm text-gray-500 mb-6">Что делать сегодня</p>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <EmptyState icon="🎉" title="Критических сигналов нет" description="На этой неделе всё спокойно." />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Action List</h1>
      <p className="text-sm text-gray-500 mb-4">Что делать сегодня</p>

      {/* Filters + Sort */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
          {CATEGORIES.map((c) => <option key={c} value={c}>Тип: {c}</option>)}
        </select>
        <select value={filterSegment} onChange={(e) => { setFilterSegment(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
          {SEGMENTS.map((s) => <option key={s} value={s}>Сегмент: {s}</option>)}
        </select>
        <select value={filterPriority} onChange={(e) => { setFilterPriority(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
          {PRIORITIES.map((p) => <option key={p} value={p}>Приоритет: {p}</option>)}
        </select>

        {hasFilters && (
          <button onClick={clearFilters} className="inline-flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-3 h-3" />Сбросить фильтры
          </button>
        )}

        <div className="flex items-center gap-1 ml-auto text-xs text-gray-400">
          <span>Сорт:</span>
          {[{ key: "priority", label: "Приоритет" }, { key: "client", label: "Клиент" }, { key: "segment", label: "Сегмент" }].map((s) => (
            <button key={s.key} onClick={() => handleSort(s.key as any)} className={`flex items-center gap-0.5 px-2 py-1 rounded hover:bg-gray-100 ${sortField === s.key ? "text-primary font-medium" : ""}`}>
              {s.label}<SortIcon field={s.key} />
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <div className="text-sm text-gray-500 mb-3">
          Отфильтровано: {filtered.length} из {actions.length} действий
        </div>
      )}

      <div className="space-y-3">
        {visibleActions.map((action) => (
          <div key={action.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={cn("w-2 h-2 rounded-full mt-1.5 flex-shrink-0", priorityConfig[action.priority].dot)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">{action.client}</span>
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", priorityConfig[action.priority].bg, priorityConfig[action.priority].text)}>
                      {priorityConfig[action.priority].label}
                    </span>
                    <span className="text-xs text-gray-400">{action.segment}</span>
                    <span className={cn("text-xs px-1.5 py-0.5 rounded", action.category === "anti-churn" ? "bg-primary/5 text-primary" : "bg-cross-sell/10 text-cross-sell")}>
                      {action.category === "anti-churn" ? "Anti-Churn" : "Cross-Sell"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{action.signal}</p>
                  <p className="text-sm font-medium text-primary">{action.recommendation}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {action.action_type === "auto" ? (
                  <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => handleAutoLaunch(action.client)}>
                    <Send className="w-4 h-4" />Запустить
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" className="gap-1.5" onClick={() => setScriptModal({ open: true, client: action.client, context: action.signal })}>
                    <MessageSquare className="w-4 h-4" />Скрипт
                  </Button>
                )}
                <span className="flex items-center gap-1 text-xs text-gray-400">{actionIcons[action.action_type]}</span>
              </div>
            </div>
          </div>
        ))}

        {hasMore && (
          <div className="bg-gradient-to-b from-white to-neutral rounded-xl border border-dashed border-gray-300 p-8 text-center">
            <Lock className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-600 mb-1">Ещё {filtered.length - 5} действий скрыто</p>
            <p className="text-sm text-gray-400 mb-4">На бесплатном тарифе видно только 5 строк</p>
            <Button variant="primary" onClick={() => setPaywall({ open: true, feature: "Полный Action List" })}>Открыть все действия</Button>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-400">Показано {Math.min(visibleActions.length, PAGE_SIZE)} из {filtered.length} действий</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(page - 1)} disabled={page === 1} className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600">{page} / {totalPages}</span>
            <button onClick={() => setPage(page + 1)} disabled={page === totalPages} className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <ScriptModal isOpen={scriptModal.open} onClose={() => setScriptModal({ open: false, client: "", context: "" })} clientName={scriptModal.client} context={scriptModal.context} />
      <PaywallModal isOpen={paywall.open} onClose={() => setPaywall({ open: false, feature: "" })} feature={paywall.feature} />
    </div>
  );
}