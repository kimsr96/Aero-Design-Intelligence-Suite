import React, { useState, useEffect } from "react";
import { 
  Settings, Save, FileCode, CheckCircle, HelpCircle, 
  Plus, Trash2, RefreshCw, AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";

interface RulesConfig {
  company: string;
  version: string;
  lastUpdated: string;
  drawingRules: {
    dimensions: {
      requireToleranceOnCritical: boolean;
      criticalToleranceRange: { min: number; max: number };
      allowOverlappingLines: boolean;
      preferredUnit: string;
    };
    annotations: {
      requiredNotes: string[];
      bannedWords: string[];
      heatTreatmentRequiredPrefixes: string[];
    };
    standards: {
      allowedLayers: string[];
      titleBlockRequiredFields: string[];
      standardSheetSizes: string[];
    };
  };
  standardParts: {
    numberingFormat: string;
    allowedMaterials: string[];
    fasteners: {
      sizes: string[];
    };
  };
}

export default function RulesManager() {
  const [config, setConfig] = useState<RulesConfig | null>(null);
  const [jsonText, setJsonText] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newRequiredNote, setNewRequiredNote] = useState<string>("");
  const [newBannedWord, setNewBannedWord] = useState<string>("");
  const [newLayer, setNewLayer] = useState<string>("");

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch("/api/rules");
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
        setJsonText(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      console.error("Error loading rules:", err);
    }
  };

  const handleSave = async (source: "form" | "json") => {
    setIsSaving(true);
    setStatusMsg(null);

    let dataToSave: any;
    if (source === "json") {
      try {
        dataToSave = JSON.parse(jsonText);
      } catch (err: any) {
        setStatusMsg({ type: "error", text: `유효하지 않은 JSON 형식입니다: ${err.message}` });
        setIsSaving(false);
        return;
      }
    } else {
      dataToSave = config;
    }

    try {
      const response = await fetch("/api/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSave),
      });

      if (response.ok) {
        setStatusMsg({ type: "success", text: "성공: 서버의 rules-config.json 규칙이 영구 갱신되었습니다." });
        // Refresh local configurations
        fetchRules();
      } else {
        throw new Error("Failed to save rules to server");
      }
    } catch (err: any) {
      setStatusMsg({ type: "error", text: `저장 실패: ${err.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  // Add/remove helpers
  const addRequiredNote = () => {
    if (newRequiredNote.trim() !== "" && config) {
      const updated = { ...config };
      updated.drawingRules.annotations.requiredNotes.push(newRequiredNote.trim().toUpperCase());
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
      setNewRequiredNote("");
    }
  };

  const removeRequiredNote = (idx: number) => {
    if (config) {
      const updated = { ...config };
      updated.drawingRules.annotations.requiredNotes.splice(idx, 1);
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
    }
  };

  const addBannedWord = () => {
    if (newBannedWord.trim() !== "" && config) {
      const updated = { ...config };
      updated.drawingRules.annotations.bannedWords.push(newBannedWord.trim().toUpperCase());
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
      setNewBannedWord("");
    }
  };

  const removeBannedWord = (idx: number) => {
    if (config) {
      const updated = { ...config };
      updated.drawingRules.annotations.bannedWords.splice(idx, 1);
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
    }
  };

  const addLayer = () => {
    if (newLayer.trim() !== "" && config) {
      const updated = { ...config };
      updated.drawingRules.standards.allowedLayers.push(newLayer.trim().toUpperCase());
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
      setNewLayer("");
    }
  };

  const removeLayer = (idx: number) => {
    if (config) {
      const updated = { ...config };
      updated.drawingRules.standards.allowedLayers.splice(idx, 1);
      setConfig(updated);
      setJsonText(JSON.stringify(updated, null, 2));
    }
  };

  if (!config) {
    return (
      <div className="text-center py-10 text-slate-400">
        <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
        규칙 설정 데이터를 읽는 중...
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs" id="rules-manager-container">
      {/* Intro */}
      <div className="mb-6 border-b border-slate-100 pb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Settings className="h-5 w-5 text-orange-600" />
            Standards & Rules Manager
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            사내 항공 표준 설계 가이드라인을 동적으로 조율합니다. 하드코딩되지 않은 JSON 기반 형상 검증 환경을 관리자가 편집합니다.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => handleSave("form")}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2 shadow-xs transition-colors cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            서버 설정 파일 영구 저장
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMsg && (
        <div className={`mb-5 rounded-lg p-3 text-xs flex items-center gap-2 ${
          statusMsg.type === "success" 
            ? "bg-emerald-50 text-emerald-800 border border-emerald-200/50" 
            : "bg-rose-50 text-rose-800 border border-rose-200/50"
        }`}>
          {statusMsg.type === "success" ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-rose-600" />}
          <span className="font-semibold">{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Visual Settings Form */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">
              1. 도면 필수 주기 리스트 (Required Drawing Notes)
            </h3>
            
            <div className="flex flex-wrap gap-1.5">
              {config.drawingRules.annotations.requiredNotes.map((note, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold bg-white border border-slate-200 rounded-md pl-2 pr-1 py-0.5 text-slate-700">
                  {note}
                  <button 
                    onClick={() => removeRequiredNote(idx)}
                    className="text-slate-400 hover:text-rose-500 hover:bg-slate-100 rounded-sm p-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newRequiredNote}
                onChange={(e) => setNewRequiredNote(e.target.value)}
                placeholder="예: SURFACE FINISH SPECIFICATION"
                className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-white"
              />
              <button 
                onClick={addRequiredNote}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                추가
              </button>
            </div>
          </div>

          <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">
              2. 금지 단어 설정 (Banned Drafting Terms)
            </h3>
            
            <div className="flex flex-wrap gap-1.5">
              {config.drawingRules.annotations.bannedWords.map((word, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-50 border border-rose-100 rounded-md pl-2 pr-1 py-0.5 text-rose-700">
                  {word}
                  <button 
                    onClick={() => removeBannedWord(idx)}
                    className="text-rose-400 hover:text-rose-700 hover:bg-rose-100 rounded-sm p-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newBannedWord}
                onChange={(e) => setNewBannedWord(e.target.value)}
                placeholder="예: NOT_APPROVED, MANUAL_EDIT"
                className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-white"
              />
              <button 
                onClick={addBannedWord}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                추가
              </button>
            </div>
          </div>

          <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">
              3. 허용 CAD 레이어 표준 (Allowed CAD Layers)
            </h3>
            
            <div className="flex flex-wrap gap-1.5">
              {config.drawingRules.standards.allowedLayers.map((layer, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold bg-white border border-slate-200 rounded-md pl-2 pr-1 py-0.5 text-slate-700">
                  {layer}
                  <button 
                    onClick={() => removeLayer(idx)}
                    className="text-slate-400 hover:text-rose-500 hover:bg-slate-100 rounded-sm p-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newLayer}
                onChange={(e) => setNewLayer(e.target.value)}
                placeholder="예: HYDRO_LINE"
                className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500 bg-white"
              />
              <button 
                onClick={addLayer}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                추가
              </button>
            </div>
          </div>
        </div>

        {/* JSON Code Raw Editor Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <FileCode className="h-4 w-4 text-slate-500" />
              Raw rules-config.json 소스 편집기
            </span>
          </div>

          <div className="relative">
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                try {
                  const parsed = JSON.parse(e.target.value);
                  setConfig(parsed);
                } catch (_) {
                  // Wait for user to finish writing valid JSON
                }
              }}
              rows={21}
              className="w-full rounded-lg border border-slate-950 p-3.5 text-[10px] font-mono text-emerald-400 bg-slate-900 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 leading-relaxed outline-hidden"
              style={{ tabSize: 2 }}
            />
          </div>

          <button
            onClick={() => handleSave("json")}
            disabled={isSaving}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-2 shadow-xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSaving ? "animate-spin" : ""}`} />
            JSON 입력값 즉시 적용 및 빌드
          </button>
        </div>

      </div>
    </div>
  );
}
