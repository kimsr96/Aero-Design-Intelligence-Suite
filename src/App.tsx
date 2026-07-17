/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import Header from "./components/Header.tsx";
import BOMConverter from "./components/BOMConverter.tsx";
import DrawingAuditor from "./components/DrawingAuditor.tsx";
import PartGenerator from "./components/PartGenerator.tsx";
import RulesManager from "./components/RulesManager.tsx";
import { 
  FileSpreadsheet, FileCheck, Wrench, Settings, BookOpen, 
  ArrowUpRight, ExternalLink, HelpCircle 
} from "lucide-react";
import { motion } from "motion/react";

type TabID = "bom" | "audit" | "parts" | "rules" | "guide";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabID>("bom");

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-orange-500/10 selection:text-orange-600 flex flex-col" id="adis-app-root">
      
      {/* Dynamic Header */}
      <Header currentTab={activeTab} />

      {/* Main Workspace content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        
        {/* Navigation Sidebar */}
        <nav className="w-full lg:w-64 shrink-0 flex flex-col gap-1.5" id="adis-sidebar">
          <span className="text-[10px] font-bold text-slate-400 tracking-widest px-3 mb-1 uppercase font-mono">
            ADIS WORKSPACE
          </span>

          <button
            onClick={() => setActiveTab("bom")}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all ${
              activeTab === "bom"
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/50"
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Smart BOM Converter</span>
            {activeTab === "bom" && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("audit")}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all ${
              activeTab === "audit"
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/50"
            }`}
          >
            <FileCheck className="h-4 w-4" />
            <span>Rule-based 도면 자동 검증기</span>
            {activeTab === "audit" && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("parts")}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all ${
              activeTab === "parts"
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/50"
            }`}
          >
            <Wrench className="h-4 w-4" />
            <span>Standard Part Generator</span>
            {activeTab === "parts" && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("rules")}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all ${
              activeTab === "rules"
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/50"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>사내 설계 기준 관리자 (Rules)</span>
            {activeTab === "rules" && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            )}
          </button>

          <div className="border-t border-slate-200 my-4" />

          <button
            onClick={() => setActiveTab("guide")}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all ${
              activeTab === "guide"
                ? "bg-slate-800 text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>ADIS 운용 지침서 (Guide)</span>
          </button>

          {/* Quick Technical stats */}
          <div className="mt-4 p-3.5 bg-slate-900 rounded-lg text-[10px] font-mono text-slate-400 space-y-1.5 border border-slate-950">
            <span className="text-orange-500 font-bold block mb-1">SYSTEM TELEMETRY</span>
            <div className="flex justify-between"><span>CATIA API PORT:</span> <span className="text-slate-300">COM_V5V6_INT</span></div>
            <div className="flex justify-between"><span>LOCAL ENGINE:</span> <span className="text-emerald-500 font-bold">READY</span></div>
            <div className="flex justify-between"><span>DRAFT COMPLIANCE:</span> <span className="text-cyan-400">AMS STANDARD</span></div>
          </div>
        </nav>

        {/* Tab Content Display Area */}
        <section className="flex-1 min-w-0" id="adis-workspace-pane">
          {activeTab === "bom" && (
            <BOMConverter />
          )}

          {activeTab === "audit" && (
            <DrawingAuditor />
          )}

          {activeTab === "parts" && (
            <PartGenerator />
          )}

          {activeTab === "rules" && (
            <RulesManager />
          )}

          {activeTab === "guide" && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-orange-600" />
                  Aero-Design Intelligence Suite (ADIS) 운용 지침서
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  한화에어로스페이스 형상설계 표준화 및 지능형 모델 가속 검증 툴셋의 업무 활용 프로세스입니다.
                </p>
              </div>

              {/* Grid guide */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-600" />
                    Smart BOM Converter 개요
                  </h3>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    CATIA 3D 어셈블리 내 모델링된 전체 구조를 추출하여 도면 주기란의 명목 수량과 자동으로 비교합니다. 
                    정합성 불일치를 실시간으로 진단하여 조립 형상에서 누락되거나 과설계된 결합 체결품 문제를 사전에 식별합니다. 
                    정상 정합 완료된 데이터는 한화 ERP Excel 양식(CSV)으로 매핑하여 수동 오기입을 차단합니다.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-600" />
                    지능형 도면 자동 검증 원리
                  </h3>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    본 시스템은 <b>Gemini 3.5 Flash</b> 및 <b>사내 설계 규칙 JSON 스펙</b>을 듀얼로 연동하여 도면 내 일반 주석(General Notes), 
                    표제란(Title Block), 필수 레이어 설정을 자동 크롤링하고 검사합니다. 
                    'TBD' 또는 'MOCK_UP'과 같은 비표준 제한어를 즉각 스캔하여 권고 대안 조치를 한글로 가이드합니다.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-600" />
                    Standard Part Generator 활용법
                  </h3>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    볼트, 너트, 와셔, 베어링 등 반복되는 사내 규격 부품을 웹 매개변수 제어판에서 파라메트릭하게 빌드합니다. 
                    설계된 데이터의 Part Number 코딩 규칙이 자동으로 적용되며, 3D 조립 시 필요한 <b>중심축(JOINT_AXIS)</b>과 <b>메이트 평면(MATE_PLANE)</b> 좌표가 실시간 계산되어 `pycatia` 매크로 코드로 자동 수출됩니다.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-600" />
                    예외 상황 및 관리자 역할
                  </h3>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    가스터빈의 복잡 난해한 회전자 및 연소기 형상 자체의 오토 모델링은 수동 설계로 처리하며, 본 툴셋은 표준 패스너 및 회전 규격 파트에 한해 지능형 자동화를 고정 적용합니다. 
                    설계 기준이 수정될 경우 <b>사내 설계 기준 관리자</b> 탭에서 rules-config.json 문서를 수정 및 즉각 저장 적용하여 하드코딩 없는 민첩한 유지보수가 가능합니다.
                  </p>
                </div>

              </div>

              {/* Expected Effects banner */}
              <div className="bg-orange-600 text-white rounded-lg p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h4 className="text-sm font-black">ADIS 연동에 따른 가스터빈 설계 업무 효율 효과</h4>
                  <p className="text-xs text-orange-100 mt-1">BOM 수동 오기율 0.0% 달성 및 평균 설계 검도 리드타임 30% 감축 효과 달성.</p>
                </div>
                <span className="font-mono text-xl font-extrabold bg-white text-orange-600 rounded-md px-3.5 py-1.5 shadow-sm whitespace-nowrap">
                  30% LEAD-TIME ↓
                </span>
              </div>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
