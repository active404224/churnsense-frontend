"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Mail, Phone, MessageCircle, X, CheckCircle, Clock, Ban, Play, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Campaign {
  id: string;
  client: string;
  type: "email" | "call" | "whatsapp";
  channel: string;
  status: "active" | "paused" | "completed";
  scheduled: string;
  sent: number;
  total: number;
  subject: string;
}

const mockCampaigns: Campaign[] = [
  { id: "1", client: "ООО «Ромашка»", type: "email", channel: "Авто-рассылка", status: "active", scheduled: "Каждый день 10:00", sent: 2, total: 3, subject: "Реактивация: Спецпредложение" },
  { id: "2", client: "ООО «БазаСтрой»", type: "email", channel: "Авто-рассылка", status: "completed", scheduled: "Пн, Ср, Пт 14:00", sent: 3, total: 3, subject: "Возврат клиента: Скидка 15%" },
  { id: "3", client: "АО «ТехПром»", type: "whatsapp", channel: "Ручная", status: "paused", scheduled: "Чт 11:00", sent: 1, total: 2, subject: "Персональное предложение" },
];

const typeIcons: Record<string, React.ReactNode> = {
  email: <Mail className="w-4 h-4" />,
  call: <Phone className="w-4 h-4" />,
  whatsapp: <MessageCircle className="w-4 h-4" />,
};

const statusConfig: Record<string, { bg: string; text: string; icon: React.ReactNode; label: string }> = {
  active: { bg: "bg-success/10", text: "text-success", icon: <Play className="w-3 h-3" />, label: "Активна" },
  paused: { bg: "bg-warning/10", text: "text-warning", icon: <Clock className="w-3 h-3" />, label: "На паузе" },
  completed: { bg: "bg-gray-100", text: "text-gray-500", icon: <CheckCircle className="w-3 h-3" />, label: "Завершена" },
};

export default function CampaignsPage() {
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockCampaigns);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ client: "", type: "email", subject: "", channels: "3", interval: "24" });

  const handlePause = (id: string) => {
    setCampaigns(campaigns.map((c) => c.id === id ? { ...c, status: c.status === "active" ? "paused" : "active" } : c));
    showToast("success", "Статус рассылки изменён");
  };

  const handleCancel = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
    showToast("success", "Рассылка отменена");
  };

  const handleCreate = () => {
    if (!newForm.client.trim() || !newForm.subject.trim()) {
      showToast("error", "Заполните обязательные поля");
      return;
    }
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      client: newForm.client,
      type: newForm.type as any,
      channel: "Авто-рассылка",
      status: "active",
      scheduled: `Каждые ${newForm.interval} ч`,
      sent: 0,
      total: parseInt(newForm.channels),
      subject: newForm.subject,
    };
    setCampaigns([newCampaign, ...campaigns]);
    setShowNew(false);
    setNewForm({ client: "", type: "email", subject: "", channels: "3", interval: "24" });
    showToast("success", "Рассылка создана");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Рассылки</h1>
          <p className="text-sm text-gray-500 mt-1">Управление автоматическими и ручными рассылками</p>
        </div>
        <Button variant="primary" onClick={() => setShowNew(true)}>
          <Plus className="w-4 h-4 mr-1" />Новая рассылка
        </Button>
      </div>

      {/* Новая рассылка */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowNew(false)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Новая рассылка</h3>
              <button onClick={() => setShowNew(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Клиент</label>
                <input value={newForm.client} onChange={(e) => setNewForm({ ...newForm, client: e.target.value })} placeholder="Название компании" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Тип</label>
                <select value={newForm.type} onChange={(e) => setNewForm({ ...newForm, type: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="call">Звонок</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Тема / Заголовок</label>
                <input value={newForm.subject} onChange={(e) => setNewForm({ ...newForm, subject: e.target.value })} placeholder="Тема письма" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Писем в цепочке</label>
                  <select value={newForm.channels} onChange={(e) => setNewForm({ ...newForm, channels: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                    {[1, 2, 3, 5, 7].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Интервал (часов)</label>
                  <select value={newForm.interval} onChange={(e) => setNewForm({ ...newForm, interval: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                    {[6, 12, 24, 48, 72].map((n) => <option key={n} value={n}>{n} ч</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="ghost" size="sm" onClick={() => setShowNew(false)}>Отмена</Button>
                <Button variant="primary" size="sm" onClick={handleCreate}>Создать</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Таблица рассылок */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Клиент</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Тип</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Тема</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Статус</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">График</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Прогресс</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">Нет активных рассылок. Создайте первую!</td></tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{c.client}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 text-sm text-gray-600">{typeIcons[c.type]}{c.channel}</span></td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{c.subject}</td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", statusConfig[c.status].bg, statusConfig[c.status].text)}>
                        {statusConfig[c.status].icon}{statusConfig[c.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{c.scheduled}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{c.sent}/{c.total}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {c.status !== "completed" && (
                          <button onClick={() => handlePause(c.id)} className="p-1.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600" title={c.status === "active" ? "Пауза" : "Продолжить"}>
                            {c.status === "active" ? <Clock className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                        )}
                        <button onClick={() => handleCancel(c.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-danger" title="Отменить">
                          <Ban className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}