"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Building2, Users, CreditCard, Database, User, Shield, X, Mail } from "lucide-react";

const tabs = [
  { id: "profile", label: "Мой профиль", icon: User },
  { id: "company", label: "Профиль компании", icon: Building2 },
  { id: "users", label: "Пользователи", icon: Users },
  { id: "billing", label: "Тариф и оплата", icon: CreditCard },
  { id: "data", label: "Данные", icon: Database },
  { id: "security", label: "Безопасность", icon: Shield },
];

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const { showToast } = useToast();

  // Модалка приглашения
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("manager");

  // Модалка удаления компании
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const COMPANY_NAME = "Демо Компания";

  const handleSave = (what: string) => showToast("success", `${what} сохранены`);

  const handleInvite = () => {
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) {
      showToast("error", "Введите корректный email");
      return;
    }
    showToast("success", `Приглашение отправлено на ${inviteEmail}`);
    setInviteOpen(false);
    setInviteEmail("");
  };

  const handleDelete = () => {
    if (deleteConfirm !== COMPANY_NAME) return;
    showToast("success", "Компания удалена (демо)");
    setDeleteOpen(false);
    setDeleteConfirm("");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Настройки</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tabs */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="space-y-0.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id ? "bg-primary text-white" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <tab.icon className="w-4 h-4" />{tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Мой профиль */}
          {activeTab === "profile" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Личные данные</h2>
              <div className="space-y-4 max-w-md">
                <Input label="Имя" defaultValue="Демо" />
                <Input label="Фамилия" defaultValue="Пользователь" />
                <Input label="Email" type="email" defaultValue="demo@churnsense.ru" />
                <Input label="Телефон" type="tel" defaultValue="+7 (999) 123-45-67" />
                <Button variant="primary" onClick={() => handleSave("Личные данные")}>Сохранить изменения</Button>
              </div>
            </div>
          )}

          {/* Профиль компании */}
          {activeTab === "company" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Профиль компании</h2>
              <div className="space-y-4 max-w-md">
                <Input label="Название компании" defaultValue={COMPANY_NAME} />
                <Input label="ИНН" defaultValue="7700000000" />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Отрасль</label>
                  <select className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option>Дистрибуция продуктов питания</option>
                    <option selected>Стройматериалы</option>
                    <option>Автозапчасти</option>
                    <option>Промышленное оборудование</option>
                    <option>Другое</option>
                  </select>
                </div>
                <Button variant="primary" onClick={() => handleSave("Данные компании")}>Сохранить изменения</Button>
              </div>
            </div>
          )}

          {/* Пользователи */}
          {activeTab === "users" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Пользователи</h2>
              <div className="overflow-x-auto mb-4">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase">Роль</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase">Статус</th>
                      <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 uppercase"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-50">
                      <td className="px-3 py-3 text-sm text-gray-900">demo@churnsense.ru</td>
                      <td className="px-3 py-3 text-sm"><span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">Владелец</span></td>
                      <td className="px-3 py-3"><span className="inline-flex items-center gap-1 text-xs text-success"><span className="w-1.5 h-1.5 rounded-full bg-success" />Активен</span></td>
                      <td className="px-3 py-3"><Button variant="ghost" size="sm" onClick={() => showToast("success", "Нельзя удалить владельца")}>Удалить</Button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>Пригласить пользователя</Button>
            </div>
          )}

          {/* Тариф */}
          {activeTab === "billing" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Тариф и оплата</h2>
              <div className="p-4 rounded-lg bg-neutral mb-4 max-w-md">
                <p className="text-sm text-gray-500">Текущий тариф</p>
                <p className="text-xl font-bold text-gray-900">Free</p>
                <p className="text-sm text-gray-500 mt-1">До 100 клиентов</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">История платежей</h3>
                <table className="w-full max-w-md"><thead><tr className="border-b border-gray-100"><th className="text-left px-2 py-2 text-xs text-gray-400">Дата</th><th className="text-left px-2 py-2 text-xs text-gray-400">Сумма</th><th className="text-left px-2 py-2 text-xs text-gray-400">Статус</th></tr></thead><tbody><tr><td colSpan={3} className="px-2 py-4 text-sm text-gray-400 text-center">Платежей пока нет</td></tr></tbody></table>
              </div>
              <Button variant="primary" onClick={() => router.push("/checkout?plan=pro")}>Сменить тариф</Button>
            </div>
          )}

          {/* Данные */}
          {activeTab === "data" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Данные</h2>
              <div className="space-y-3 text-sm text-gray-600 mb-4 max-w-md">
                <div className="flex justify-between"><span>Последняя загрузка:</span><span className="font-medium">Никогда</span></div>
                <div className="flex justify-between"><span>Клиентов в базе:</span><span className="font-medium">0</span></div>
                <div className="flex justify-between"><span>Складских остатков:</span><span className="font-medium">Не загружено</span></div>
              </div>
              <div className="flex gap-3">
                <Button variant="primary" onClick={() => router.push("/dashboard/upload")}>Загрузить CSV</Button>
                <Button variant="secondary" onClick={() => router.push("/dashboard/upload")}>Скачать шаблон</Button>
              </div>
            </div>
          )}

          {/* Безопасность */}
          {activeTab === "security" && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Безопасность</h2>
              <div className="space-y-6 max-w-md">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Смена пароля</h3>
                  <div className="space-y-3">
                    <Input label="Текущий пароль" type="password" placeholder="••••••••" />
                    <Input label="Новый пароль" type="password" placeholder="Минимум 8 символов" />
                    <Input label="Повторите новый пароль" type="password" placeholder="••••••••" />
                    <Button variant="primary" onClick={() => handleSave("Пароль изменён")}>Сменить пароль</Button>
                  </div>
                </div>
                <hr className="border-gray-100" />
                <div>
                  <h3 className="text-sm font-medium text-red-600 mb-3">Удаление компании</h3>
                  <p className="text-sm text-gray-500 mb-3">Удаление компании необратимо. Все данные клиентов, рекомендации и отчёты будут удалены без возможности восстановления.</p>
                  <Button variant="danger" onClick={() => setDeleteOpen(true)}>Удалить компанию</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Модалка приглашения */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setInviteOpen(false)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Пригласить пользователя</h3>
              <button onClick={() => setInviteOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <Input label="Email" type="email" placeholder="colleague@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Роль</label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="admin">Администратор</option>
                  <option value="manager">Менеджер</option>
                  <option value="viewer">Наблюдатель</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>Отмена</Button>
                <Button variant="primary" size="sm" onClick={handleInvite}><Mail className="w-4 h-4 mr-1" />Отправить</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модалка удаления */}
      {deleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setDeleteOpen(false)}>
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 mb-2">Удаление компании</h3>
            <p className="text-sm text-gray-500 mb-4">Это действие необратимо. Все данные будут удалены.</p>
            <p className="text-sm text-gray-600 mb-3">Введите название компании для подтверждения: <strong>{COMPANY_NAME}</strong></p>
            <Input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder={COMPANY_NAME} />
            <div className="flex gap-2 justify-end mt-4">
              <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(false)}>Отмена</Button>
              <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleteConfirm !== COMPANY_NAME}>Удалить</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}