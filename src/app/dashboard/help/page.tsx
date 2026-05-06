import Link from "next/link";

export default function HelpPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Помощь</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: "Как загрузить CSV", desc: "Скачайте шаблон на странице загрузки, заполните данные клиентов и загрузите обратно. Принимаются файлы до 50 МБ." },
          { title: "Что такое RFM", desc: "Recency — давность последней покупки. Frequency — частота заказов. Monetary — сумма покупок. Клиенты получают баллы 1-5 по каждому параметру." },
          { title: "Как работает Action List", desc: "ИИ анализирует поведение клиентов и формирует список задач на сегодня с приоритетами. Зелёный — фоновые, жёлтый — средние, красный — срочные." },
          { title: "Smart Cross-Sell", desc: "Загрузите складские остатки, и ИИ найдёт клиентов, которым нужен именно этот товар. На основе частоты покупок и паттернов потребления." },
          { title: "Генерация скриптов", desc: "Выберите тип (звонок/email/WhatsApp) и тональность — ИИ напишет персонализированный текст для работы с конкретным клиентом." },
          { title: "Контакты поддержки", desc: "Email: support@churnsense.ru. Время ответа: до 24 часов в будние дни." },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
            <p className="text-sm text-gray-500">{item.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link href="/dashboard" className="text-sm text-primary hover:underline">
          Вернуться на дашборд
        </Link>
      </div>
    </div>
  );
}