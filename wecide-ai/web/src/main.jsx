import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Bot, Send, Sparkles, ShieldCheck, Menu, Plus, MessageSquare, Settings2 } from "lucide-react";
import "./style.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("ru");
  const t = language === "ru"
    ? { subtitle:"Твой ИИ-агент", newChat:"Новый чат", welcome:"Чем займёмся?", hint:"Опиши задачу — WECIDE AI поможет спланировать и выполнить её.", placeholder:"Напиши WECIDE AI...", send:"Отправить", secure:"Важные действия — только после твоего подтверждения", thinking:"Думаю…", empty:"Начни с вопроса или задачи." }
    : { subtitle:"Your AI agent", newChat:"New chat", welcome:"What are we building?", hint:"Describe a task — WECIDE AI will help plan and work through it.", placeholder:"Message WECIDE AI...", send:"Send", secure:"Important actions require your approval", thinking:"Thinking…", empty:"Start with a question or task." };
  async function send() {
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...messages, { role:"user", content:text }];
    setMessages(next); setDraft(""); setBusy(true); setError("");
    try {
      const r = await fetch("/api/chat", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ messages:next }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      setMessages([...next, { role:"assistant", content:data.reply }]);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Bot size={23}/></div><div><b>WECIDE AI</b><small>{t.subtitle}</small></div></div>
      <button className="new-chat" onClick={()=>{setMessages([]);setError("");}}><Plus size={17}/>{t.newChat}</button>
      <div className="side-label">WORKSPACE</div>
      <div className="side-item active"><MessageSquare size={17}/> AI Chat</div>
      <div className="side-item"><Sparkles size={17}/> Agent workspace <span className="soon">SOON</span></div>
      <div className="side-item"><Settings2 size={17}/> Settings <span className="soon">SOON</span></div>
      <div className="side-bottom"><ShieldCheck size={17}/><span>{t.secure}</span></div>
    </aside>
    <main className="main">
      <header><button className="mobile-menu"><Menu/></button><div className="top-status"><span className="status-dot"/> WECIDE AI <span className="slash">/</span> Workspace</div><button className="lang" onClick={()=>setLanguage(language==="ru"?"en":"ru")}>{language.toUpperCase()}</button></header>
      <section className="conversation">
        {messages.length===0 ? <div className="welcome"><div className="orb"><Sparkles size={29}/></div><div className="eyebrow">PERSONAL AI WORKSPACE</div><h1>{t.welcome}</h1><p>{t.hint}</p><div className="suggestions"><button onClick={()=>setDraft(language==="ru"?"Помоги спланировать новое приложение":"Help me plan a new app")}>✦ {language==="ru"?"Спланировать приложение":"Plan an app"}</button><button onClick={()=>setDraft("Помоги разобраться с GitHub Actions")}>⌘ GitHub</button><button onClick={()=>setDraft(language==="ru"?"Проверь мой код и найди ошибки":"Review my code and find bugs")}>⌁ {language==="ru"?"Проверить код":"Review code"}</button></div></div>
        : <div className="messages">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="avatar">{m.role==="assistant"?<Bot size={18}/>: "Y"}</div><div><b>{m.role==="assistant"?"WECIDE AI":language==="ru"?"Ты":"You"}</b><p>{m.content}</p></div></div>)}{busy&&<div className="message assistant"><div className="avatar"><Bot size={18}/></div><div><b>WECIDE AI</b><p className="typing">{t.thinking}</p></div></div>}</div>}
        {error&&<div className="error">{error}</div>}
      </section>
      <div className="composer-wrap"><div className="composer"><textarea value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder={t.placeholder} rows={1}/><button disabled={busy||!draft.trim()} onClick={send} aria-label={t.send}><Send size={18}/></button></div><div className="composer-note"><ShieldCheck size={13}/>{t.secure}</div></div>
    </main>
  </div>;
}
createRoot(document.getElementById("root")).render(<App/>);
