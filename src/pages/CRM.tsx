import { useState, useEffect } from "react";
import { 
  Search, 
  UserPlus, 
  MoreVertical, 
  Phone, 
  Mail, 
  Calendar,
  Filter,
  ChevronRight,
  Sparkles,
  X,
  Activity
} from "lucide-react";
import api from "../lib/api";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

export default function CRM() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  
  const [newCustomer, setNewCustomer] = useState({ 
    name: "", 
    phone: "", 
    cpf: "", 
    lifestyle: "",
    street: "",
    number: "",
    neighborhood: "",
    city: "",
    state: "",
    zip_code: "",
    prescription: {
      od_sph: "", od_cyl: "", od_axis: "",
      oe_sph: "", oe_cyl: "", oe_axis: "",
      dp: ""
    }
  });

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const { data } = await api.get("/customers");
      setCustomers(data);
    } catch (err) {
      console.error("Erro ao buscar clientes", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/customers", newCustomer);
      setIsModalOpen(false);
      setNewCustomer({ 
        name: "", phone: "", cpf: "", lifestyle: "",
        street: "", number: "", neighborhood: "", city: "", state: "", zip_code: "",
        prescription: { od_sph: "", od_cyl: "", od_axis: "", oe_sph: "", oe_cyl: "", oe_axis: "", dp: "" }
      });
      fetchCustomers();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao cadastrar cliente");
    }
  };

  const getAiRecommendation = async (customerId: string) => {
    setIsAnalyzing(true);
    setIsAiModalOpen(true);
    setAiRecommendation("");
    try {
      const { data } = await api.get(`/ai/recommend/${customerId}`);
      setAiRecommendation(data.recommendations);
    } catch (err) {
      setAiRecommendation("Erro ao gerar recomendações. Verifique se a chave da API está configurada.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#0F172A]">CRM de Clientes</h2>
          <p className="text-[#64748B]">Gerencie seus pacientes e histórico de atendimentos.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center px-6 py-3 bg-[#3B82F6] text-white font-bold rounded-2xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
        >
          <UserPlus className="w-5 h-5 mr-2" />
          Novo Cliente
        </button>
      </header>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou telefone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-[#E2E8F0] rounded-2xl focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent outline-none transition-all shadow-sm"
          />
        </div>
        <button className="flex items-center px-6 py-4 bg-white border border-[#E2E8F0] rounded-2xl text-[#64748B] font-semibold hover:bg-[#F8FAFC] transition-all shadow-sm">
          <Filter className="w-5 h-5 mr-2" />
          Filtros
        </button>
      </div>

      {/* Customer List */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Contato</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Origem</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Data Cadastro</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-[#F8FAFC] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center font-bold text-sm mr-3">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-[#0F172A]">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm text-[#334155] flex items-center"><Phone className="w-3 h-3 mr-1 text-[#94A3B8]" /> {customer.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      customer.source === 'street' 
                        ? 'bg-[#FEF3C7] text-[#D97706]' 
                        : customer.source === 'social'
                        ? 'bg-[#DBEAFE] text-[#2563EB]'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}>
                      {customer.source === 'street' ? 'Rua' : customer.source === 'social' ? 'Social' : 'Loja'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#64748B] flex items-center">
                    <Calendar className="w-3 h-3 mr-1 text-[#94A3B8]" />
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button 
                        onClick={() => getAiRecommendation(customer.id)}
                        className="p-2 text-[#8B5CF6] hover:bg-[#F5F3FF] rounded-lg transition-all"
                        title="Recomendação de IA"
                      >
                        <Sparkles className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-all">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-[#64748B]">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Customer Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl my-8"
            >
              <div className="p-8 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#0F172A]">Novo Cliente</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-[#0F172A]">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                {error && <div className="p-4 bg-[#FEF2F2] text-[#EF4444] rounded-xl text-sm font-medium">{error}</div>}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Coluna 1: Dados Pessoais */}
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-[#64748B] uppercase tracking-wider">Dados Pessoais</h4>
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-2">Nome Completo</label>
                      <input 
                        type="text" 
                        required
                        value={newCustomer.name}
                        onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                        className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                        placeholder="Nome do paciente"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-2">Telefone (55DDDNUMERO)</label>
                      <input 
                        type="text" 
                        required
                        value={newCustomer.phone}
                        onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                        className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                        placeholder="Ex: 5511999999999"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-2">CPF</label>
                      <input 
                        type="text" 
                        value={newCustomer.cpf}
                        onChange={(e) => setNewCustomer({...newCustomer, cpf: e.target.value})}
                        className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                        placeholder="000.000.000-00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#334155] mb-2">Estilo de Vida / Obs</label>
                      <textarea 
                        value={newCustomer.lifestyle}
                        onChange={(e) => setNewCustomer({...newCustomer, lifestyle: e.target.value})}
                        className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none h-24 resize-none"
                        placeholder="Ex: Pratica esportes, trabalha muito no computador..."
                      />
                    </div>
                  </div>

                  {/* Coluna 2: Endereço */}
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-[#64748B] uppercase tracking-wider">Endereço</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-semibold text-[#334155] mb-2">CEP</label>
                        <input 
                          type="text" 
                          value={newCustomer.zip_code}
                          onChange={(e) => setNewCustomer({...newCustomer, zip_code: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="00000-000"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-semibold text-[#334155] mb-2">Rua</label>
                        <input 
                          type="text" 
                          value={newCustomer.street}
                          onChange={(e) => setNewCustomer({...newCustomer, street: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="Nome da rua"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#334155] mb-2">Número</label>
                        <input 
                          type="text" 
                          value={newCustomer.number}
                          onChange={(e) => setNewCustomer({...newCustomer, number: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="123"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#334155] mb-2">Bairro</label>
                        <input 
                          type="text" 
                          value={newCustomer.neighborhood}
                          onChange={(e) => setNewCustomer({...newCustomer, neighborhood: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="Bairro"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#334155] mb-2">Cidade</label>
                        <input 
                          type="text" 
                          value={newCustomer.city}
                          onChange={(e) => setNewCustomer({...newCustomer, city: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="Cidade"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#334155] mb-2">Estado</label>
                        <input 
                          type="text" 
                          value={newCustomer.state}
                          onChange={(e) => setNewCustomer({...newCustomer, state: e.target.value})}
                          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                          placeholder="UF"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Coluna 3: Receita */}
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-[#64748B] uppercase tracking-wider">Receita Médica</h4>
                    <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-[#E2E8F0] space-y-4">
                      <p className="text-xs font-bold text-[#3B82F6]">Olho Direito (OD)</p>
                      <div className="grid grid-cols-3 gap-2">
                        <input placeholder="Esf" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, od_sph: e.target.value}})} />
                        <input placeholder="Cil" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, od_cyl: e.target.value}})} />
                        <input placeholder="Eixo" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, od_axis: e.target.value}})} />
                      </div>
                      
                      <p className="text-xs font-bold text-[#3B82F6]">Olho Esquerdo (OE)</p>
                      <div className="grid grid-cols-3 gap-2">
                        <input placeholder="Esf" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, oe_sph: e.target.value}})} />
                        <input placeholder="Cil" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, oe_cyl: e.target.value}})} />
                        <input placeholder="Eixo" className="px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, oe_axis: e.target.value}})} />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#64748B] mb-1">DP (Distância Pupilar)</label>
                        <input placeholder="Ex: 62" className="w-full px-2 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg outline-none" onChange={(e) => setNewCustomer({...newCustomer, prescription: {...newCustomer.prescription, dp: e.target.value}})} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-[#F1F5F9] text-[#64748B] font-bold rounded-xl hover:bg-[#E2E8F0] transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
                  >
                    Salvar Cliente
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Recommendation Modal */}
      <AnimatePresence>
        {isAiModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 bg-[#8B5CF6] text-white flex items-center justify-between">
                <div className="flex items-center">
                  <Sparkles className="w-6 h-6 mr-3" />
                  <h3 className="text-2xl font-bold">Recomendação Inteligente</h3>
                </div>
                <button onClick={() => setIsAiModalOpen(false)} className="text-white/80 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8 max-h-[60vh] overflow-y-auto prose prose-slate">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Activity className="w-12 h-12 text-[#8B5CF6] animate-pulse" />
                    <p className="text-[#64748B] font-medium">Analisando histórico e receitas...</p>
                  </div>
                ) : (
                  <div className="markdown-body">
                    <ReactMarkdown>{aiRecommendation}</ReactMarkdown>
                  </div>
                )}
              </div>
              <div className="p-8 border-t border-[#E2E8F0] bg-[#F8FAFC]">
                <button 
                  onClick={() => setIsAiModalOpen(false)}
                  className="w-full py-4 bg-white border border-[#E2E8F0] text-[#64748B] font-bold rounded-xl hover:bg-[#F1F5F9] transition-all"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
