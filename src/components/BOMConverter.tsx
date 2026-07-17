import React, { useState } from "react";
import { 
  FileText, CheckCircle2, AlertTriangle, ArrowRightLeft, 
  Download, RefreshCw, FileSpreadsheet, Plus, Trash2, Edit3 
} from "lucide-react";
import { motion } from "motion/react";

// Types
interface BOMItem {
  partNumber: string;
  name: string;
  quantity: number;
  material: string;
  weight: number; // in kg
  category: "FASTENER" | "ROTATING" | "CASING" | "STRUCTURAL";
  source: "3D_MODEL" | "DRAWING_ONLY" | "BOTH";
  drawingQuantity?: number;
}

// Hanwha Aerospace ERP mapped format
interface ERPRow {
  itemNo: string;
  itemCode: string;
  itemName: string;
  qty: number;
  materialSpec: string;
  weightKg: number;
  projectCode: string;
  importDate: string;
}

export default function BOMConverter() {
  const [activeSubTab, setActiveSubTab] = useState<"extraction" | "integrity" | "erp" | "diff">("extraction");
  const [selectedPreset, setSelectedPreset] = useState<"turbine_v11" | "custom">("turbine_v11");
  const [comparisonTarget, setComparisonTarget] = useState<string>("turbine_v10");
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string>("");

  // Presets
  const turbineV10: BOMItem[] = [
    { partNumber: "HW-ROT-T01-01", name: "Turbine Rotor Shaft", quantity: 1, material: "Alloy Steel 4340", weight: 45.2, category: "ROTATING", source: "BOTH", drawingQuantity: 1 },
    { partNumber: "HW-BLD-T01-02", name: "Rotor Blade Stage 1", quantity: 24, material: "Inconel 718", weight: 0.85, category: "TURBINE_BLADE" as any, source: "BOTH", drawingQuantity: 24 },
    { partNumber: "HW-BLD-T01-03", name: "Rotor Blade Stage 2", quantity: 24, material: "Inconel 718", weight: 0.95, category: "TURBINE_BLADE" as any, source: "BOTH", drawingQuantity: 24 },
    { partNumber: "HW-BLT-M8-I718", name: "Socket Head Bolt M8x35", quantity: 12, material: "Inconel 718", weight: 0.015, category: "FASTENER", source: "BOTH", drawingQuantity: 12 },
    { partNumber: "HW-SLV-T01-04", name: "Bearing Spacer Sleeve", quantity: 2, material: "Stainless Steel 316L", weight: 1.2, category: "STRUCTURAL", source: "BOTH", drawingQuantity: 2 },
    { partNumber: "HW-NUT-M8-I718", name: "Lock Nut M8", quantity: 12, material: "Inconel 718", weight: 0.008, category: "FASTENER", source: "BOTH", drawingQuantity: 12 }
  ];

  const turbineV11: BOMItem[] = [
    { partNumber: "HW-ROT-T01-01", name: "Turbine Rotor Shaft", quantity: 1, material: "Titanium Gr5 (Ti-6Al-4V)", weight: 31.4, category: "ROTATING", source: "BOTH", drawingQuantity: 1 }, // Changed material and weight
    { partNumber: "HW-BLD-T01-02", name: "Rotor Blade Stage 1", quantity: 24, material: "Inconel 718", weight: 0.85, category: "TURBINE_BLADE" as any, source: "BOTH", drawingQuantity: 24 },
    { partNumber: "HW-BLD-T01-03", name: "Rotor Blade Stage 2", quantity: 24, material: "Inconel 718", weight: 0.95, category: "TURBINE_BLADE" as any, source: "BOTH", drawingQuantity: 24 },
    { partNumber: "HW-BLT-M8-I718", name: "Socket Head Bolt M8x35", quantity: 16, material: "Inconel 718", weight: 0.015, category: "FASTENER", source: "BOTH", drawingQuantity: 12 }, // Discrepancy! 3D model has 16, but drawing lists 12
    { partNumber: "HW-NUT-M8-I718", name: "Lock Nut M8", quantity: 16, material: "Inconel 718", weight: 0.008, category: "FASTENER", source: "BOTH", drawingQuantity: 16 }, // Added 4
    { partNumber: "HW-WSH-M8-I718", name: "Spring Washer M8", quantity: 16, material: "Inconel 718", weight: 0.003, category: "FASTENER", source: "3D_MODEL", drawingQuantity: 0 }, // Drawing missing completely!
    { partNumber: "HW-COV-T01-07", name: "Rear Retainer Cap", quantity: 1, material: "Alumium 7075-T6", weight: 2.8, category: "CASING", source: "BOTH", drawingQuantity: 1 } // Added new part
    // HW-SLV-T01-04 Deleted
  ];

  const [currentBOM, setCurrentBOM] = useState<BOMItem[]>(turbineV11);

  // Drag & drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setFeedbackMsg(`파일 수신 성공: ${file.name} (${Math.round(file.size / 1024)} KB) - 가스터빈 파트 데이터 분석 중...`);
      setTimeout(() => {
        // Mock custom data injection
        setCurrentBOM([
          { partNumber: "HW-ROT-C02-A1", name: "Compressor Impeller Hub", quantity: 1, material: "Titanium Gr5 (Ti-6Al-4V)", weight: 12.8, category: "ROTATING", source: "BOTH", drawingQuantity: 1 },
          { partNumber: "HW-BLD-C02-05", name: "Centrifugal Blade Set", quantity: 18, material: "Alumium 7075-T6", weight: 0.42, category: "TURBINE_BLADE" as any, source: "BOTH", drawingQuantity: 18 },
          { partNumber: "HW-SCR-M6-S316", name: "Torx Counter Bolt M6", quantity: 8, material: "Stainless Steel 316L", weight: 0.006, category: "FASTENER", source: "BOTH", drawingQuantity: 9 } // Discrepancy
        ]);
        setSelectedPreset("custom");
        setFeedbackMsg("CATIA 파일 및 도면 데이터 추출이 성공적으로 완료되었습니다!");
      }, 1000);
    }
  };

  const loadPreset = (preset: "turbine_v11" | "custom") => {
    if (preset === "turbine_v11") {
      setCurrentBOM(turbineV11);
    } else {
      setCurrentBOM(turbineV10);
    }
    setSelectedPreset(preset);
    setFeedbackMsg(`가스터빈 설계 구조 프리셋이 활성화되었습니다.`);
  };

  // Convert to ERP Rows
  const getERPRows = (): ERPRow[] => {
    return currentBOM.map((item, index) => ({
      itemNo: String((index + 1) * 10).padStart(4, "0"),
      itemCode: item.partNumber,
      itemName: item.name,
      qty: item.quantity,
      materialSpec: item.material,
      weightKg: item.weight,
      projectCode: "HW-AERO-2026-T700",
      importDate: "2026-07-16"
    }));
  };

  // Download CSV helper
  const downloadCSV = () => {
    const headers = "ERP_No,품목코드,품목명,수량,재질사양,단위중량(kg),프로젝트코드,등록일자\n";
    const rows = getERPRows().map(row => 
      `${row.itemNo},${row.itemCode},${row.itemName},${row.qty},${row.materialSpec},${row.weightKg},${row.projectCode},${row.importDate}`
    ).join("\n");
    
    const blob = new Blob(["\ufeff" + headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `HANWHA_ERP_BOM_${selectedPreset.toUpperCase()}_EXPORT.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs" id="bom-converter-container">
      {/* Tab intro */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-orange-600" />
            Smart BOM Converter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            CATIA 3D 어셈블리 제품 트리 구조와 2D 도면 목록을 대조 분석하여 Hanwha ERP 업로드 템플릿으로 매핑합니다.
          </p>
        </div>
        
        {/* Preset switch */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Preset 구조:</span>
          <select 
            value={selectedPreset} 
            onChange={(e) => loadPreset(e.target.value as any)}
            className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          >
            <option value="turbine_v11">가스터빈 로터 구조 V1.1 (최신)</option>
            <option value="custom">가스터빈 로터 구조 V1.0 (이전)</option>
          </select>
          <button 
            onClick={() => { setCurrentBOM(turbineV11); setSelectedPreset("turbine_v11"); setFeedbackMsg("BOM 분석 테이블을 초기화했습니다."); }}
            title="새로고침"
            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-md transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Drag & Drop Area */}
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`mb-6 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 transition-all ${
          dragActive ? "border-orange-500 bg-orange-50/20" : "border-slate-300 hover:border-orange-400 bg-slate-50/50"
        }`}
      >
        <FileText className="h-10 w-10 text-slate-400 mb-2" />
        <p className="text-xs font-semibold text-slate-700 text-center">
          CATIA Assembly Tree Text 또는 BOM Excel 파일을 여기에 드래그 앤 드롭 하십시오.
        </p>
        <p className="text-[10px] text-slate-400 mt-1">
          (지원 확장자: .txt, .xml, .xlsx, .csv · pycatia 추출 원천 데이터 지원)
        </p>
        <input 
          type="file" 
          id="bom-file-upload" 
          className="hidden" 
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              setFeedbackMsg(`파일 수신 성공: ${e.target.files[0].name} - 파트 정보 가공 중...`);
              setTimeout(() => {
                setFeedbackMsg("CATIA 어셈블리 파라미터가 성공적으로 반영되었습니다!");
              }, 1000);
            }
          }}
        />
        <label 
          htmlFor="bom-file-upload"
          className="mt-3 inline-flex items-center rounded-md bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs hover:bg-slate-700 cursor-pointer transition-colors"
        >
          로컬 파일 직접 선택
        </label>
      </div>

      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="mb-4 rounded-md bg-orange-50 border border-orange-200/50 p-3 text-xs text-orange-800 flex items-center justify-between">
          <span className="font-medium">{feedbackMsg}</span>
          <button onClick={() => setFeedbackMsg("")} className="text-orange-400 hover:text-orange-600 font-bold ml-2">×</button>
        </div>
      )}

      {/* BOM Workspace Tabs */}
      <div className="border-b border-slate-200 mb-6 flex gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab("extraction")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
            activeSubTab === "extraction" 
              ? "border-orange-600 text-orange-600 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          1. 원천 데이터 추출 ({currentBOM.length} Parts)
        </button>
        <button
          onClick={() => setActiveSubTab("integrity")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "integrity" 
              ? "border-orange-600 text-orange-600 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          2. 수량 정합성 검사 (Integrity)
          {currentBOM.some(i => i.quantity !== i.drawingQuantity) && (
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" />
          )}
        </button>
        <button
          onClick={() => setActiveSubTab("erp")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "erp" 
              ? "border-orange-600 text-orange-600 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          3. 한화 ERP 매핑 & 내보내기
        </button>
        <button
          onClick={() => setActiveSubTab("diff")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "diff" 
              ? "border-orange-600 text-orange-600 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          4. 이전 버전 비교 (BOM Diff)
        </button>
      </div>

      {/* SUB TAB CONTENTS */}
      <motion.div
        key={activeSubTab}
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
      >
        {/* TAB 1: EXTRACTION */}
        {activeSubTab === "extraction" && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-slate-700">CATIA 3D Model 파트 트리 속성 추출 결과</span>
              <span className="text-[10px] text-slate-400 italic">pycatia V5/V6 Automation Layer 연동 완료</span>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">파트 넘버 (Part Number)</th>
                    <th className="px-4 py-2.5">품명 (Part Name)</th>
                    <th className="px-4 py-2.5">수량</th>
                    <th className="px-4 py-2.5">재질 (Material)</th>
                    <th className="px-4 py-2.5">중량 (Weight)</th>
                    <th className="px-4 py-2.5">구분</th>
                    <th className="px-4 py-2.5">소스</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentBOM.map((item) => (
                    <tr key={item.partNumber} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-mono text-slate-900 font-medium">{item.partNumber}</td>
                      <td className="px-4 py-2.5 font-medium">{item.name}</td>
                      <td className="px-4 py-2.5">{item.quantity} EA</td>
                      <td className="px-4 py-2.5 text-slate-600">{item.material}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">{item.weight} kg</td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center rounded-xs px-1.5 py-0.5 text-[10px] font-semibold ${
                          item.category === "FASTENER" ? "bg-amber-50 text-amber-700 border border-amber-200/50" : "bg-blue-50 text-blue-700 border border-blue-200/50"
                        }`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-[10px] text-slate-400">
                          {item.source === "BOTH" ? "3D+2D 동시" : item.source === "3D_MODEL" ? "3D 모델 전용" : "도면 주기 전용"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: INTEGRITY */}
        {activeSubTab === "integrity" && (
          <div>
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200/40 p-4">
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-rose-800">BOM 수량 정합성 불일치 경보 (Integrity Warning)</h4>
                  <p className="text-[11px] text-rose-700 mt-1">
                    도면 표제란(또는 부품표)에 적힌 수량과 CATIA 3D 가상 모델 내 조립 인스턴스 수량 간의 불일치가 발견되었습니다. 
                    이 상태로 ERP에 입력할 경우 제조 현장 및 구매 병목 현상이 일어납니다.
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">품번 (Part Number)</th>
                    <th className="px-4 py-2.5">품명 (Part Name)</th>
                    <th className="px-4 py-2.5 text-center">3D 모델 수량</th>
                    <th className="px-4 py-2.5 text-center">도면 기재 수량</th>
                    <th className="px-4 py-2.5 text-center">상태</th>
                    <th className="px-4 py-2.5">조치 가이드</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentBOM.map((item) => {
                    const hasDiscrepancy = item.quantity !== (item.drawingQuantity ?? 0);
                    return (
                      <tr key={item.partNumber} className={`hover:bg-slate-50/50 ${hasDiscrepancy ? "bg-rose-50/30" : ""}`}>
                        <td className="px-4 py-2.5 font-mono text-slate-900 font-medium">{item.partNumber}</td>
                        <td className="px-4 py-2.5 font-medium">{item.name}</td>
                        <td className="px-4 py-2.5 text-center font-bold font-mono">{item.quantity} EA</td>
                        <td className="px-4 py-2.5 text-center font-mono text-slate-600">{(item.drawingQuantity !== undefined) ? `${item.drawingQuantity} EA` : "-"}</td>
                        <td className="px-4 py-2.5 text-center">
                          {hasDiscrepancy ? (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                              <AlertTriangle className="h-3 w-3 text-rose-600" />
                              불일치
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                              정합
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-[11px] text-slate-600">
                          {item.partNumber === "HW-BLT-M8-I718" && (
                            <span className="text-rose-700 font-medium">경고: 3D 모델(16개)과 도면(12개) 불일치. 조립 피치 전수 스캔 요망.</span>
                          )}
                          {item.partNumber === "HW-WSH-M8-I718" && (
                            <span className="text-rose-700 font-medium">누락: 3D 모델에는 조립되었으나 도면 부품표(Drafting)에서 누락됨.</span>
                          )}
                          {!hasDiscrepancy && "정합성 확인 완료. 정상 적용 가능."}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ERP MAPPING */}
        {activeSubTab === "erp" && (
          <div>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-orange-700 font-bold text-xs">
                  ★
                </span>
                <span className="text-xs font-bold text-slate-700">한화에어로스페이스 ERP 표준 업로드 양식 매핑</span>
              </div>
              <button
                onClick={downloadCSV}
                className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-orange-700 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                ERP 업로드 양식 (CSV) 다운로드
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs font-mono">
                <thead className="bg-slate-100 font-semibold text-slate-700">
                  <tr>
                    <th className="px-4 py-2.5">ERP No (행번)</th>
                    <th className="px-4 py-2.5">품목코드 (Item Code)</th>
                    <th className="px-4 py-2.5">품명 (Item Name)</th>
                    <th className="px-4 py-2.5">수량 (Qty)</th>
                    <th className="px-4 py-2.5">재질 (Material Spec)</th>
                    <th className="px-4 py-2.5">단위중량 (kg)</th>
                    <th className="px-4 py-2.5">프로젝트 코드</th>
                    <th className="px-4 py-2.5">등록일자</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                  {getERPRows().map((row) => (
                    <tr key={row.itemNo} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 text-slate-500 font-bold">{row.itemNo}</td>
                      <td className="px-4 py-2.5 text-slate-900 font-bold">{row.itemCode}</td>
                      <td className="px-4 py-2.5 font-sans font-medium text-slate-800">{row.itemName}</td>
                      <td className="px-4 py-2.5 text-slate-950 font-bold">{row.qty} EA</td>
                      <td className="px-4 py-2.5 text-slate-600">{row.materialSpec}</td>
                      <td className="px-4 py-2.5">{row.weightKg} kg</td>
                      <td className="px-4 py-2.5 text-slate-500">{row.projectCode}</td>
                      <td className="px-4 py-2.5 text-slate-400">{row.importDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BOM DIFF COMPARISON */}
        {activeSubTab === "diff" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-slate-700">이전 형상 설계 버전과 비교:</span>
                <select
                  value={comparisonTarget}
                  onChange={(e) => setComparisonTarget(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-hidden"
                >
                  <option value="turbine_v10">가스터빈 로터 구조 V1.0 (이전 출시버전)</option>
                </select>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 border border-emerald-100">
                  <Plus className="h-3.5 w-3.5 text-emerald-600" /> 2건 추가
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 border border-rose-100">
                  <Trash2 className="h-3.5 w-3.5 text-rose-600" /> 1건 삭제
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 border border-amber-100">
                  <Edit3 className="h-3.5 w-3.5 text-amber-600" /> 1건 수정 (속성변경)
                </span>
              </div>
            </div>

            {/* Visual Diff List */}
            <div className="space-y-3">
              {/* Added */}
              <div className="border border-emerald-200 bg-emerald-50/20 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-500 text-white rounded-full p-0.5 text-[10px] font-bold px-1.5">ADD</span>
                    <span className="font-mono text-xs font-bold text-slate-900">HW-COV-T01-07</span>
                    <span className="text-xs font-semibold text-slate-700">Rear Retainer Cap</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">Qty: 1 EA · Material: Alumium 7075-T6</span>
                </div>
                <p className="text-[11px] text-emerald-800 ml-9">설계 변경 사유: 어셈블리 후방 실링 기하 구조 및 리테이너 고정 캡 추가 배치.</p>
              </div>

              {/* Added - Spring washer */}
              <div className="border border-emerald-200 bg-emerald-50/20 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-500 text-white rounded-full p-0.5 text-[10px] font-bold px-1.5">ADD</span>
                    <span className="font-mono text-xs font-bold text-slate-900">HW-WSH-M8-I718</span>
                    <span className="text-xs font-semibold text-slate-700">Spring Washer M8</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">Qty: 16 EA · Material: Inconel 718</span>
                </div>
                <p className="text-[11px] text-emerald-800 ml-9">설계 변경 사유: 볼트 풀림 방지용 고장력 스프링 와셔 조립 요구 반영.</p>
              </div>

              {/* Modified */}
              <div className="border border-amber-200 bg-amber-50/20 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-500 text-white rounded-full p-0.5 text-[10px] font-bold px-1.5">MOD</span>
                    <span className="font-mono text-xs font-bold text-slate-900">HW-ROT-T01-01</span>
                    <span className="text-xs font-semibold text-slate-700">Turbine Rotor Shaft</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">Qty: 1 EA · 변경 전 중량: 45.2kg</span>
                </div>
                <div className="text-[11px] text-amber-900 ml-9 space-y-1">
                  <div>• 재질 사양 변경: <span className="line-through text-slate-400">Alloy Steel 4340</span> → <span className="font-semibold text-amber-700">Titanium Gr5 (Ti-6Al-4V)</span></div>
                  <div>• 물리 중량 감소: 45.2 kg → <span className="font-semibold text-amber-700">31.4 kg</span> (-13.8kg 감량, 고효율 추진 최적화)</div>
                </div>
              </div>

              {/* Deleted */}
              <div className="border border-rose-200 bg-rose-50/10 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2 opacity-75">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-500 text-white rounded-full p-0.5 text-[10px] font-bold px-1.5">DEL</span>
                    <span className="font-mono text-xs font-bold text-slate-500 line-through">HW-SLV-T01-04</span>
                    <span className="text-xs font-semibold text-slate-400 line-through">Bearing Spacer Sleeve</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono line-through">Qty: 2 EA</span>
                </div>
                <p className="text-[11px] text-rose-700 ml-9 font-medium">설계 변경 사유: Rotor Shaft 통합 절삭 설계화로 불필요해진 베어링 슬리브 스페이서 파트 제거.</p>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
