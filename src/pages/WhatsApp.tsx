import { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  Search, 
  MoreVertical, 
  Phone, 
  User, 
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import { io, Socket } from "socket.io-client";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "motion/react";

export default function WhatsApp({ user }: any) {
  const [qr, setQr] = useState<string | null>(null);
  const [status, setStatus] = useState("disconnected");
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [inputText, setInputText] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    socketRef.current = io();
    const socket = socketRef.current;

    socket.on(`whatsapp:qr:${user.tenantId}`, async (qrData) => {
      const url = await QRCode.toDataURL(qrData);
      setQr(url);
      setStatus("qr_ready");
    });

    socket.on(`whatsapp:status:${user.tenantId}`, (newStatus) => {
      setStatus(newStatus);
      if (newStatus === "connected") setQr(null);
    });

    socket.on(`whatsapp:message:${user.tenantId}`, (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user.tenantId]);

  const connect = async () => {
    try {
      setStatus("connecting");
      await api.post("/whatsapp/connect");
    } catch (err) {
      console.error("Erro ao conectar WhatsApp", err);
      setStatus("disconnected");
    }
  };

  const analyzeWithAI = async (text: string) => {
    setIsAnalyzing(true);
    try {
      const { data } = await api.post("/ai/analyze", { text });
      setAiAnalysis(data.analysis);
    } catch (err) {
      console.error("Erro na análise de IA", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const chats = Array.from(new Set(messages.map(m => m.from))).map(from => {
    const lastMsg = messages.filter(m => m.from === from).pop();
    return {
      id: from,
      name: lastMsg.pushName,
      lastText: lastMsg.text,
      timestamp: lastMsg.timestamp
    };
  });

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#0F172A]">WhatsApp Integrado</h2>
          <p className="text-[#64748B]">Atendimento em tempo real com inteligência artificial.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className={`flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider ${
            status === "connected" ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEF2F2] text-[#991B1B]"
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${status === "connected" ? "bg-[#166534]" : "bg-[#991B1B] animate-pulse"}`} />
            {status === "connected" ? "Conectado" : "Desconectado"}
          </div>
          {status !== "connected" && (
            <button 
              onClick={connect}
              disabled={status === "connecting"}
              className="flex items-center px-6 py-2 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#2563EB] transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${status === "connecting" ? "animate-spin" : ""}`} />
              Conectar
            </button>
          )}
        </div>
      </header>

      {status === "qr_ready" && qr && (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-10">
          <div className="bg-white p-6 rounded-3xl shadow-2xl border border-[#E2E8F0] mb-8">
            <img src={qr} alt="WhatsApp QR Code" className="w-64 h-64" />
          </div>
          <h3 className="text-2xl font-bold text-[#0F172A] mb-2">Escaneie o QR Code</h3>
          <p className="text-[#64748B] text-center max-w-md">Abra o WhatsApp no seu celular, vá em Aparelhos Conectados e escaneie o código acima.</p>
        </div>
      )}

      {status === "connected" && (
        <div className="flex-1 flex bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          {/* Sidebar Chats */}
          <div className="w-80 border-r border-[#E2E8F0] flex flex-col">
            <div className="p-4 border-b border-[#E2E8F0]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input 
                  type="text" 
                  placeholder="Buscar conversas..." 
                  className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#3B82F6]"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {chats.map((chat) => (
                <button 
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full p-4 flex items-center hover:bg-[#F8FAFC] transition-colors border-b border-[#F1F5F9] ${selectedChat?.id === chat.id ? "bg-[#EFF6FF]" : ""}`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#E2E8F0] flex items-center justify-center text-[#64748B] font-bold mr-3">
                    {chat.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-[#0F172A] truncate">{chat.name}</span>
                      <span className="text-[10px] text-[#94A3B8]">Agora</span>
                    </div>
                    <p className="text-xs text-[#64748B] truncate">{chat.lastText}</p>
                  </div>
                </button>
              ))}
              {chats.length === 0 && (
                <div className="p-10 text-center text-[#94A3B8] space-y-2">
                  <MessageSquare className="w-12 h-12 mx-auto opacity-20" />
                  <p className="text-sm">Nenhuma conversa ativa</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-[#F8FAFC]">
            {selectedChat ? (
              <>
                <header className="p-4 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-[#E2E8F0] flex items-center justify-center text-[#64748B] font-bold mr-3">
                      {selectedChat.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#0F172A]">{selectedChat.name}</h4>
                      <p className="text-xs text-[#10B981]">Online</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => analyzeWithAI(messages.filter(m => m.from === selectedChat.id).map(m => m.text).join("\n"))}
                      disabled={isAnalyzing}
                      className="flex items-center px-4 py-2 bg-[#8B5CF6] text-white text-xs font-bold rounded-xl hover:bg-[#7C3AED] transition-all shadow-lg shadow-[#8B5CF6]/20 disabled:opacity-50"
                    >
                      <Sparkles className={`w-4 h-4 mr-2 ${isAnalyzing ? "animate-spin" : ""}`} />
                      IA Analisar
                    </button>
                    <button className="p-2 text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-all">
                      <Phone className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-all">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {aiAnalysis && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-[#8B5CF6] text-white p-4 rounded-2xl shadow-lg mb-6 relative group"
                      >
                        <div className="flex items-center mb-2">
                          <Sparkles className="w-4 h-4 mr-2" />
                          <span className="text-xs font-bold uppercase tracking-wider">Insight da IA</span>
                        </div>
                        <p className="text-sm leading-relaxed">{aiAnalysis}</p>
                        <button onClick={() => setAiAnalysis(null)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {messages.filter(m => m.from === selectedChat.id).map((msg, i) => (
                    <div key={i} className="flex flex-col">
                      <div className="max-w-[70%] bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-[#E2E8F0]">
                        <p className="text-sm text-[#334155]">{msg.text}</p>
                        <span className="text-[10px] text-[#94A3B8] mt-2 block text-right">
                          {new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-white border-t border-[#E2E8F0]">
                  <div className="flex items-center space-x-4">
                    <input 
                      type="text" 
                      placeholder="Digite sua mensagem..." 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      className="flex-1 px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl outline-none focus:ring-2 focus:ring-[#3B82F6]"
                    />
                    <button className="p-3 bg-[#3B82F6] text-white rounded-xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20">
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-[#94A3B8] space-y-4">
                <div className="w-20 h-20 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shadow-sm">
                  <MessageSquare className="w-10 h-10 opacity-20" />
                </div>
                <div className="text-center">
                  <h4 className="font-bold text-[#0F172A]">Selecione uma conversa</h4>
                  <p className="text-sm">Escolha um cliente para iniciar o atendimento.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {status === "disconnected" && (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-10 space-y-6">
          <div className="w-24 h-24 rounded-full bg-[#FEF2F2] flex items-center justify-center text-[#EF4444]">
            <AlertCircle className="w-12 h-12" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-bold text-[#0F172A]">WhatsApp Desconectado</h3>
            <p className="text-[#64748B] max-w-md mx-auto">Conecte seu WhatsApp para automatizar atendimentos, enviar lembretes e usar nossa IA de vendas.</p>
          </div>
          <button 
            onClick={connect}
            className="flex items-center px-8 py-4 bg-[#3B82F6] text-white font-bold rounded-2xl hover:bg-[#2563EB] transition-all shadow-xl shadow-[#3B82F6]/20"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Conectar Agora
          </button>
        </div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
  )
}
