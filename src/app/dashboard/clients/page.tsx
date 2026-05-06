"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronDown, ChevronUp, MoreHorizontal, X, Eye, FileText, Send, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { TableSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ScriptModal } from "@/components/dashboard/script-modal";
import { ActionModal } from "@/components/dashboard/action-modal";

interface Client {
  id: string;
  name: string;
  segment: string;
  risk_score: number;
  mrr: string;
  health_score: number;
  tenure_months: number;
  last_activity: string;
}

const segmentColors: Record<string, string> = {
  "Чемпион": "bg-segment-champion",
  "Лояльный": "bg-segment-loyal",
  "Спящий": "bg-segment-dormant",
  "Зона риска": "bg-segment-risk",
  "Новый": "bg-gray-400",
};

const SEGMENTS = ["Все", "Чемпион", "Лояльный", "Спящий", "Зона риска", "Новый"];
type SortField = "name" | "segment" | "risk_score" | "mrr" | "health_score" | "tenure_months";

export default function ClientsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSegment = searchParams.get("segment") || "Все";
  const initialRisk = searchParams.get("risk") || "";

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterSegment, setFilterSegment] = useState(initialSegment);
  const [filterRisk, setFilterRisk] = useState(initialRisk);
  const [sortField, setSortField] = useState<SortField>("risk_score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [scriptModal, setScriptModal] = useState({ open: false, client: "", context: "" });
  const [kpModal, setKpModal] = useState({ open: false, client: "", context: "", action: "kp" as "kp" });

  useEffect(() => {
    api.clients.getAll().then((data) => {
      setClients(data as Client[]);
      setLoading(false);
    });
  }, []);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filtered = clients
    .filter((c) => {
      if (filterSegment !== "Все" && c.segment !== filterSegment) return false;
      if (filterRisk) {
        const [min, max] = filterRisk.replace("%", "").split("-").map(Number);
        if (c.risk_score < min || c.risk_score > max) return false;
      }
      return true;
    })
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

  const hasFilters = filterSegment !== "Все" || filterRisk !== "" || search !== "";
  const noResults = !loading && clients.length > 0 && filtered.length === 0;

  const clearFilters = () => {
    setFilterSegment("Все");
    setFilterRisk("");
    setSearch("");
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronDown className="w-4 h-4 text-gray-300" />;
    return sortDir === "asc" ? (
      <ChevronUp className="w-4 h-4 text-primary" />
    ) : (
      <ChevronDown className="w-4 h-4 text-primary" />
    );
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Клиенты</h1>
        <TableSkeleton rows={8} cols={6} />
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Клиенты</h1>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <EmptyState
            icon="📂"
            title="Нет данных"
            description="Загрузите CSV-файл с историей продаж."
            action={{ label: "Загрузить CSV", onClick: () => router.push("/dashboard/upload") }}
          />
        </div>
      </div>
    );
  }

  if (noResults) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Клиенты</h1>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <EmptyState
            icon="🔍"
            title="Ничего не найдено"
            description={`По запросу${search ? ` «${search}»` : ""} ничего не найдено. Попробуйте изменить поисковый запрос или сбросить фильтры.`}
            action={{ label: "Сбросить все фильтры", onClick: clearFilters }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Клиенты</h1>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text" placeholder="Поиск клиентов..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full lg:w-80 pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        <select
          value={filterSegment}
          onChange={(e) => setFilterSegment(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          {SEGMENTS.map((s) => <option key={s} value={s}>Сегмент: {s}</option>)}
        </select>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-3 h-3" />Сбросить
          </button>
        )}

        {filterRisk && (
          <span className="text-sm text-gray-400 bg-gray-100 px-2 py-1 rounded">Риск: {filterRisk}</span>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer" onClick={() => handleSort("name")}>
                  <div className="flex items-center gap-1">Клиент<SortIcon field="name" /></div>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer" onClick={() => handleSort("segment")}>
                  <div className="flex items-center gap-1">Сегмент<SortIcon field="segment" /></div>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer" onClick={() => handleSort("risk_score")}>
                  <div className="flex items-center gap-1">Риск<SortIcon field="risk_score" /></div>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer" onClick={() => handleSort("mrr")}>
                  <div className="flex items-center gap-1">Выручка<SortIcon field="mrr" /></div>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer" onClick={() => handleSort("health_score")}>
                  <div className="flex items-center gap-1">Здоровье<SortIcon field="health_score" /></div>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Активность</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr key={client.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <button
                      onClick={() => router.push(`/dashboard/clients/${client.id}`)}
                      className="text-sm font-medium text-primary hover:text-primary-light hover:underline text-left"
                    >
                      {client.name}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium text-white", segmentColors[client.segment])}>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/60" />{client.segment}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full", client.risk_score > 70 ? "bg-danger" : client.risk_score > 40 ? "bg-warning" : "bg-success")} style={{ width: `${client.risk_score}%` }} />
                      </div>
                      <span className="text-sm text-gray-600">{client.risk_score}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">{client.mrr}</td>
                  <td className="px-4 py-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: client.health_score >= 80 ? "#2E7D32" : client.health_score >= 50 ? "#F57C00" : "#C62828" }}>
                      {client.health_score}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{client.last_activity}</td>
                  <td className="px-4 py-3 relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === client.id ? null : client.id)}
                      className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {menuOpen === client.id && (
                      <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-200 z-50 py-1">
                        <button onClick={() => { router.push(`/dashboard/clients/${client.id}`); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <Eye className="w-4 h-4" />Открыть карточку
                        </button>
                        <button onClick={() => { setScriptModal({ open: true, client: client.name, context: `Риск оттока: ${client.risk_score}%` }); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <FileText className="w-4 h-4" />Сгенерировать скрипт
                        </button>
                        <button onClick={() => { setKpModal({ open: true, client: client.name, context: `Товары для ${client.name}`, action: "kp" }); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <Send className="w-4 h-4" />Отправить КП
                        </button>
                        <button onClick={() => { router.push(`/dashboard/clients/${client.id}`); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-500 hover:bg-gray-50">
                          <Plus className="w-4 h-4" />Добавить заметку
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-500">Показано {filtered.length} из {clients.length} клиентов</p>

      <ScriptModal
        isOpen={scriptModal.open}
        onClose={() => setScriptModal({ open: false, client: "", context: "" })}
        clientName={scriptModal.client}
        context={scriptModal.context}
      />
      <ActionModal
        isOpen={kpModal.open}
        onClose={() => setKpModal({ open: false, client: "", context: "", action: "kp" })}
        clientName={kpModal.client}
        context={kpModal.context}
        action="kp"
      />
    </div>
  );
}