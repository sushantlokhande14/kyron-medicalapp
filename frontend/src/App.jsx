import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const API = "http://localhost:8000";

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [patient, setPatient] = useState({
    firstName: "", lastName: "", dob: "", phone: "", email: ""
  });
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleIntakeSubmit = async () => {
    if (!patient.firstName || !patient.lastName || !patient.email) return;
    try {
      const res = await axios.post(`${API}/intake`, patient);
      setSessionId(res.data.session_id);
      setMessages([{ role: "assistant", content: res.data.greeting, slots: [] }]);
      setScreen("chat");
    } catch (err) {
      console.error(err);
      setSessionId("local-test");
      setMessages([{ role: "assistant", content: `Hi ${patient.firstName}! I'm Kyron, your medical assistant. How can I help you today?`, slots: [] }]);
      setScreen("chat");
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input, slots: [] };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await axios.post(`${API}/chat`, {
        session_id: sessionId,
        message: input,
        patient
      });
      setMessages(prev => [...prev, {
        role: "assistant",
        content: res.data.reply,
        slots: res.data.slots || []
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I'm having trouble connecting. Please try again.",
        slots: []
      }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full"
          style={{background: "radial-gradient(circle, rgba(120,60,255,0.12) 0%, transparent 65%)"}} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full"
          style={{background: "radial-gradient(circle, rgba(0,80,255,0.1) 0%, transparent 65%)"}} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full"
          style={{background: "radial-gradient(circle, rgba(180,80,255,0.07) 0%, transparent 65%)"}} />
      </div>

      <AnimatePresence mode="wait">

        {/* WELCOME */}
        {screen === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="glass-strong glow-blue p-10 max-w-sm w-full text-center relative"
          >
            <div className="absolute top-0 left-[10%] right-[10%] h-px"
              style={{background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)"}} />

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="w-20 h-20 rounded-[22px] mx-auto mb-6 flex items-center justify-center"
              style={{
                background: "linear-gradient(145deg, rgba(120,60,255,0.9), rgba(0,100,255,0.9))",
                boxShadow: "0 0 40px rgba(120,60,255,0.4), 0 8px 32px rgba(0,0,0,0.4)"
              }}
            >
              <span className="text-white text-3xl font-semibold">K</span>
            </motion.div>

            <h1 className="text-3xl font-semibold text-white mb-2 tracking-tight">Kyron Medical</h1>
            <p className="text-sm mb-8" style={{color: "rgba(255,255,255,0.45)"}}>
              Your intelligent health assistant
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setScreen("intake")}
              className="apple-button w-full py-3.5 rounded-2xl font-medium text-white text-sm"
            >
              Get Started
            </motion.button>

            <p className="text-xs mt-4" style={{color: "rgba(255,255,255,0.2)"}}>
              Secure · HIPAA Compliant · Encrypted
            </p>
          </motion.div>
        )}

        {/* INTAKE */}
        {screen === "intake" && (
          <motion.div
            key="intake"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="glass-strong glow-blue p-8 max-w-sm w-full relative"
          >
            <div className="absolute top-0 left-[10%] right-[10%] h-px"
              style={{background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)"}} />

            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-white tracking-tight">Patient Intake</h2>
              <p className="text-xs mt-1" style={{color: "rgba(255,255,255,0.4)"}}>
                Step 1 of 2 · Basic Information
              </p>
            </div>

            <div className="space-y-3">
              {[
                { label: "First Name", key: "firstName", placeholder: "John", type: "text" },
                { label: "Last Name", key: "lastName", placeholder: "Doe", type: "text" },
                { label: "Date of Birth", key: "dob", placeholder: "MM/DD/YYYY", type: "text" },
                { label: "Phone Number", key: "phone", placeholder: "+1 (555) 000-0000", type: "tel" },
                { label: "Email Address", key: "email", placeholder: "john@example.com", type: "email" },
              ].map((field, i) => (
                <motion.div
                  key={field.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <label className="text-xs font-medium block mb-1.5"
                    style={{color: "rgba(255,255,255,0.5)"}}>
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={patient[field.key]}
                    onChange={(e) => setPatient(prev => ({...prev, [field.key]: e.target.value}))}
                    className="apple-input w-full px-4 py-3 rounded-xl text-sm placeholder-white/20"
                    placeholder={field.placeholder}
                  />
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleIntakeSubmit}
              className="apple-button w-full mt-6 py-3.5 rounded-2xl font-medium text-white text-sm"
            >
              Continue →
            </motion.button>
          </motion.div>
        )}

        {/* CHAT */}
        {screen === "chat" && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="glass-strong glow-blue w-full max-w-xl relative"
            style={{height: "82vh", display: "flex", flexDirection: "column"}}
          >
            <div className="absolute top-0 left-[10%] right-[10%] h-px"
              style={{background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)"}} />

            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between"
              style={{borderBottom: "1px solid rgba(255,255,255,0.06)"}}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(145deg, rgba(120,60,255,0.9), rgba(0,100,255,0.9))",
                    boxShadow: "0 0 20px rgba(120,60,255,0.3)"
                  }}>
                  <span className="text-white text-sm font-semibold">K</span>
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Kyron Assistant</p>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                      style={{boxShadow: "0 0 6px rgba(52,211,153,0.8)"}} />
                    <p className="text-xs" style={{color: "rgba(52,211,153,0.8)"}}>
                      {patient.firstName ? `Signed in as ${patient.firstName}` : "Online"}
                    </p>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white"
                style={{
                  background: "rgba(120,60,255,0.15)",
                  border: "1px solid rgba(120,60,255,0.3)",
                }}
              >
                📞 Switch to Call
              </motion.button>
            </div>

            {/* Messages */}
            <div className="flex-1 px-5 py-4 overflow-y-auto flex flex-col gap-3">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  msg.role === "user" ? (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-end"
                    >
                      <div className="px-4 py-3 rounded-2xl rounded-tr-sm max-w-xs"
                        style={{
                          background: "linear-gradient(145deg, rgba(120,60,255,0.5), rgba(0,100,255,0.5))",
                          border: "1px solid rgba(255,255,255,0.08)"
                        }}>
                        <p className="text-white text-sm leading-relaxed">{msg.content}</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-2.5"
                    >
                      <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5"
                        style={{background: "linear-gradient(145deg, rgba(120,60,255,0.9), rgba(0,100,255,0.9))"}}>
                        <span className="text-white text-xs font-semibold">K</span>
                      </div>
                      <div className="flex flex-col gap-2 max-w-xs">
                        <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
                          style={{
                            background: "rgba(255,255,255,0.07)",
                            border: "1px solid rgba(255,255,255,0.08)"
                          }}>
                          <p className="text-white text-sm leading-relaxed">{msg.content}</p>
                        </div>
                        {msg.slots && msg.slots.length > 0 && (
                          <div className="flex flex-col gap-1.5">
                            {msg.slots.map((slot, si) => (
                              <motion.button
                                key={si}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setInput(`I'd like the ${slot} slot`)}
                                className="text-left px-4 py-2.5 rounded-xl text-sm text-white font-medium"
                                style={{
                                  background: "rgba(120,60,255,0.15)",
                                  border: "1px solid rgba(120,60,255,0.3)",
                                }}
                              >
                                📅 {slot}
                              </motion.button>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )
                ))}
              </AnimatePresence>

              {/* Typing indicator */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2.5"
                >
                  <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center"
                    style={{background: "linear-gradient(145deg, rgba(120,60,255,0.9), rgba(0,100,255,0.9))"}}>
                    <span className="text-white text-xs font-semibold">K</span>
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center"
                    style={{background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.08)"}}>
                    {[0, 1, 2].map(j => (
                      <motion.div
                        key={j}
                        className="w-1.5 h-1.5 rounded-full bg-white/40"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: j * 0.2 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-4" style={{borderTop: "1px solid rgba(255,255,255,0.06)"}}>
              <div className="flex gap-2 items-center">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="apple-input flex-1 px-4 py-3 rounded-2xl text-sm placeholder-white/20"
                  placeholder="Message Kyron..."
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={sendMessage}
                  disabled={loading}
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: "linear-gradient(145deg, rgba(120,60,255,0.9), rgba(0,100,255,0.9))",
                    boxShadow: "0 0 20px rgba(120,60,255,0.3)"
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M22 2L11 13" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}