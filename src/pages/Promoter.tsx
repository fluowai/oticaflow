import { useState } from "react";
import { 
  UserPlus, 
  Phone, 
  User, 
  CheckCircle2,
  ArrowRight,
  AlertCircle
} from "lucide-react";
import api from "../lib/api";
import { motion, AnimatePresence } from "motion/react";

export default function Promoter() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    // Basic phone formatting if user forgets 55
    let formattedPhone = phone.replace(/\D/g, "");
    if (formattedPhone.length === 11 && !formattedPhone.startsWith("55")) {
      formattedPhone = "55" + formattedPhone;
    } else if (formattedPhone.length === 10 && !formattedPhone.startsWith("55")) {
      formattedPhone = "55" + formattedPhone;
    }

    try {
      await api.post("/customers", {
        name,
        phone: formattedPhone,
        lifestyle: interest ? `Interesse: ${interest}` : "",
        source: "street"
      });
      
      setIsSuccess(true);
      setName("");
      setPhone("");
      setInterest("");
      
      // Reset success state after 3 seconds to allow next capture
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao salvar contato. Verifique o telefone.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-6 flex flex-col">
      <header className="py-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#3B82F6] rounded-2xl mb-4 shadow-lg shadow-[#3B82F6]/20">
          <UserPlus className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Captação Rápida</h1>
        <p className="text-[#94A3B8] mt-2">Cadastre o lead em poucos segundos.</p>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-[#1E293B] border-2 border-[#10B981] rounded-3xl p-8 text-center space-y-4"
            >
              <CheckCircle2 className="w-16 h-16 text-[#10B981] mx-auto" />
              <h2 className="text-2xl font-bold text-white">Lead Salvo!</h2>
              <p className="text-[#94A3B8]">O contato já está no sistema para a equipe de vendas.</p>
              <div className="pt-4">
                <div className="h-1 w-full bg-[#334155] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: 3, ease: "linear" }}
                    className="h-full bg-[#10B981]"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.form 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {error && (
                <div className="p-4 bg-[#450a0a] border border-[#ef4444] text-[#fca5a5] rounded-2xl flex items-center text-sm font-medium">
                  <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#94A3B8] uppercase tracking-wider ml-1">Nome do Cliente</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[#475569]" />
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: João Silva"
                    className="w-full bg-[#1E293B] border-2 border-[#334155] rounded-2xl py-5 pl-14 pr-4 text-xl font-medium focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#94A3B8] uppercase tracking-wider ml-1">WhatsApp / Telefone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[#475569]" />
                  <input 
                    type="tel" 
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="55 11 99999-9999"
                    className="w-full bg-[#1E293B] border-2 border-[#334155] rounded-2xl py-5 pl-14 pr-4 text-xl font-medium focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#94A3B8] uppercase tracking-wider ml-1">Interesse Principal</label>
                <div className="grid grid-cols-2 gap-3">
                  {["Grau", "Solar", "Lentes", "Exame"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setInterest(item)}
                      className={`py-4 rounded-2xl font-bold text-lg border-2 transition-all ${
                        interest === item 
                        ? "bg-[#3B82F6] border-[#3B82F6] text-white shadow-lg shadow-[#3B82F6]/20" 
                        : "bg-[#1E293B] border-[#334155] text-[#94A3B8] hover:border-[#475569]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-6 bg-[#3B82F6] disabled:bg-[#1E293B] disabled:text-[#475569] text-white font-black text-2xl rounded-3xl shadow-xl shadow-[#3B82F6]/20 flex items-center justify-center group transition-all active:scale-95 mt-8"
              >
                {isSubmitting ? (
                  <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    CADASTRAR AGORA
                    <ArrowRight className="w-8 h-8 ml-3 group-hover:translate-x-2 transition-transform" />
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-8 text-center text-[#475569] text-sm font-medium">
        Ótica Inteligente • Módulo Promotor
      </footer>
    </div>
  );
}
