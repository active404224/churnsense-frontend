import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChurnSense — Anti-Churn Analytics",
  description: "ИИ-командный центр для B2B-дистрибьюторов. Находит клиентов, которые молча уходят, и даёт готовый скрипт для их возврата.",
  keywords: "churnsense, anti-churn, rfm, b2b, дистрибуция, отток клиентов, удержание",
  openGraph: {
    title: "ChurnSense — Anti-Churn Analytics",
    description: "Ваши клиенты уходят молча. Мы слышим их шаги.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}