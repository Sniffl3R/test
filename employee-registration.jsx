import { useState } from "react";

const COLORS = [
  { bg: "#0ea5e9", light: "rgba(14,165,233,0.15)", text: "#7dd3fc" },
  { bg: "#8b5cf6", light: "rgba(139,92,246,0.15)", text: "#c4b5fd" },
  { bg: "#10b981", light: "rgba(16,185,129,0.15)", text: "#6ee7b7" },
  { bg: "#f59e0b", light: "rgba(245,158,11,0.15)", text: "#fcd34d" },
  { bg: "#ef4444", light: "rgba(239,68,68,0.15)",  text: "#fca5a5" },
  { bg: "#6366f1", light: "rgba(99,102,241,0.15)", text: "#a5b4fc" },
  { bg: "#14b8a6", light: "rgba(20,184,166,0.15)", text: "#5eead4" },
  { bg: "#f97316", light: "rgba(249,115,22,0.15)", text: "#fdba74" },
  { bg: "#ec4899", light: "rgba(236,72,153,0.15)", text: "#f9a8d4" },
  { bg: "#06b6d4", light: "rgba(6,182,212,0.15)",  text: "#67e8f9" },
];

const INITIAL_DATA = [
  { id: 1, name: "สมชาย ใจดี",    dates: ["2026-03-02","2026-03-03","2026-03-04","2026-03-09"] },
  { id: 2, name: "วิภา สุขสม",    dates: ["2026-03-04","2026-03-05","2026-03-10","2026-03-11"] },
  { id: 3, name: "ธนกร มั่นคง",   dates: ["2026-03-02","2026-03-06","2026-03-12","2026-03-13"] },
  { id: 4, name: "นภาพร รักเรียน",dates: ["2026-03-03","2026-03-05","2026-03-10"] },
];

const DAYS_TH   = ["อา","จ","อ","พ","พฤ","ศ","ส"];
const MONTHS_TH = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน",
                   "กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];

