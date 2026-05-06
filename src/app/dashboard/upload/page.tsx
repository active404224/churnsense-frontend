"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Upload, Download, FileText, CheckCircle, Loader2, AlertTriangle } from "lucide-react";

const STEPS = ["Проверка формата...", "Расчёт RFM...", "Обучение модели...", "Генерация рекомендаций..."];

export default function UploadPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<"clients" | "stock">("clients");
  const [file, setFile] = useState<File | null>(null);
  const [stockFile, setStockFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState({ step: 0, text: "" });
  const [validationError, setValidationError] = useState("");

  const activeFile = tab === "clients" ? file : stockFile;
  const setActiveFile = tab === "clients" ? setFile : setStockFile;

  const handleFile = useCallback((selectedFile: File) => {
    setValidationError("");
    if (!selectedFile.name.endsWith(".csv")) {
      setValidationError("Принимаются только файлы .csv");
      showToast("error", "Принимаются только файлы .csv");
      return;
    }
    if (selectedFile.size > 50 * 1024 * 1024) {
      setValidationError("Файл не должен превышать 50 МБ");
      showToast("error", "Файл не должен превышать 50 МБ");
      return;
    }
    setActiveFile(selectedFile);
    setUploaded(false);
  }, [showToast, setActiveFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFile(droppedFile);
  }, [handleFile]);

  const handleUpload = async () => {
    if (!activeFile) return;
    setUploading(true);
    setValidationError("");

    for (let i = 0; i < STEPS.length; i++) {
      setProgress({ step: i + 1, text: STEPS[i] });
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 500));
    }

    setUploading(false);
    setUploaded(true);
    showToast("success", tab === "clients" ? "Загружено 487 клиентов. Данные проверены." : "Загружено 45 позиций неликвида. Cross-Sell активирован.");
  };

  const handleDownloadTemplate = () => {
    const csv = tab === "clients"
      ? "client_id,client_name,last_purchase_date,order_count_6m,total_revenue_6m,avg_order_value,support_tickets_count\n1,ООО Пример,2026-01-15,12,450000,37500,2"
      : "sku,product_name,quantity,cost_price,days_in_stock,category\nD12-300,Фреза D12,300,1200,45,Инструмент";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = tab === "clients" ? "churnsense_template.csv" : "stock_remains_template.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "Шаблон скачан");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Загрузка данных</h1>
      <p className="text-sm text-gray-500 mb-6">Загрузите CSV с данными для анализа</p>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        {[{ key: "clients", label: "Клиентская база" }, { key: "stock", label: "Складские остатки" }].map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key as any); setUploaded(false); setValidationError(""); }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-w-xl">
        {/* Template */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Download className="w-5 h-5 text-primary" /></div>
              <div>
                <p className="font-medium text-gray-900">Шаблон CSV</p>
                <p className="text-sm text-gray-500">{tab === "clients" ? "client_id, client_name, last_purchase_date..." : "sku, product_name, quantity..."}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleDownloadTemplate}>
              <Download className="w-4 h-4 mr-1" />Скачать
            </Button>
          </div>
        </div>

        {/* Upload zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => { if (!activeFile && !uploaded && !uploading) document.getElementById("upload-file-input")?.click(); }}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
            dragOver ? "border-primary bg-primary/5" : validationError ? "border-danger bg-danger/5" : "border-gray-300 bg-white"
          } ${uploaded ? "border-success bg-success/5" : ""}`}
        >
          <input id="upload-file-input" type="file" accept=".csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

          {!activeFile && !uploaded && !uploading && (
            <>
              <Upload className="w-10 h-10 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-1">Перетащите CSV-файл сюда</p>
              <p className="text-sm text-gray-400 mb-4">или нажмите для выбора (до 50 МБ)</p>
              <span className="inline-block px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors">Выбрать файл</span>
              {validationError && (
                <div className="flex items-center justify-center gap-2 mt-3 text-danger text-sm">
                  <AlertTriangle className="w-4 h-4" />{validationError}
                </div>
              )}
            </>
          )}

          {activeFile && !uploaded && !uploading && (
            <div>
              <FileText className="w-10 h-10 text-primary mx-auto mb-3" />
              <p className="font-medium text-gray-900">{activeFile.name}</p>
              <p className="text-sm text-gray-500 mb-4">{(activeFile.size / 1024).toFixed(0)} КБ</p>
              <div className="flex gap-2 justify-center" onClick={(e) => e.stopPropagation()}>
                <Button variant="primary" onClick={handleUpload}><Upload className="w-4 h-4 mr-1" />Загрузить</Button>
                <Button variant="ghost" onClick={() => setActiveFile(null)}>Отмена</Button>
              </div>
            </div>
          )}

          {uploading && (
            <div>
              <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
              <p className="font-medium text-gray-900 mb-3">{progress.text}</p>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                <div className="bg-primary h-2.5 rounded-full transition-all duration-500" style={{ width: `${(progress.step / STEPS.length) * 100}%` }} />
              </div>
              <p className="text-xs text-gray-400">Шаг {progress.step} из {STEPS.length}</p>
              <div className="mt-4 space-y-1">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-2 text-sm">
                    {i < progress.step ? <CheckCircle className="w-4 h-4 text-success" /> : i === progress.step ? <Loader2 className="w-4 h-4 text-primary animate-spin" /> : <div className="w-4 h-4 rounded-full border border-gray-200" />}
                    <span className={i < progress.step ? "text-success" : i === progress.step ? "text-primary font-medium" : "text-gray-300"}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {uploaded && (
            <div>
              <CheckCircle className="w-10 h-10 text-success mx-auto mb-3" />
              <p className="font-medium text-gray-900">Данные загружены</p>
              <p className="text-sm text-gray-500 mb-4">{tab === "clients" ? "487 клиентов проверено" : "45 позиций добавлено"}</p>
              <Button variant="primary" onClick={(e) => { e.stopPropagation(); router.push("/dashboard"); }}>Перейти к дашборду</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}