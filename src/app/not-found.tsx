import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral p-4">
      <div className="text-center">
        <span className="text-6xl mb-6 block">404</span>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Страница не найдена</h1>
        <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
          Возможно, она была удалена или вы перешли по неверной ссылке.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-light transition-colors"
        >
          Вернуться на дашборд
        </Link>
      </div>
    </div>
  );
}