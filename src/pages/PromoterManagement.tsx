import { useState, useEffect } from "react";
import { 
  Target, 
  TrendingUp, 
  Users, 
  Calendar, 
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import api from "../lib/api";
import { motion, AnimatePresence } from "motion/react";

export default function PromoterManagement() {
  const [performance, setPerformance] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ user_id: "", target_leads: 0, month: new Date().toISOString().slice(0, 7) });
  const [promoters, setPromoters] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPerformance();
    fetchPromoters();
  }, []);

  const fetchPerformance = async () => {
    try {
      const { data } = await api.get("/promoters/performance");
      setPerformance(data);
    } catch (err) {
      console.error("Erro ao buscar performance", err);
    }
  };

  const fetchPromoters = async () => {
    try {
      const { data } = await api.get("/users");
      setPromoters(data.filter((u: any) => u.role === 'promoter'));
    } catch (err) {
      console.error("Erro ao buscar promotores", err);
    }
  };

  const handleSubmitGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/goals", newGoal);
      setIsModalOpen(false);
      fetchPerformance();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao salvar meta");
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#0F172A]">Gestão de Promotores</h2>
          <p className="text-[#64748B]">Acompanhe leads capturados e defina metas de rua.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center px-6 py-3 bg-[#3B82F6] text-white font-bold rounded-2xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Definir Meta
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {performance.map((promoter) => {
          const percentage = promoter.target > 0 ? Math.round((promoter.achieved / promoter.target) * 100) : 0;
          return (
            <div key={promoter.id} className="bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center font-bold text-xl">
                  {promoter.name.charAt(0).toUpperCase()}
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${percentage >= 100 ? 'bg-[#D1FAE5] text-[#059669]' : 'bg-[#FEF3C7] text-[#D97706]'}`}>
                  {percentage}% da Meta
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">{promoter.name}</h3>
              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#64748B]">Leads Capturados</span>
                  <span className="font-bold text-[#0F172A]">{promoter.achieved}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#64748B]">Meta Mensal</span>
                  <span className="font-bold text-[#0F172A]">{promoter.target}</span>
                </div>
                <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(percentage, 100)}%` }}
                    className={`h-full rounded-full ${percentage >= 100 ? 'bg-[#10B981]' : 'bg-[#3B82F6]'}`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl"
            >
              <div className="p-8 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#0F172A]">Definir Meta</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-[#0F172A]">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmitGoal} className="p-8 space-y-6">
                {error && <div className="p-4 bg-[#FEF2F2] text-[#EF4444] rounded-xl text-sm font-medium flex items-center"><AlertCircle className="w-5 h-5 mr-2" /> {error}</div>}
                
                <div>
                  <label className="block text-sm font-semibold text-[#334155] mb-2">Promotor</label>
                  <select 
                    required
                    value={newGoal.user_id}
                    onChange={(e) => setNewGoal({...newGoal, user_id: e.target.value})}
                    className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  >
                    <option value="">Selecione um promotor</option>
                    {promoters.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#334155] mb-2">Meta de Leads (Mensal)</label>
                  <input 
                    type="number" 
                    required
                    value={newGoal.target_leads}
                    onChange={(e) => setNewGoal({...newGoal, target_leads: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                    placeholder="Ex: 100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#334155] mb-2">Mês de Referência</label>
                  <input 
                    type="month" 
                    required
                    value={newGoal.month}
                    onChange={(e) => setNewGoal({...newGoal, month: e.target.value})}
                    className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
                >
                  Salvar Meta
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
