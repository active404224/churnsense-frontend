const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ====== MOCK DATA ======
// Когда бэкенд будет готов, просто удали этот блок
// и раскомментируй реальные запросы

const MOCK_DELAY = 400;

const mockKpis = {
  total_clients: 487,
  at_risk: 47,
  retention_rate: 93.1,
  mrr_at_risk: "4,2 млн ₽",
};

const mockClientsList = [
  { id: "1", name: "ООО «СтальПром»", segment: "Чемпион", risk_score: 12, mrr: "420 000 ₽", health_score: 85, tenure_months: 24, last_activity: "2 дня назад" },
  { id: "2", name: "ИП Иванов А.А.", segment: "Лояльный", risk_score: 45, mrr: "180 000 ₽", health_score: 62, tenure_months: 18, last_activity: "7 дней назад" },
  { id: "3", name: "ООО «Ромашка»", segment: "Новый", risk_score: 78, mrr: "55 000 ₽", health_score: 30, tenure_months: 3, last_activity: "30 дней назад" },
  { id: "4", name: "ГК «СтройМир»", segment: "Чемпион", risk_score: 8, mrr: "890 000 ₽", health_score: 92, tenure_months: 36, last_activity: "вчера" },
  { id: "5", name: "ООО «ЭлектроВек»", segment: "Спящий", risk_score: 67, mrr: "210 000 ₽", health_score: 45, tenure_months: 12, last_activity: "45 дней назад" },
  { id: "6", name: "ООО «АгроСнаб»", segment: "Лояльный", risk_score: 32, mrr: "340 000 ₽", health_score: 71, tenure_months: 15, last_activity: "3 дня назад" },
  { id: "7", name: "АО «ТехПром»", segment: "Зона риска", risk_score: 91, mrr: "95 000 ₽", health_score: 22, tenure_months: 8, last_activity: "60 дней назад" },
  { id: "8", name: "ООО «БазаСтрой»", segment: "Спящий", risk_score: 55, mrr: "150 000 ₽", health_score: 50, tenure_months: 10, last_activity: "21 день назад" },
];

const mockClientDetail: Record<string, any> = {
  "1": {
    id: "1", name: "ООО «СтальПром»", segment: "Чемпион", risk_score: 87, health_score: 62,
    health_trend: "-12 за месяц", mrr: "420 000 ₽", ltv: "4 800 000 ₽",
    rfm: { r: 2, f: 5, m: 5 },
    reasons: [
      "Снижение частоты закупок на 40% за 2 месяца",
      "Средний чек упал с 45 000 ₽ до 20 000 ₽",
      "В переписке 3 раза упоминался конкурент «Ромашка»",
    ],
    timeline: [
      { date: "28.04.2026", type: "purchase", description: "Покупка 85 000 ₽ (SKU: Фреза D12-300)", tone: "neutral" },
      { date: "15.04.2026", type: "call", description: "Звонок 12 мин — обсуждали задержки поставок", tone: "negative" },
      { date: "01.04.2026", type: "email", description: "Письмо: запрос скидки на объём", tone: "neutral" },
      { date: "20.03.2026", type: "support", description: "Обращение №452 — решено", tone: "neutral" },
      { date: "10.03.2026", type: "purchase", description: "Покупка 120 000 ₽ (SKU: Кабель КГ-500)", tone: "neutral" },
      { date: "28.02.2026", type: "call", description: "Звонок 8 мин — позитивный, планы по расширению", tone: "positive" },
    ],
  },
};

const mockActions = [
  { id: "1", client: "ООО «СтальПром»", segment: "Чемпион", priority: "high", signal: "Recency упала: 45 дней без покупок (было каждые 2 недели)", recommendation: "Срочный звонок с персональной скидкой 10%", action_type: "call" },
  { id: "2", client: "АО «ТехПром»", segment: "Зона риска", priority: "high", signal: "Средний чек упал с 45 тыс до 20 тыс за 2 мес. В переписке упоминался конкурент", recommendation: "Звонок с выявлением причин. Предложить новинку", action_type: "call" },
  { id: "3", client: "ИП Иванов А.А.", segment: "Лояльный", priority: "medium", signal: "Частота заказов снизилась на 30% за 3 месяца", recommendation: "Отправить персонализированное КП на сопутствующие товары", action_type: "email" },
  { id: "4", client: "ООО «ЭлектроВек»", segment: "Спящий", priority: "medium", signal: "Нет ответа на последние 3 письма. Обращение в поддержку не закрыто", recommendation: "Звонок для решения проблемы с поддержкой", action_type: "call" },
  { id: "5", client: "ООО «Ромашка»", segment: "Новый", priority: "low", signal: "Не открывает счета и не отвечает 30 дней", recommendation: "Авто-цепочка реактивации (3 письма)", action_type: "auto" },
  { id: "6", client: "ООО «БазаСтрой»", segment: "Спящий", priority: "low", signal: "Последняя покупка 60 дней назад. До этого — регулярный покупатель", recommendation: "Авто-письмо с реактивацией и спецпредложением", action_type: "auto" },
];

// ====== API OBJECT ======

export const api = {
  // Авторизация
  auth: {
    login: async (email: string, password: string) => {
      // MOCK
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return { access_token: "mock_token", token_type: "bearer" };
      // REAL:
      // return apiFetch<{ access_token: string; token_type: string }>("/auth/login", {
      //   method: "POST",
      //   body: JSON.stringify({ username: email, password }),
      // });
    },
  },

  // Дашборд
  dashboard: {
    getKpis: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return mockKpis;
    },
    getChurnTrend: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return [
        { month: "Окт", rate: 4.8 },
        { month: "Ноя", rate: 5.1 },
        { month: "Дек", rate: 5.9 },
        { month: "Янв", rate: 6.3 },
        { month: "Фев", rate: 7.1 },
        { month: "Мар", rate: 6.8 },
      ];
    },
    getRiskFactors: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return [
        { factor: "Цена", value: 34 },
        { factor: "Сервис", value: 28 },
        { factor: "Качество", value: 18 },
        { factor: "Конкуренты", value: 14 },
        { factor: "Неизвестно", value: 6 },
      ];
    },
    getRfmSegments: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return [
        { name: "Чемпионы", value: 94, color: "#2E7D32" },
        { name: "Лояльные", value: 234, color: "#1565C0" },
        { name: "Спящие", value: 112, color: "#9E9E9E" },
        { name: "Зона риска", value: 47, color: "#C62828" },
      ];
    },
    getCrossSell: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return [
        { priority: "high", client: "ООО «СтальПром»", segment: "Чемпион", stock: "Фреза D12 (300 шт)", signal: "Прогноз: закончится через 7 дней", action: "Сформировать КП" },
        { priority: "medium", client: "ИП Иванов А.А.", segment: "Лояльный", stock: "Бумага А3 (50 пачек)", signal: "60% клиентов докупают через 2 мес", action: "Напомнить" },
        { priority: "low", client: "ООО «Ромашка»", segment: "Новый", stock: "Кабель КГ (500 м)", signal: "20% берут в комплекте", action: "Авто-рассылка" },
      ];
    },
  },

  // Клиенты
  clients: {
    getAll: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return mockClientsList;
    },
    getById: async (id: string) => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return mockClientDetail[id] || null;
    },
  },

  // Action List
  actions: {
    getAll: async () => {
      await new Promise((r) => setTimeout(r, MOCK_DELAY));
      return mockActions;
    },
  },
};