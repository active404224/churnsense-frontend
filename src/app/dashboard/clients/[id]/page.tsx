"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ScriptModal } from "@/components/dashboard/script-modal";
import { ActionModal } from "@/components/dashboard/action-modal";
import { ArrowLeft, FileText, MoreHorizontal, TrendingDown, TrendingUp, Download, Plus, Archive, Send } from "lucide-react";
import { api } from "@/lib/api";
import { DetailSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

interface ClientDetail {
  id: string;
  name: string;
  segment: string;
  risk_score: number;
  health_score: number;
  health_trend: string;
  mrr: string;
  ltv: string;
  rfm: { r: number; f: number; m: number };
  reasons: string[];
  timeline: { date: string; type: string; description: string; tone: string }[];
}

function RfmBadge({ label, value, desc, detail }: { label: string; value: number; desc: string; detail: string }) {
  const [show, setShow] = useState(false);

  const getColor = (v: number) => v >= 4 ? "bg-success" : v >= 3 ? "bg-warning" : "bg-danger";

  return (
    <div className="relative text-center">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto cursor-help transition-transform hover:scale-110 ${getColor(value)}`}
      >
        {value}
      </div>
      <p className="text-sm font-semibold mt-2">{label}</p>
      <p className="text-xs text-gray-500">{desc}</p>
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg w-48 z-50 shadow-lg text-center leading-relaxed">
          {detail}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [scriptModal, setScriptModal] = useState({ open: false, client: "", context: "" });
  const [kpModal, setKpModal] = useState({ open: false, client: "", context: "", action: "kp" as "kp" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteModal, setNoteModal] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [timeline, setTimeline] = useState<any[]>([]);
  const [ignored, setIgnored] = useState(false);
  const [archiveConfirm, setArchiveConfirm] = useState(false);

  useEffect(() => {
    api.clients.getById(params.id as string).then((data) => {
      const c = data as ClientDetail;
      setClient(c);
      setTimeline(c.timeline || []);
      setLoading(false);
    });
  }, [params.id]);

  const addNote = () => {
    if (!noteText.trim()) return;
    setTimeline([{ date: new Date().toLocaleDateString("ru-RU"), type: "note", description: noteText, tone: "neutral" }, ...timeline]);
    setNoteText("");
    setNoteModal(false);
    showToast("success", "Заметка добавлена");
  };

  const handleExportPDF = () => {
    showToast("success", "PDF-отчёт скачивается...");
    setTimeout(() => alert("PDF exported (demo)"), 500);
  };

  const handleArchive = () => {
    setIgnored(true);
    setArchiveConfirm(false);
    setMenuOpen(false);
    showToast("success", "Клиент помечен как неактуальный");
  };

  if (loading) return <DetailSkeleton />;
  if (!client) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Клиент не найден</p></div>;

  const getToneColor = (tone: string) => tone === "positive" ? "bg-success" : tone === "negative" ? "bg-danger" : "bg-gray-300";
  const getToneBg = (tone: string) => tone === "positive" ? "bg-success/10 text-success" : tone === "negative" ? "bg-danger/10 text-danger" : "bg-gray-100 text-gray-600";
  const getTypeIcon = (type: string) => {
    switch (type) { case "purchase": return "📦"; case "call": return "📞"; case "email": return "✉️"; case "support": return "🆘"; case "note": return "📝"; default: return "•"; }
  };

  const ltvBase = parseInt(client.ltv.replace(/[^\d]/g, ""));
  const ltvUpside = Math.round(ltvBase * 0.25);

  const rfmDetails: Record<string, string> = {
    R: `Давность последней покупки: ${client.rfm.r === 5 ? "7 дней назад" : client.rfm.r === 4 ? "14 дней назад" : client.rfm.r === 3 ? "30 дней назад" : client.rfm.r === 2 ? "45 дней назад" : "60+ дней назад"}`,
    F: `Частота за 6 месяцев: ${client.rfm.f === 5 ? "8+ заказов" : client.rfm.f === 4 ? "6-7 заказов" : client.rfm.f === 3 ? "4-5 заказов" : client.rfm.f === 2 ? "2-3 заказа" : "1 заказ"}`,
    M: `Средний чек: ${client.rfm.m === 5 ? "40 000+ ₽" : client.rfm.m === 4 ? "25 000-40 000 ₽" : client.rfm.m === 3 ? "15 000-25 000 ₽" : client.rfm.m === 2 ? "5 000-15 000 ₽" : "До 5 000 ₽"}`,
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-gray-200 text-gray-500"><ArrowLeft className="w-5 h-5" /></button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
            <p className="text-sm text-gray-500">{client.segment} {ignored && <span className="text-gray-400 italic">— неактуален</span>}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
          <Button variant="primary" size="sm" onClick={() => setScriptModal({ open: true, client: client.name, context: client.reasons[0] })}>
            <FileText className="w-4 h-4 mr-1" />Скрипт
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setKpModal({ open: true, client: client.name, context: `Товары для ${client.name}`, action: "kp" })}>
            <Send className="w-4 h-4 mr-1" />Отправить КП
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)}><MoreHorizontal className="w-5 h-5" /></Button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-gray-200 z-50 py-1">
              <button onClick={() => { handleExportPDF(); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"><Download className="w-4 h-4" />Экспорт в PDF</button>
              <button onClick={() => { setNoteModal(true); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"><Plus className="w-4 h-4" />Добавить заметку</button>
              {!ignored && (
                <button onClick={() => { setArchiveConfirm(true); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-500 hover:bg-gray-50"><Archive className="w-4 h-4" />Пометить как неактуальный</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Archive confirm */}
      {archiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setArchiveConfirm(false)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-gray-900 font-medium mb-4">Пометить клиента как неактуального?</p>
            <p className="text-sm text-gray-500 mb-4">Система больше не будет напоминать об этом клиенте в этом месяце.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setArchiveConfirm(false)}>Отмена</Button>
              <Button variant="danger" size="sm" onClick={handleArchive}>Подтвердить</Button>
            </div>
          </div>
        </div>
      )}

      {/* Note modal */}
      {noteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setNoteModal(false)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 mb-3">Добавить заметку</h3>
            <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Текст заметки..." className="w-full h-24 p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 mb-3" />
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setNoteModal(false)}>Отмена</Button>
              <Button variant="primary" size="sm" onClick={addNote} disabled={!noteText.trim()}>Сохранить</Button>
            </div>
          </div>
        </div>
      )}

      {/* Health + RFM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-sm text-gray-500 uppercase mb-4">Индекс здоровья</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r="56" fill="none" stroke="#F5F5F5" strokeWidth="12" />
                <circle cx="64" cy="64" r="56" fill="none" stroke={client.health_score >= 80 ? "#2E7D32" : client.health_score >= 50 ? "#F57C00" : "#C62828"} strokeWidth="12" strokeDasharray={`${(client.health_score / 100) * 352} 352`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center"><span className="text-3xl font-bold">{client.health_score}</span></div>
            </div>
            <div>
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-medium ${client.health_trend.includes("-") ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}>
                {client.health_trend.includes("-") ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}{client.health_trend}
              </span>
              <p className="text-sm text-gray-500 mt-2">из 100</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-sm text-gray-500 uppercase mb-4">RFM-оценки</h3>
          <div className="flex justify-around">
            <RfmBadge label="R" value={client.rfm.r} desc="Давность" detail={rfmDetails.R} />
            <RfmBadge label="F" value={client.rfm.f} desc="Частота" detail={rfmDetails.F} />
            <RfmBadge label="M" value={client.rfm.m} desc="Сумма" detail={rfmDetails.M} />
          </div>
        </div>
      </div>

      {/* AI */}
      <div className="bg-warning/5 border border-warning/20 rounded-xl p-5 mb-6">
        <h3 className="font-semibold mb-2">Риск оттока: {client.risk_score}%</h3>
        <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
          {client.reasons.map((r, i) => <li key={i}>{r}</li>)}
        </ol>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Выручка", value: client.mrr },
          { label: "Прогноз LTV", value: `${ltvBase.toLocaleString()} ₽` },
          { label: "При удержании", value: `+${ltvUpside.toLocaleString()} ₽`, highlight: true },
          { label: "Сегмент", value: client.segment },
        ].map((m) => (
          <div key={m.label} className={`bg-white rounded-xl shadow-sm border p-4 ${m.highlight ? "border-success/30 bg-success/5" : ""}`}>
            <p className="text-xs text-gray-500 uppercase">{m.label}</p>
            <p className={`text-lg font-bold mt-1 ${m.highlight ? "text-success" : "text-gray-900"}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-sm text-gray-500 uppercase mb-4">История взаимодействий</h3>
        {timeline.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Нет данных о взаимодействиях</p>
        ) : (
          timeline.map((event, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full ${getToneColor(event.tone)}`} />
                {i < timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 flex-1" />}
              </div>
              <div className="pb-6">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-400">{event.date}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${getToneBg(event.tone)}`}>{event.tone === "positive" ? "👍" : event.tone === "negative" ? "👎" : "—"}</span>
                </div>
                <p className="text-sm text-gray-700">{getTypeIcon(event.type)} {event.description}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <ScriptModal isOpen={scriptModal.open} onClose={() => setScriptModal({ open: false, client: "", context: "" })} clientName={scriptModal.client} context={scriptModal.context} />
      <ActionModal isOpen={kpModal.open} onClose={() => setKpModal({ open: false, client: "", context: "", action: "kp" })} clientName={kpModal.client} context={kpModal.context} action="kp" />
    </div>
  );
}