import React, { useState, useEffect } from "react";
import { 
  Wrench, Layers, Copy, Check, Download, RefreshCw, Eye, 
  HelpCircle, Settings2, Code, ArrowRight 
} from "lucide-react";
import { motion } from "motion/react";

export default function PartGenerator() {
  const [partCategory, setPartCategory] = useState<"fastener" | "bearing">("fastener");
  const [fastenerType, setFastenerType] = useState<"HEX_BOLT" | "SOCKET_BOLT" | "NUT" | "WASHER">("HEX_BOLT");
  const [bearingType, setBearingType] = useState<"BALL_BEARING" | "ROLLER_BEARING">("BALL_BEARING");
  const [size, setSize] = useState<string>("M12");
  const [length, setLength] = useState<number>(50);
  const [material, setMaterial] = useState<string>("Inconel 718");
  const [copied, setCopied] = useState<boolean>(false);
  const [partNumber, setPartNumber] = useState<string>("");

  const pitches: Record<string, number> = {
    M3: 0.5, M4: 0.7, M5: 0.8, M6: 1.0, M8: 1.25, M10: 1.5, M12: 1.75, M16: 2.0, M20: 2.5, M24: 3.0
  };

  const materialsShort: Record<string, string> = {
    "Titanium Gr5 (Ti-6Al-4V)": "TI5",
    "Inconel 718": "INC718",
    "Stainless Steel 316L": "SS316",
    "Alumium 7075-T6": "AL7075",
    "Alloy Steel 4340": "ST4340"
  };

  // Naming rule builder
  useEffect(() => {
    const matShort = materialsShort[material] || "ST";
    const sizeNum = size.replace("M", "");
    const pitchVal = pitches[size] || 1.5;

    let code = "";
    if (partCategory === "fastener") {
      code = `HW-FT-${fastenerType}-M${sizeNum}-P${pitchVal}-L${length}-${matShort}`;
    } else {
      const bCode = bearingType === "BALL_BEARING" ? "BB" : "RB";
      code = `HW-BR-${bCode}-ID${sizeNum}-OD${parseInt(sizeNum) * 2 + 10}-W${sizeNum === "24" ? 14 : 9}-${matShort}`;
    }
    setPartNumber(code);
  }, [partCategory, fastenerType, bearingType, size, length, material]);

  // Handle script copying
  const copyScript = () => {
    const scriptText = generatePyCatiaScript();
    navigator.clipboard.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // pycatia Script template generator
  const generatePyCatiaScript = () => {
    const sizeNum = size.replace("M", "");
    const pitchVal = pitches[size] || 1.5;
    return `# -*- coding: utf-8 -*-\n` +
           `"""\n` +
           ` Hanwha Aerospace CAD Standard Part Generator\n` +
           ` Generates standard CAD modeling via pycatia & COM interface\n` +
           ` Part Number: ${partNumber}\n` +
           `"""\n\n` +
           `import sys\n` +
           `from pycatia import catia\n\n` +
           `def create_standard_part():\n` +
           `    caa = catia()\n` +
           `    documents = caa.documents\n` +
           `    part_document = documents.add('Part')\n` +
           `    part = part_document.part\n` +
           `    part.name = "${partNumber}"\n\n` +
           `    # Define basic parameters\n` +
           `    parameters = part.parameters\n` +
           `    thread_size = parameters.create_dimension('ThreadSize', 'LENGTH', ${parseFloat(sizeNum)}.0)\n` +
           `    length_param = parameters.create_dimension('ShankLength', 'LENGTH', ${length}.0)\n` +
           `    pitch_param = parameters.create_dimension('ThreadPitch', 'LENGTH', ${pitchVal})\n\n` +
           `    # Build reference plane & sketch\n` +
           `    hybrid_bodies = part.hybrid_bodies\n` +
           `    geometrical_set = hybrid_bodies.add()\n` +
           `    geometrical_set.name = "ADIS_CONSTRAINTS"\n\n` +
           `    # Create Center Axis Constraint Line\n` +
           `    hybrid_shape_factory = part.hybrid_shape_factory\n` +
           `    axis_origin = hybrid_shape_factory.add_new_point_coord(0, 0, 0)\n` +
           `    axis_direction = hybrid_shape_factory.add_new_point_coord(0, 0, 1)\n` +
           `    axis_line = hybrid_shape_factory.add_new_line_pt_pt(axis_origin, axis_direction)\n` +
           `    geometrical_set.append_hybrid_shape(axis_line)\n\n` +
           `    # Create Mate Face Node Plane\n` +
           `    xy_plane = part.origin_elements.plane_xy\n` +
           `    offset_plane = hybrid_shape_factory.add_new_plane_offset(xy_plane, 0.0, False)\n` +
           `    offset_plane.name = "MATE_PLANE_REF"\n` +
           `    geometrical_set.append_hybrid_shape(offset_plane)\n\n` +
           `    part.update()\n` +
           `    print("Part modeling '${partNumber}' and constraints deployed successfully.")\n\n` +
           `if __name__ == "__main__":\n` +
           `    create_standard_part()`;
  };

  // Dynamic SVG dimension metrics based on sliders
  const d_shank = parseInt(size.replace("M", "")) * 1.5; // Shank draw height
  const d_head = d_shank * 1.6; // Hex head size
  const d_head_len = d_shank * 0.8; // Hex head depth
  const l_shank = length * 2.5; // shank draw length

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs" id="part-generator-container">
      {/* Tab intro */}
      <div className="mb-6 border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Wrench className="h-5 w-5 text-orange-600" />
          Standard Part Generator
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          파라메트릭 제어 스펙을 통해 사내 표준 규격 부품(Fasteners, Bearings)의 형상 정보를 정의하고 CATIA 연동 pycatia 자동 조립 매크로 스크립트를 빌드합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Parametric Configurator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => { setPartCategory("fastener"); }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                partCategory === "fastener" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              항공 체결류 (Fasteners)
            </button>
            <button
              onClick={() => { setPartCategory("bearing"); }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                partCategory === "bearing" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              회전 정밀 베어링 (Bearings)
            </button>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 space-y-3.5 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Settings2 className="h-3.5 w-3.5 text-orange-600" />
              규격 매개변수 제어판
            </h3>

            {/* Component Selector */}
            {partCategory === "fastener" ? (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">체결류 서브 타입</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "HEX_BOLT", label: "육각 볼트 (Hex Bolt)" },
                    { id: "SOCKET_BOLT", label: "육각 렌치 볼트" },
                    { id: "NUT", label: "풀림방지 너트" },
                    { id: "WASHER", label: "스프링 와셔" }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setFastenerType(btn.id as any)}
                      className={`py-1 px-2 border rounded-md text-left text-xs font-medium transition-colors ${
                        fastenerType === btn.id 
                          ? "border-orange-500 bg-orange-50 text-orange-800 font-semibold" 
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">베어링 정밀 타입</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "BALL_BEARING", label: "딥그루브 볼 베어링" },
                    { id: "ROLLER_BEARING", label: "테이퍼 롤러 베어링" }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setBearingType(btn.id as any)}
                      className={`py-1.5 px-2 border rounded-md text-left text-xs font-medium transition-colors ${
                        bearingType === btn.id 
                          ? "border-orange-500 bg-orange-50 text-orange-800 font-semibold" 
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Standard Size Selector (M-Size) */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 block">
                {partCategory === "fastener" ? "호칭 지름 규격 (M-Size)" : "샤프트 하우징 결합 내경 (ID)"}
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 font-medium"
              >
                {["M3", "M4", "M5", "M6", "M8", "M10", "M12", "M16", "M20", "M24"].map((sz) => (
                  <option key={sz} value={sz}>{sz} ({pitches[sz]} mm Pitch)</option>
                ))}
              </select>
            </div>

            {/* Fastener Length Slider */}
            {partCategory === "fastener" && fastenerType !== "WASHER" && fastenerType !== "NUT" && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>체결부 길이 (Shank Length)</span>
                  <span className="font-mono text-orange-600">{length} mm</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={length}
                  onChange={(e) => setLength(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                  <span>10mm</span>
                  <span>120mm</span>
                </div>
              </div>
            )}

            {/* Material selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 block">항공 구조물 소재 (Material Class)</label>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 font-medium"
              >
                {["Titanium Gr5 (Ti-6Al-4V)", "Inconel 718", "Stainless Steel 316L", "Alumium 7075-T6", "Alloy Steel 4340"].map((mat) => (
                  <option key={mat} value={mat}>{mat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Standard Code block breakdown */}
          <div className="border border-slate-200 rounded-lg p-4 bg-white shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block tracking-widest font-mono">HANWHA PART NUMBER SYSTEM</span>
            <div className="mt-2 p-3 bg-slate-900 text-cyan-400 font-mono text-xs rounded-md font-bold select-all tracking-wider text-center border border-slate-950">
              {partNumber}
            </div>

            {/* Explanations of code */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 text-[9px] text-slate-500 font-medium">
              <div className="bg-slate-50 p-1.5 rounded-sm border border-slate-200/50 text-center">
                <span className="block font-bold text-slate-700">HW-FT</span>
                한화 표준 체결재
              </div>
              <div className="bg-slate-50 p-1.5 rounded-sm border border-slate-200/50 text-center">
                <span className="block font-bold text-slate-700">{size}-{ pitches[size] || "1.5" }</span>
                규격 및 피치
              </div>
              <div className="bg-slate-50 p-1.5 rounded-sm border border-slate-200/50 text-center">
                <span className="block font-bold text-slate-700">{materialsShort[material] || "TI5"}</span>
                항공 등급 재질
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization & CAD Scripts */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700">기하 형상 및 메이트 구속조건 시각화 (CATIA Assembly Helper)</span>
            <span className="inline-flex items-center gap-1 text-[10px] text-orange-600 font-bold">
              <Eye className="h-3 w-3" />
              조립 구속점(Constraint Node) 실시간 투영
            </span>
          </div>

          {/* Dynamic Part Canvas / SVG Workspace */}
          <div className="relative h-[240px] bg-slate-900 border border-slate-950 rounded-lg overflow-hidden flex items-center justify-center shadow-inner" style={{ backgroundImage: "radial-gradient(#1e293b 1px, transparent 1px)", backgroundSize: "16px 16px" }}>
            
            <div className="absolute top-2.5 left-3 text-[9px] font-mono text-cyan-400/80">
              {partCategory === "fastener" ? `CAD PROFILE: HEX_COLLAR_BOLT` : `CAD PROFILE: DEEP_GROOVE_BALL_BEARING`}
            </div>

            {/* Dynamic parts drawing based on values */}
            {partCategory === "fastener" ? (
              fastenerType === "WASHER" ? (
                <svg className="w-[80%] h-[80%]" viewBox="0 0 300 200">
                  {/* Axis line */}
                  <line x1="20" y1="100" x2="280" y2="100" stroke="#ef4444" strokeDasharray="5,3" strokeWidth="1.2" />
                  {/* Washer section top */}
                  <rect x="110" y="40" width="30" height="40" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="110" y1="40" x2="140" y2="80" stroke="#38bdf8" strokeWidth="1" />
                  <line x1="110" y1="80" x2="140" y2="40" stroke="#38bdf8" strokeWidth="1" />
                  {/* Washer section bottom */}
                  <rect x="110" y="120" width="30" height="40" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="110" y1="120" x2="140" y2="160" stroke="#38bdf8" strokeWidth="1" />
                  <line x1="110" y1="160" x2="140" y2="120" stroke="#38bdf8" strokeWidth="1" />

                  {/* Red Mate Face plane projection line */}
                  <line x1="110" y1="20" x2="110" y2="180" stroke="#ef4444" strokeWidth="1.5" />
                  <polygon points="110,10 106,20 114,20" fill="#ef4444" />
                  <polygon points="110,190 106,180 114,180" fill="#ef4444" />
                  <text x="75" y="25" fill="#ef4444" fontSize="8" fontFamily="monospace">MATE PLANE</text>
                </svg>
              ) : fastenerType === "NUT" ? (
                <svg className="w-[80%] h-[80%]" viewBox="0 0 300 200">
                  <line x1="20" y1="100" x2="280" y2="100" stroke="#ef4444" strokeDasharray="5,3" strokeWidth="1.2" />
                  <rect x="110" y="50" width="50" height="100" rx="4" fill="#64748b" stroke="#38bdf8" strokeWidth="2" />
                  <line x1="110" y1="83" x2="160" y2="83" stroke="#1e293b" strokeWidth="1.5" />
                  <line x1="110" y1="117" x2="160" y2="117" stroke="#1e293b" strokeWidth="1.5" />

                  {/* Red Mate Face */}
                  <line x1="110" y1="20" x2="110" y2="180" stroke="#ef4444" strokeWidth="1.5" />
                  <text x="75" y="25" fill="#ef4444" fontSize="8" fontFamily="monospace">MATE PLANE</text>
                </svg>
              ) : (
                <svg className="w-[85%] h-[85%]" viewBox="0 0 340 220">
                  {/* Standard center axis (dashed red) */}
                  <line x1="15" y1="110" x2="325" y2="110" stroke="#10b981" strokeDasharray="6,4" strokeWidth="1.5" />
                  <text x="250" y="103" fill="#10b981" fontSize="8" fontFamily="monospace">JOINT_AXIS</text>

                  {/* Head representing bolt head */}
                  <rect x="50" y={110 - d_head/2} width={d_head_len} height={d_head} rx="2" fill="#475569" stroke="#38bdf8" strokeWidth="2" />
                  {/* Socket drive details for socket head */}
                  {fastenerType === "SOCKET_BOLT" && (
                    <polygon points={`70,${110-d_shank/3} 85,${110-d_shank/3} 90,110 85,${110+d_shank/3} 70,${110+d_shank/3} 65,110`} fill="#1e293b" />
                  )}

                  {/* Shaft / Shank */}
                  <rect x={50 + d_head_len} y={110 - d_shank/2} width={l_shank} height={d_shank} fill="#94a3b8" stroke="#38bdf8" strokeWidth="2" />

                  {/* Threads (Simulated by drawing repeating lines on right end) */}
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const xOffset = 50 + d_head_len + l_shank - 15 - (idx * 6);
                    if (xOffset > 50 + d_head_len + 15) {
                      return (
                        <g key={idx}>
                          <line x1={xOffset} y1={110 - d_shank/2} x2={xOffset - 3} y2={110 + d_shank/2} stroke="#475569" strokeWidth="1.5" />
                        </g>
                      );
                    }
                    return null;
                  })}

                  {/* Assembly Constraint Points (Visually Overlaying) */}
                  {/* 1. MATE PLANE REF (Red line bounding back of bolt collar) */}
                  <line x1={50 + d_head_len} y1="20" x2={50 + d_head_len} y2="200" stroke="#ef4444" strokeWidth="1.5" />
                  <polygon points={`${50+d_head_len},10 ${50+d_head_len-4},20 ${50+d_head_len+4},20`} fill="#ef4444" />
                  <text x={50 + d_head_len - 65} y="32" fill="#ef4444" fontSize="8" fontFamily="monospace" fontWeight="bold">MATE_FACE_0</text>

                  {/* 2. Concentric Torque origin joint (Flashing yellow center anchor) */}
                  <circle cx={50 + d_head_len + l_shank} cy="110" r="5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx={50 + d_head_len + l_shank} cy="110" r="10" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,2" className="animate-spin" />
                  <text x={50 + d_head_len + l_shank - 30} y="132" fill="#f59e0b" fontSize="8" fontFamily="monospace" fontWeight="bold">JOINT_NODE</text>
                </svg>
              )
            ) : (
              // Bearing Drawing
              <svg className="w-[85%] h-[85%]" viewBox="0 0 340 220">
                {/* Bearing Axis */}
                <line x1="20" y1="110" x2="320" y2="110" stroke="#10b981" strokeDasharray="5,3" strokeWidth="1.2" />
                
                {/* Outer ring profile */}
                <rect x="130" y="40" width="80" height="20" fill="#64748b" stroke="#38bdf8" strokeWidth="1.5" />
                <rect x="130" y="160" width="80" height="20" fill="#64748b" stroke="#38bdf8" strokeWidth="1.5" />

                {/* Inner ring profile */}
                <rect x="130" y="80" width="80" height="15" fill="#64748b" stroke="#38bdf8" strokeWidth="1.5" />
                <rect x="130" y="125" width="80" height="15" fill="#64748b" stroke="#38bdf8" strokeWidth="1.5" />

                {/* Rotating ball/rollers circles */}
                {bearingType === "BALL_BEARING" ? (
                  <>
                    <circle cx="150" cy="110" r="12" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1" />
                    <circle cx="190" cy="110" r="12" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1" />
                  </>
                ) : (
                  <>
                    <rect x="142" y="98" width="16" height="24" rx="2" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1" />
                    <rect x="182" y="98" width="16" height="24" rx="2" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1" />
                  </>
                )}

                {/* Red Constraint axes overlays */}
                <line x1="170" y1="15" x2="170" y2="205" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,3" />
                <circle cx="170" cy="110" r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                <text x="180" y="113" fill="#ef4444" fontSize="8" fontFamily="monospace" fontWeight="bold">CENTER_NODE_P0</text>
              </svg>
            )}

            {/* Coordinates table summary */}
            <div className="absolute bottom-2 right-3 bg-slate-950/80 p-2 rounded-md border border-slate-800 text-[10px] font-mono text-cyan-400">
              <div className="flex justify-between gap-4"><span>Constraint Plane:</span> <span>[0.0, 0.0, {partCategory === "fastener" ? d_head_len : 0.0}]</span></div>
              <div className="flex justify-between gap-4"><span>Axis Alignment:</span> <span>[0.0, 0.0, 1.0] (Z)</span></div>
            </div>
          </div>

          {/* pycatia Automation Macro script exporter panel */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            <div className="bg-slate-800 text-white px-4 py-2 flex justify-between items-center text-xs">
              <span className="font-mono flex items-center gap-1.5 font-bold">
                <Code className="h-4 w-4 text-orange-400" />
                pycatia Python Modeling Script
              </span>
              <button
                onClick={copyScript}
                className="inline-flex items-center gap-1.5 rounded-sm bg-slate-700 hover:bg-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    복사 완료
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    코드 복사 (Copy)
                  </>
                )}
              </button>
            </div>
            
            <div className="p-3">
              <pre className="text-[10px] text-slate-700 font-mono overflow-x-auto max-h-[140px] leading-relaxed select-all">
                {generatePyCatiaScript()}
              </pre>
              <div className="mt-2.5 pt-2 border-t border-slate-200 text-[10px] text-slate-500 flex gap-2">
                <span className="font-bold text-orange-600">Tip:</span>
                해당 스크립트를 로컬 pycatia 가상환경에서 실행 시, 생성된 형상 모델링과 구속조건 좌표가 CATIA 프로그램 내에 실시간 배치됩니다.
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
