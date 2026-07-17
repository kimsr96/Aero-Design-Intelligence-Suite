import React, { useEffect, useState } from "react";
import { ShieldCheck, Cpu, Database, AlertCircle } from "lucide-react";

interface HeaderProps {
  currentTab: string;
}

export default function Header({ currentTab }: HeaderProps) {
  const [status, setStatus] = useState<{
    connected: boolean;
    aiPowered: boolean | null;
    version: string;
  }>({ connected: false, aiPowered: null, version: "1.4.0" });

  useEffect(() => {
    async function checkStatus() {
      try {
        const rulesRes = await fetch("/api/rules");
        if (rulesRes.ok) {
          const rulesData = await rulesRes.json();
          // Test drawing check connection
          const testRes = await fetch("/api/validate-drawing", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notesText: "TEST", activeRules: rulesData }),
          });
          if (testRes.ok) {
            const testData = await testRes.json();
            setStatus({
              connected: true,
              aiPowered: testData.aiPowered || false,
              version: rulesData.version || "1.4.0",
            });
            return;
          }
        }
        setStatus((prev) => ({ ...prev, connected: true, aiPowered: false }));
      } catch (err) {
        setStatus((prev) => ({ ...prev, connected: false, aiPowered: false }));
      }
    }
    checkStatus();
  }, []);

  return (
    <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-xs" id="adis-header">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white font-bold text-sm tracking-widest shadow-xs">
              H
            </span>
            <h1 className="font-sans text-xl font-bold tracking-tight text-slate-900">
              Aero-Design Intelligence Suite <span className="text-orange-600">(ADIS)</span>
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            한화에어로스페이스 형상설계 지능형 자동화 툴세트 · CATIA V5/V6 설계 표준 자동 검증 시스템
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Version badge */}
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 font-mono font-medium text-slate-600">
            <Database className="h-3 w-3 text-slate-500" />
            STANDARDS V{status.version}
          </span>

          {/* Connection badge */}
          {status.connected ? (
            status.aiPowered ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 border border-emerald-200/50">
                <Cpu className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                Gemini 3.5 AI 활성화
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 border border-amber-200/50">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                로컬 규칙 엔진 활성화 (API 미인증)
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 border border-rose-200/50">
              <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
              서버 연결 대기 중
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
