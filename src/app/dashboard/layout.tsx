"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, ListChecks, Settings, LogOut, Menu, X,
  ChevronDown, Microscope, Bell, Upload, HelpCircle, Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatBot } from "@/components/dashboard/chat-bot";

const navigation = [
  { name: "Дашборд", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
  { name: "Клиенты", href: "/dashboard/clients", icon: Users, match: "/dashboard/clients" },
  { name: "Action List", href: "/dashboard/actions", icon: ListChecks, match: "/dashboard/actions" },
  { name: "Диагност", href: "/dashboard/diagnostics", icon: Microscope, match: "/dashboard/diagnostics" },
  { name: "Рассылки", href: "/dashboard/campaigns", icon: Send, match: "/dashboard/campaigns" },
  { name: "Загрузка данных", href: "/dashboard/upload", icon: Upload, match: "/dashboard/upload" },
  { name: "Помощь", href: "/dashboard/help", icon: HelpCircle, match: "/dashboard/help" },
  { name: "Настройки", href: "/dashboard/settings", icon: Settings, match: "/dashboard/settings" },
];

const mockNotifications = [
  { id: 1, icon: "🛡️", text: "Новый клиент в зоне риска: ООО «СтальПром»", time: "2 часа назад", unread: true },
  { id: 2, icon: "🚀", text: "Найдена возможность кросс-сейла: Фреза D12 для ИП Иванов", time: "5 часов назад", unread: true },
  { id: 3, icon: "📊", text: "Еженедельный отчёт готов", time: "1 день назад", unread: false },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const baseTitle = "ChurnSense — Дашборд";
    document.title = unreadCount > 0 ? `(${unreadCount}) 🔔 ${baseTitle}` : baseTitle;
  }, [unreadCount]);

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  const isActive = (item: typeof navigation[0]) => {
    if (item.href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(item.match);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-64 bg-primary text-white flex flex-col transition-transform",
            "lg:relative lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center justify-between h-16 px-4 border-b border-primary-light">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                <span className="text-primary font-bold text-sm">C</span>
              </div>
              <span className="font-bold text-lg">ChurnSense</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/80 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    active ? "bg-primary-light text-white" : "text-white/70 hover:bg-primary-light/50 hover:text-white"
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-primary-light">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-sm font-medium">Д</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Демо Пользователь</p>
                <p className="text-xs text-white/60 truncate">demo@churnsense.ru</p>
              </div>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 hover:text-gray-900">
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 ml-auto">
              <Link
                href="/dashboard/upload"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light transition-colors"
              >
                <Upload className="w-4 h-4" />Загрузить данные
              </Link>

              <div className="relative">
                <button
                  onClick={() => { setNotificationsOpen(!notificationsOpen); setUserMenuOpen(false); }}
                  className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
                    <div className="flex items-center justify-between p-4 border-b border-gray-100">
                      <h3 className="font-semibold text-gray-900 text-sm">Уведомления</h3>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-primary hover:underline">Прочитать все</button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${n.unread ? "bg-primary/5" : ""}`}>
                          <div className="flex items-start gap-2">
                            <span className="text-base mt-0.5">{n.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-900">{n.text}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                            </div>
                            {n.unread && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => { setUserMenuOpen(!userMenuOpen); setNotificationsOpen(false); }}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 p-1.5 rounded-lg hover:bg-gray-100"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">Д</div>
                  <span className="hidden sm:inline">Демо</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50 py-1">
                    <Link href="/dashboard/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Настройки</Link>
                    <Link href="/dashboard/help" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <HelpCircle className="w-4 h-4" />Помощь
                    </Link>
                    <hr className="my-1" />
                    <button onClick={() => router.push("/login")} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-danger hover:bg-gray-50">
                      <LogOut className="w-4 h-4" />Выйти
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 lg:p-6 bg-neutral overflow-y-auto">
            {children}
          </main>
        </div>

        {(notificationsOpen || userMenuOpen) && (
          <div className="fixed inset-0 z-40" onClick={() => { setNotificationsOpen(false); setUserMenuOpen(false); }} />
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 px-4 lg:px-6 py-3 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-4">
          <span>© 2026 ChurnSense</span>
          <a href="#" className="hover:text-gray-600">Политика конфиденциальности</a>
          <a href="#" className="hover:text-gray-600">Оферта</a>
        </div>
        <a href="mailto:support@churnsense.ru" className="hover:text-gray-600">support@churnsense.ru</a>
      </footer>

      {/* AI ChatBot */}
      <ChatBot />
    </div>
  );
}