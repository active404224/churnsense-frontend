import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Шапка */}
      <header className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-bold text-lg text-gray-900">ChurnSense</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-600 hover:text-gray-900">Возможности</a>
            <a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900">Тарифы</a>
            <a href="#about" className="text-sm text-gray-600 hover:text-gray-900">О продукте</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">Войти</Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light transition-colors"
            >
              Бесплатный аудит
            </Link>
          </div>
        </div>
      </header>

      {/* Главный экран */}
      <section className="py-20 px-4 text-center max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Ваши клиенты уходят молча. <br />
          <span className="text-primary">Мы слышим их шаги.</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-10">
          ИИ-ассистент, который находит скрытые потери и скрытые возможности в вашей клиентской базе.
          Для B2B-дистрибьюторов с базой от 200 контрагентов.
        </p>
        <Link
          href="/register"
          className="inline-flex px-8 py-4 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary-light transition-colors shadow-lg shadow-primary/20"
        >
          Провести бесплатный RFM-аудит
        </Link>
      </section>

      {/* Карточки ценности */}
      <section id="features" className="py-16 px-4 bg-neutral">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: "🛡️",
              title: "Верните уходящих",
              desc: "ИИ замечает снижение частоты закупок и негатив в переписке раньше, чем менеджер.",
            },
            {
              icon: "🚀",
              title: "Превратите неликвид в деньги",
              desc: "Система знает, кому из ваших клиентов пора докупить расходники.",
            },
            {
              icon: "🔬",
              title: "Поймите, почему уходят",
              desc: "Диагност вскрывает системные проблемы бизнеса на реальных данных.",
            },
          ].map((card) => (
            <div key={card.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
              <span className="text-4xl block mb-4">{card.icon}</span>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{card.title}</h3>
              <p className="text-gray-500">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Возможности */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Возможности</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { title: "RFM-сегментация", desc: "Автоматическое распределение клиентов на Чемпионов, Лояльных, Спящих и Зону риска на основе давности, частоты и суммы покупок." },
            { title: "Anti-Churn Action List", desc: "Готовый список дел на сегодня: кому позвонить, кому написать, кого возвращать срочно. С приоритетами и скриптами." },
            { title: "Smart Cross-Sell", desc: "ИИ сопоставляет складские остатки с потребностями клиентов и подсказывает, кому что предложить." },
            { title: "Диагност продукта", desc: "Анализ системных причин оттока: цена, сервис, качество, конкуренты. Воронка удержания и тепловая карта." },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Тарифы */}
      <section id="pricing" className="py-16 px-4 bg-neutral">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Тарифы</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { name: "Free", price: "0 ₽", clients: "До 100", features: ["RFM-сегментация", "Action List (5 строк)", "Загрузка CSV"], cta: "Попробовать бесплатно", href: "/register" },
            { name: "Lite", price: "2 990 ₽/мес", clients: "До 500", features: ["Всё из Free", "Action List полностью", "10 скриптов/мес"], cta: "Выбрать Lite", href: "/checkout?plan=lite", highlighted: true },
            { name: "Pro", price: "4 990 ₽/мес", clients: "До 5 000", features: ["Всё из Lite", "Smart Cross-Sell", "Диагност", "Безлимит скриптов"], cta: "Выбрать Pro", href: "/checkout?plan=pro" },
            { name: "Enterprise", price: "Кастом", clients: "5 000+", features: ["Всё из Pro", "White Label", "API", "On-premise"], cta: "Связаться", href: "mailto:support@churnsense.ru" },
          ].map((plan) => (
            <div key={plan.name} className={`bg-white rounded-2xl p-6 border-2 relative ${plan.highlighted ? "border-primary shadow-lg shadow-primary/10" : "border-gray-200"}`}>
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-white text-xs font-bold rounded-full">Рекомендуем</span>
              )}
              <h3 className="font-bold text-lg text-gray-900">{plan.name}</h3>
              <p className="text-2xl font-bold text-gray-900 mt-2">{plan.price}</p>
              <p className="text-sm text-gray-500">{plan.clients} клиентов</p>
              <ul className="mt-4 space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`block w-full text-center py-2.5 rounded-lg font-medium text-sm transition-colors ${plan.highlighted ? "bg-primary text-white hover:bg-primary-light" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Социальное доказательство */}
      <section className="py-12 px-4 text-center max-w-4xl mx-auto">
        <p className="text-sm text-gray-400 mb-6">Уже используют:</p>
        <div className="flex items-center justify-center gap-12 flex-wrap">
          {["СтройМир Групп", "АгроСнаб", "ЭлектроВек", "ТехПром"].map((name) => (
            <span key={name} className="text-gray-300 font-bold text-lg">{name}</span>
          ))}
        </div>
      </section>

      {/* Футер */}
      <footer id="about" className="border-t border-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">C</span>
            </div>
            <span className="text-sm text-gray-400">© 2026 ChurnSense</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Политика конфиденциальности</a>
            <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Оферта</a>
            <a href="mailto:support@churnsense.ru" className="text-xs text-gray-400 hover:text-gray-600">support@churnsense.ru</a>
          </div>
        </div>
      </footer>
    </div>
  );
}