function buildCalendar(year, month) {
  const first = new Date(year, month, 1).getDay();
  const days  = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function toDateStr(year, month, day) {
  return `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

function colorOf(name, employees) {
  const i = employees.findIndex(e => e.name === name);
  return COLORS[i % COLORS.length];
}

// ─── Export helpers ───────────────────────────────────────────────
function exportCSV(employees, filterMonth, filterYear) {
  const rows = [["ชื่อพนักงาน","เดือนที่สรุป","จำนวนวัน","วันที่ลงทะเบียน"]];
  const label = `${MONTHS_TH[filterMonth]} ${filterYear+543}`;
  employees.forEach(e => {
    const dates = filterMonth !== null
      ? e.dates.filter(d => { const [y,m] = d.split("-"); return parseInt(y)===filterYear && parseInt(m)-1===filterMonth; })
      : e.dates;
    if (dates.length === 0) return;
    const dayNums = dates.slice().sort().map(d => parseInt(d.split("-")[2])).join(", ");
    rows.push([e.name, label, dates.length, dayNums]);
  });
  const bom = "\uFEFF";
  const csv = bom + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = `work_summary_${filterYear}_${String(filterMonth+1).padStart(2,"0")}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

// ─── Main App ─────────────────────────────────────────────────────
export default function App() {
  const today = new Date();
  const [page,       setPage]       = useState("dashboard");
  const [employees,  setEmployees]  = useState(INITIAL_DATA);
  const [calYear,    setCalYear]    = useState(today.getFullYear());
  const [calMonth,   setCalMonth]   = useState(today.getMonth());
  const [form,       setForm]       = useState({ name:"", dates:[] });
  const [notif,      setNotif]      = useState(null);
  const [selDay,     setSelDay]     = useState(null);
  const [formMonth,  setFormMonth]  = useState(today.getMonth());
  const [formYear,   setFormYear]   = useState(today.getFullYear());
  const [confirmDel, setConfirmDel] = useState(null);
  const [search,     setSearch]     = useState("");
  const [sumMonth,   setSumMonth]   = useState(today.getMonth());
  const [sumYear,    setSumYear]    = useState(today.getFullYear());

  const cells     = buildCalendar(calYear,   calMonth);
  const formCells = buildCalendar(formYear,  formMonth);
  const todayStr  = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  // ── nav helpers ──
  const prevCal  = () => calMonth===0  ? (setCalYear(y=>y-1), setCalMonth(11))  : setCalMonth(m=>m-1);
  const nextCal  = () => calMonth===11 ? (setCalYear(y=>y+1), setCalMonth(0))   : setCalMonth(m=>m+1);
  const prevForm = () => formMonth===0 ? (setFormYear(y=>y-1),setFormMonth(11)) : setFormMonth(m=>m-1);
  const nextForm = () => formMonth===11? (setFormYear(y=>y+1),setFormMonth(0))  : setFormMonth(m=>m+1);
  const prevSum  = () => sumMonth===0  ? (setSumYear(y=>y-1), setSumMonth(11))  : setSumMonth(m=>m-1);
  const nextSum  = () => sumMonth===11 ? (setSumYear(y=>y+1), setSumMonth(0))   : setSumMonth(m=>m+1);

  function toggleFormDate(day) {
    if (!day) return;
    const ds = toDateStr(formYear, formMonth, day);
    setForm(f => ({ ...f, dates: f.dates.includes(ds) ? f.dates.filter(d=>d!==ds) : [...f.dates,ds] }));
  }

  function handleSubmit() {
    if (!form.name.trim())      { flash("⚠️ กรุณากรอกชื่อ-นามสกุล","error"); return; }
    if (!form.dates.length)     { flash("⚠️ กรุณาเลือกวันที่อย่างน้อย 1 วัน","error"); return; }
    const ex = employees.find(e => e.name === form.name.trim());
    if (ex) {
      setEmployees(prev => prev.map(e => e.name===form.name.trim()
        ? {...e, dates:[...new Set([...e.dates,...form.dates])]} : e));
    } else {
      setEmployees(prev => [...prev, {id:Date.now(), name:form.name.trim(), dates:[...form.dates]}]);
    }
    flash(`✅ บันทึกสำเร็จ! เลือก ${form.dates.length} วัน`,"success");
    setForm({name:"",dates:[]});
  }

  function flash(msg, type) {
    setNotif({msg,type});
    setTimeout(() => setNotif(null), 3200);
  }

  function askDel(empName, dateStr, dateLabel) { setConfirmDel({empName,dateStr,dateLabel}); }

  function doDel() {
    if (!confirmDel) return;
    const {empName,dateStr} = confirmDel;
    setEmployees(prev => prev
      .map(e => e.name===empName ? {...e, dates:e.dates.filter(d=>d!==dateStr)} : e)
      .filter(e => e.dates.length > 0)
    );
    flash(`🗑️ ลบ ${empName} ออกจากวันที่เลือกแล้ว`,"success");
    setConfirmDel(null);
  }

  function getEmpsOnDay(year, month, day) {
    if (!day) return [];
    const ds = toDateStr(year, month, day);
    return employees.filter(e => e.dates.includes(ds));
  }

  // ── Summary data ──
  const summaryData = employees
    .map(e => {
      const datesInMonth = e.dates.filter(d => {
        const [y,m] = d.split("-");
        return parseInt(y)===sumYear && parseInt(m)-1===sumMonth;
      }).sort();
      return { ...e, datesInMonth };
    })
    .filter(e => e.datesInMonth.length > 0)
    .filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || search==="");

  const totalDays = new Set(employees.flatMap(e=>e.dates)).size;
  const totalRegs = employees.reduce((a,e)=>a+e.dates.length,0);

  // ── nav items ──
  const NAV = [
    {id:"dashboard", icon:"🗓️", label:"ปฏิทินรวม"},
    {id:"summary",   icon:"📊", label:"สรุปรายคน"},
    {id:"register",  icon:"✏️", label:"ลงทะเบียน"},
  ];

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)",fontFamily:"'Sarabun','Noto Sans Thai',sans-serif",color:"#e2e8f0"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;}
        @keyframes notifIn{from{opacity:0;transform:translateX(-50%) translateY(-16px) scale(0.9)}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .page-in{animation:fadeUp 0.3s ease both;}
        .day-cell:hover{transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,0.35);}
        .mini-day:hover{background:rgba(255,255,255,0.1)!important;}
        .nav-btn:hover{opacity:0.85;}
        .row-hover:hover{background:rgba(255,255,255,0.06)!important;}
        .export-btn:hover{filter:brightness(1.12);}
        input:focus{border-color:#0ea5e9!important;box-shadow:0 0 0 3px rgba(14,165,233,0.2);outline:none;}
        button:active{transform:scale(0.97);}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-thumb{background:#334155;border-radius:3px;}

        /* ─── PRINT STYLES ─── */
        @media print {
          body { background: #fff !important; color: #000 !important; font-family: 'Sarabun', sans-serif; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          header { display: none !important; }
          #summary-print-area {
            background: #fff !important;
            color: #000 !important;
            padding: 24px !important;
            border: none !important;
          }
          #summary-print-area h2 { color: #000 !important; font-size: 20px; margin-bottom: 6px; }
          #summary-print-area .print-sub { color: #555 !important; font-size: 13px; margin-bottom: 20px; }
          #summary-print-area table { width: 100%; border-collapse: collapse; font-size: 13px; }
          #summary-print-area th { background: #1e40af !important; color: #fff !important; padding: 8px 12px; text-align: left; }
          #summary-print-area td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #000 !important; }
          #summary-print-area tr:nth-child(even) td { background: #f8fafc !important; }
          #summary-print-area .day-pill { background: #e0f2fe !important; color: #0369a1 !important; border: 1px solid #bae6fd; border-radius: 5px; padding: 1px 6px; font-size: 12px; display: inline-block; margin: 2px; }
          #summary-print-area .emp-avatar-print { background: #1d4ed8 !important; color: #fff !important; border-radius: 8px; padding: 2px 8px; font-weight: 700; margin-right: 8px; }
        }
      `}</style>

      {/* ── Confirm Delete Modal ── */}
      {confirmDel && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div style={{background:"#1e293b",border:"1px solid rgba(255,255,255,0.12)",borderRadius:24,padding:28,maxWidth:360,width:"100%",boxShadow:"0 24px 64px rgba(0,0,0,0.6)",animation:"fadeUp 0.25s ease both"}}>
            <div style={{fontSize:36,textAlign:"center",marginBottom:14}}>🗑️</div>
            <div style={{fontSize:16,fontWeight:700,color:"#fff",textAlign:"center",marginBottom:8}}>ยืนยันการลบ</div>
            <div style={{fontSize:13,color:"#94a3b8",textAlign:"center",marginBottom:22,lineHeight:1.7}}>
              ต้องการลบ <span style={{color:"#f87171",fontWeight:600}}>{confirmDel.empName}</span><br/>
              ออกจากวันที่ <span style={{color:"#38bdf8",fontWeight:600}}>{confirmDel.dateLabel}</span> ใช่หรือไม่?
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setConfirmDel(null)} style={{flex:1,padding:"11px 0",borderRadius:14,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"#94a3b8",fontSize:13,fontWeight:600,cursor:"pointer"}}>ยกเลิก</button>
              <button onClick={doDel} style={{flex:1,padding:"11px 0",borderRadius:14,background:"linear-gradient(135deg,#ef4444,#dc2626)",border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",boxShadow:"0 0 16px rgba(239,68,68,0.35)"}}>🗑️ ลบเลย</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Notification ── */}
      {notif && (
        <div style={{position:"fixed",top:68,left:"50%",transform:"translateX(-50%)",zIndex:100,animation:"notifIn 0.4s cubic-bezier(0.34,1.56,0.64,1)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 22px",borderRadius:18,background:notif.type==="success"?"#10b981":"#ef4444",color:"#fff",fontSize:14,fontWeight:600,boxShadow:"0 8px 32px rgba(0,0,0,0.4)",whiteSpace:"nowrap"}}>
            {notif.msg}
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <header className="no-print" style={{background:"rgba(15,23,42,0.88)",backdropFilter:"blur(14px)",borderBottom:"1px solid rgba(255,255,255,0.07)",position:"sticky",top:0,zIndex:40}}>
        <div style={{maxWidth:1040,margin:"0 auto",padding:"0 16px",display:"flex",alignItems:"center",justifyContent:"space-between",height:58}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:38,height:38,borderRadius:12,background:"linear-gradient(135deg,#0ea5e9,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,boxShadow:"0 0 16px rgba(139,92,246,0.4)"}}>💼</div>
            <div>
              <div style={{fontSize:15,fontWeight:700,color:"#fff",lineHeight:1}}>WorkReg</div>
              <div style={{fontSize:11,color:"#64748b",marginTop:2}}>ระบบลงทะเบียนวันทำงาน</div>
            </div>
          </div>
          <nav style={{display:"flex",gap:4}}>
            {NAV.map(n=>(
              <button key={n.id} className="nav-btn" onClick={()=>setPage(n.id)}
                style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer",border:"none",background:page===n.id?"linear-gradient(135deg,#0ea5e9,#8b5cf6)":"transparent",color:page===n.id?"#fff":"#94a3b8",transition:"all 0.2s"}}>
                {n.icon} {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main style={{maxWidth:1040,margin:"0 auto",padding:"22px 16px"}}>

        {/* ══════════ DASHBOARD ══════════ */}
        {page==="dashboard" && (
          <div className="page-in">
            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
              {[
                {label:"พนักงานทั้งหมด",  value:employees.length, icon:"👥", grad:"linear-gradient(135deg,#0ea5e9,#06b6d4)"},
                {label:"วันที่มีลงทะเบียน",value:totalDays,         icon:"📅", grad:"linear-gradient(135deg,#8b5cf6,#6366f1)"},
                {label:"การลงทะเบียนรวม", value:totalRegs,          icon:"✅", grad:"linear-gradient(135deg,#10b981,#14b8a6)"},
              ].map((st,i)=>(
                <div key={i} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:18,padding:"16px 18px",display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:44,height:44,borderRadius:12,background:st.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{st.icon}</div>
                  <div>
                    <div style={{fontSize:26,fontWeight:800,color:"#fff"}}>{st.value}</div>
                    <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{st.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Calendar */}
            <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:24,padding:24}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
                <button onClick={prevCal} style={{width:34,height:34,borderRadius:10,cursor:"pointer",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",fontSize:15,color:"#cbd5e1"}}>◀</button>
                <div style={{textAlign:"center"}}>
                  <div style={{fontSize:20,fontWeight:700,color:"#fff"}}>{MONTHS_TH[calMonth]}</div>
                  <div style={{fontSize:12,color:"#64748b"}}>พ.ศ. {calYear+543}</div>
                </div>
                <button onClick={nextCal} style={{width:34,height:34,borderRadius:10,cursor:"pointer",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",fontSize:15,color:"#cbd5e1"}}>▶</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",marginBottom:6}}>
                {DAYS_TH.map((d,i)=>(
                  <div key={i} style={{textAlign:"center",fontSize:11,fontWeight:600,padding:"4px 0",color:i===0?"#f87171":i===6?"#38bdf8":"#475569"}}>{d}</div>
                ))}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5}}>
                {cells.map((day,idx)=>{
                  const emps  = getEmpsOnDay(calYear,calMonth,day);
                  const ds    = day ? toDateStr(calYear,calMonth,day) : null;
                  const isToday = ds===todayStr, isSel = selDay===ds, col = idx%7;
                  return (
                    <div key={idx} className={day?"day-cell":""} onClick={()=>day&&setSelDay(isSel?null:ds)}
                      style={{borderRadius:12,padding:"6px 5px",minHeight:76,cursor:day?"pointer":"default",visibility:day?"visible":"hidden",
                        background:isToday?"rgba(14,165,233,0.12)":isSel?"rgba(139,92,246,0.12)":"rgba(255,255,255,0.04)",
                        border:isToday?"2px solid #0ea5e9":isSel?"2px solid #8b5cf6":"1px solid rgba(255,255,255,0.07)",
                        transition:"transform 0.15s,box-shadow 0.15s"}}>
                      {day&&<>
                        <span style={{fontSize:12,fontWeight:600,marginBottom:4,display:"block",color:isToday?"#38bdf8":col===0?"#f87171":col===6?"#38bdf8":"#cbd5e1"}}>{day}</span>
                        {emps.slice(0,2).map((e,i)=>{
                          const c=colorOf(e.name,employees);
                          const dateLabel=`${parseInt(ds.split("-")[2])} ${MONTHS_TH[parseInt(ds.split("-")[1])-1]}`;
                          return (
                            <div key={i} style={{display:"flex",alignItems:"center",background:c.bg,borderRadius:6,marginBottom:2,overflow:"hidden"}}>
                              <span style={{fontSize:9,padding:"2px 4px",color:"#fff",fontWeight:500,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.name.split(" ")[0]}</span>
                              <button onClick={ev=>{ev.stopPropagation();askDel(e.name,ds,dateLabel);}}
                                style={{background:"rgba(0,0,0,0.25)",border:"none",color:"#fff",cursor:"pointer",fontSize:8,padding:"2px 4px",lineHeight:1,flexShrink:0}}
                                title={`ลบ ${e.name}`}>❌</button>
                            </div>
                          );
                        })}
                        {emps.length>2&&<span style={{fontSize:9,color:"#64748b",paddingLeft:4}}>+{emps.length-2} คน</span>}
                      </>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detail panel */}
            {selDay&&(()=>{
              const emps=employees.filter(e=>e.dates.includes(selDay));
              const [sy,sm,sd]=selDay.split("-");
              return (
                <div className="page-in" style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:18,padding:20,marginTop:14}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:40,height:40,borderRadius:12,background:"linear-gradient(135deg,#0ea5e9,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🕐</div>
                      <div>
                        <div style={{fontSize:15,fontWeight:600,color:"#fff"}}>{parseInt(sd)} {MONTHS_TH[parseInt(sm)-1]} พ.ศ. {parseInt(sy)+543}</div>
                        <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{emps.length} คนลงทะเบียน</div>
                      </div>
                    </div>
                    <button onClick={()=>setSelDay(null)} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:18,padding:4}}>✕</button>
                  </div>
                  {emps.length===0
                    ?<div style={{textAlign:"center",color:"#475569",fontSize:13,padding:"12px 0"}}>ไม่มีพนักงานลงทะเบียนในวันนี้</div>
                    :<div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                      {emps.map((e,i)=>{
                        const c=colorOf(e.name,employees);
                        const dateLabel=`${parseInt(sd)} ${MONTHS_TH[parseInt(sm)-1]}`;
                        return (
                          <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px 7px 14px",borderRadius:12,background:c.light,border:`1px solid ${c.bg}`}}>
                            <span style={{color:"#fff",fontSize:13,fontWeight:500}}>{e.name}</span>
                            <button onClick={()=>askDel(e.name,selDay,dateLabel)}
                              style={{background:"rgba(239,68,68,0.2)",border:"1px solid rgba(239,68,68,0.4)",borderRadius:8,color:"#fca5a5",cursor:"pointer",fontSize:11,padding:"2px 6px",lineHeight:1.4}}
                              title={`ลบ ${e.name}`}>🗑️</button>
                          </div>
                        );
                      })}
                    </div>
                  }
                </div>
              );
            })()}
          </div>
        )}

        {/* ══════════ SUMMARY ══════════ */}
        {page==="summary" && (
          <div className="page-in" id="summary-print-area">
            {/* Header row */}
            <div className="no-print" style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12,marginBottom:20}}>
              <div>
                <div style={{fontSize:24,fontWeight:800,color:"#fff",marginBottom:4}}>📊 สรุปรายคน</div>
                <div style={{fontSize:13,color:"#64748b"}}>สรุปวันทำงานแต่ละคนในเดือนที่เลือก</div>
              </div>
              {/* Export buttons */}
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <button className="export-btn" onClick={()=>exportCSV(employees,sumMonth,sumYear)}
                  style={{display:"flex",alignItems:"center",gap:7,padding:"10px 16px",borderRadius:13,background:"linear-gradient(135deg,#10b981,#059669)",border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",boxShadow:"0 0 14px rgba(16,185,129,0.3)",transition:"filter 0.2s"}}>
                  📥 Export CSV
                </button>
                <button className="export-btn" onClick={()=>window.print()}
                  style={{display:"flex",alignItems:"center",gap:7,padding:"10px 16px",borderRadius:13,background:"linear-gradient(135deg,#6366f1,#4f46e5)",border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",boxShadow:"0 0 14px rgba(99,102,241,0.3)",transition:"filter 0.2s"}}>
                  🖨️ Print / PDF
                </button>
              </div>
            </div>

            {/* Print header (shown only on print) */}
            <div className="print-only" style={{display:"none",marginBottom:16}}>
              <h2 style={{margin:0}}>📊 สรุปรายคน — WorkReg</h2>
              <div className="print-sub">{MONTHS_TH[sumMonth]} พ.ศ. {sumYear+543} · พิมพ์วันที่ {today.toLocaleDateString("th-TH")}</div>
            </div>

            {/* Controls: month picker + search */}
            <div className="no-print" style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",marginBottom:18}}>
              {/* Month nav */}
              <div style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,padding:"8px 14px"}}>
                <button onClick={prevSum} style={{background:"none",border:"none",color:"#94a3b8",cursor:"pointer",fontSize:16,lineHeight:1,padding:0}}>◀</button>
                <span style={{fontSize:14,fontWeight:600,color:"#fff",minWidth:120,textAlign:"center"}}>{MONTHS_TH[sumMonth]} {sumYear+543}</span>
                <button onClick={nextSum} style={{background:"none",border:"none",color:"#94a3b8",cursor:"pointer",fontSize:16,lineHeight:1,padding:0}}>▶</button>
              </div>
              {/* Search */}
              <div style={{flex:1,minWidth:200,position:"relative"}}>
                <span style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",fontSize:14}}>🔍</span>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ค้นหาชื่อพนักงาน..."
                  style={{width:"100%",background:"rgba(15,23,42,0.8)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:13,padding:"10px 14px 10px 36px",color:"#fff",fontSize:13,transition:"border 0.2s"}}/>
              </div>
            </div>

            {/* Table */}
            <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:20,overflow:"hidden"}}>
              {/* Table head */}
              <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 4fr",background:"rgba(14,165,233,0.12)",borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
                {["👤 ชื่อพนักงาน","📅 จำนวนวัน","📆 วันที่ลงทะเบียน"].map((h,i)=>(
                  <div key={i} style={{padding:"12px 16px",fontSize:12,fontWeight:700,color:"#7dd3fc",letterSpacing:"0.03em"}}>{h}</div>
                ))}
              </div>

              {summaryData.length===0 ? (
                <div style={{textAlign:"center",padding:"48px 24px",color:"#475569"}}>
                  <div style={{fontSize:36,marginBottom:12}}>🗂️</div>
                  <div style={{fontSize:14,fontWeight:500}}>ไม่พบข้อมูลในเดือนนี้</div>
                  <div style={{fontSize:12,marginTop:6}}>ลองเปลี่ยนเดือน หรือเพิ่มการลงทะเบียนใหม่</div>
                </div>
              ) : summaryData.map((e,i)=>{
                const c = colorOf(e.name, employees);
                return (
                  <div key={e.id} className="row-hover" style={{display:"grid",gridTemplateColumns:"2fr 1fr 4fr",borderBottom:i<summaryData.length-1?"1px solid rgba(255,255,255,0.05)":"none",transition:"background 0.15s",background:i%2===0?"rgba(255,255,255,0.015)":"transparent"}}>
                    {/* Name */}
                    <div style={{padding:"14px 16px",display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:32,height:32,borderRadius:9,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:13,fontWeight:700,flexShrink:0}}>{e.name.charAt(0)}</div>
                      <span style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>{e.name}</span>
                    </div>
                    {/* Count */}
                    <div style={{padding:"14px 16px",display:"flex",alignItems:"center"}}>
                      <span style={{background:c.light,border:`1px solid ${c.bg}`,color:c.text,fontSize:13,fontWeight:700,padding:"4px 12px",borderRadius:20}}>
                        {e.datesInMonth.length} วัน
                      </span>
                    </div>
                    {/* Date pills */}
                    <div style={{padding:"12px 16px",display:"flex",flexWrap:"wrap",gap:5,alignItems:"center"}}>
                      {e.datesInMonth.map((d,j)=>{
                        const dayNum = parseInt(d.split("-")[2]);
                        return (
                          <span key={j} className="day-pill" style={{fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:8,background:c.light,border:`1px solid ${c.bg}`,color:c.text}}>
                            {dayNum}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer summary */}
            {summaryData.length>0&&(
              <div style={{display:"flex",gap:12,marginTop:14,flexWrap:"wrap"}}>
                {[
                  {label:"พนักงานที่มาในเดือนนี้", value:`${summaryData.length} คน`, icon:"👥"},
                  {label:"รวมวันทำงานทั้งหมด", value:`${summaryData.reduce((a,e)=>a+e.datesInMonth.length,0)} วัน`, icon:"📅"},
                ].map((s,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,padding:"10px 18px"}}>
                    <span style={{fontSize:18}}>{s.icon}</span>
                    <div>
                      <div style={{fontSize:16,fontWeight:800,color:"#fff"}}>{s.value}</div>
                      <div style={{fontSize:11,color:"#64748b"}}>{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════ REGISTER ══════════ */}
        {page==="register" && (
          <div className="page-in" style={{maxWidth:620,margin:"0 auto"}}>
            <div style={{fontSize:24,fontWeight:800,color:"#fff",marginBottom:4}}>✏️ ลงทะเบียนวันทำงาน</div>
            <div style={{fontSize:13,color:"#64748b",marginBottom:20}}>กรอกชื่อและเลือกวันที่ต้องการเข้าทำงาน</div>

            <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:24,padding:24}}>
              <div style={{marginBottom:20}}>
                <label style={{display:"block",fontSize:13,fontWeight:500,color:"#cbd5e1",marginBottom:8}}>👤 ชื่อ-นามสกุล</label>
                <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="เช่น สมชาย ใจดี"
                  style={{width:"100%",background:"rgba(15,23,42,0.8)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:14,padding:"12px 16px",color:"#fff",fontSize:14,transition:"border 0.2s"}}/>
              </div>

              <div style={{marginBottom:20}}>
                <label style={{display:"block",fontSize:13,fontWeight:500,color:"#cbd5e1",marginBottom:8}}>📅 เลือกวันที่เข้าทำงาน (คลิกได้หลายวัน)</label>
                <div style={{background:"rgba(15,23,42,0.6)",borderRadius:18,padding:16,border:"1px solid rgba(255,255,255,0.07)"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                    <button onClick={prevForm} style={{width:28,height:28,borderRadius:8,cursor:"pointer",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.08)",fontSize:13,color:"#94a3b8"}}>◀</button>
                    <span style={{fontSize:13,fontWeight:600,color:"#fff"}}>{MONTHS_TH[formMonth]} {formYear+543}</span>
                    <button onClick={nextForm} style={{width:28,height:28,borderRadius:8,cursor:"pointer",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.08)",fontSize:13,color:"#94a3b8"}}>▶</button>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
                    {DAYS_TH.map((d,i)=>(
                      <div key={i} style={{textAlign:"center",fontSize:10,fontWeight:600,paddingBottom:6,color:i===0?"#f87171":i===6?"#38bdf8":"#475569"}}>{d}</div>
                    ))}
                    {formCells.map((day,idx)=>{
                      const ds=day?toDateStr(formYear,formMonth,day):null;
                      const sel=ds&&form.dates.includes(ds), isTdy=ds===todayStr;
                      return (
                        <div key={idx} className={day&&!sel?"mini-day":""} onClick={()=>toggleFormDate(day)}
                          style={{aspectRatio:"1/1",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:500,cursor:day?"pointer":"default",visibility:day?"visible":"hidden",
                            background:sel?"linear-gradient(135deg,#0ea5e9,#8b5cf6)":isTdy?"rgba(14,165,233,0.15)":"transparent",
                            color:sel?"#fff":isTdy?"#38bdf8":"#94a3b8",
                            border:isTdy&&!sel?"1px solid #0ea5e9":"1px solid transparent",
                            boxShadow:sel?"0 2px 10px rgba(139,92,246,0.4)":"none",transition:"all 0.15s"}}>
                          {day}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {form.dates.length>0&&(
                <div style={{marginBottom:20}}>
                  <label style={{display:"block",fontSize:13,fontWeight:500,color:"#cbd5e1",marginBottom:8}}>🗒️ วันที่เลือกไว้ ({form.dates.length} วัน)</label>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                    {form.dates.slice().sort().map((d,i)=>{
                      const [sy,sm,sd]=d.split("-");
                      return (
                        <div key={i} style={{display:"flex",alignItems:"center",gap:6,background:"rgba(14,165,233,0.15)",border:"1px solid rgba(14,165,233,0.35)",color:"#7dd3fc",fontSize:11,padding:"6px 10px",borderRadius:10}}>
                          📆 {parseInt(sd)} {MONTHS_TH[parseInt(sm)-1]}
                          <button onClick={()=>setForm(f=>({...f,dates:f.dates.filter(x=>x!==d)}))} style={{background:"none",border:"none",color:"#7dd3fc",cursor:"pointer",fontSize:13,padding:0,lineHeight:1}}>✕</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"4px 0 20px"}}/>
              <button onClick={handleSubmit} style={{width:"100%",padding:14,borderRadius:18,background:"linear-gradient(135deg,#0ea5e9,#8b5cf6)",color:"#fff",fontWeight:700,fontSize:14,border:"none",cursor:"pointer",boxShadow:"0 0 24px rgba(139,92,246,0.4)",transition:"opacity 0.2s"}}>
                ✅ บันทึกการลงทะเบียน
              </button>
            </div>

            {employees.length>0&&(
              <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:24,padding:24,marginTop:20}}>
                <div style={{fontSize:14,fontWeight:600,color:"#cbd5e1",marginBottom:14}}>👥 พนักงานที่ลงทะเบียนแล้ว ({employees.length} คน)</div>
                {employees.map((e,i)=>{
                  const c=COLORS[i%COLORS.length];
                  return (
                    <div key={e.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 14px",borderRadius:12,background:"rgba(15,23,42,0.6)",border:"1px solid rgba(255,255,255,0.06)",marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center"}}>
                        <div style={{width:34,height:34,borderRadius:10,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:13,fontWeight:700,marginRight:12,flexShrink:0}}>{e.name.charAt(0)}</div>
                        <span style={{fontSize:13,color:"#e2e8f0"}}>{e.name}</span>
                      </div>
                      <span style={{fontSize:11,color:"#94a3b8",background:"rgba(255,255,255,0.07)",padding:"3px 10px",borderRadius:8}}>📅 {e.dates.length} วัน</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
