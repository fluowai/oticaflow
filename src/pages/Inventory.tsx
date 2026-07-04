import { useState, useEffect } from "react";
import { 
  Search, 
  Plus, 
  Filter, 
  Package, 
  Tag, 
  AlertCircle,
  MoreVertical,
  ChevronRight
} from "lucide-react";
import api from "../lib/api";
import { motion, AnimatePresence } from "motion/react";

export default function Inventory() {
  const [products, setProducts] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", brand: "", category: "frame", price: "", stock: "" });
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get("/products");
      setProducts(data);
    } catch (err) {
      console.error("Erro ao buscar produtos", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/products", {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock)
      });
      setIsModalOpen(false);
      setNewProduct({ name: "", brand: "", category: "frame", price: "", stock: "" });
      fetchProducts();
    } catch (err) {
      console.error("Erro ao cadastrar produto", err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#0F172A]">Estoque Inteligente</h2>
          <p className="text-[#64748B]">Controle suas armações, lentes e acessórios.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center px-6 py-3 bg-[#3B82F6] text-white font-bold rounded-2xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Novo Produto
        </button>
      </header>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou marca..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-[#E2E8F0] rounded-2xl focus:ring-2 focus:ring-[#3B82F6] outline-none transition-all shadow-sm"
          />
        </div>
        <button className="flex items-center px-6 py-4 bg-white border border-[#E2E8F0] rounded-2xl text-[#64748B] font-semibold hover:bg-[#F8FAFC] transition-all shadow-sm">
          <Filter className="w-5 h-5 mr-2" />
          Filtros
        </button>
      </div>

      {/* Product List */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Marca</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Categoria</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Preço</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Estoque</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#F8FAFC] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#94A3B8] mr-3">
                        <Package className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-[#0F172A]">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#334155]">{product.brand || "---"}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-[#EFF6FF] text-[#3B82F6] text-xs font-bold rounded-full uppercase">
                      {product.category === "frame" ? "Armação" : product.category === "lens" ? "Lente" : "Acessório"}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-[#0F172A]">R$ {product.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <span className={cn(
                        "font-bold",
                        product.stock <= 5 ? "text-[#EF4444]" : "text-[#10B981]"
                      )}>
                        {product.stock} un
                      </span>
                      {product.stock <= 5 && <AlertCircle className="w-4 h-4 ml-2 text-[#EF4444]" />}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-[#64748B]">
                    Nenhum produto cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#0F172A]">Novo Produto</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-[#0F172A]">
                  <MoreVertical className="w-6 h-6 rotate-90" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-[#334155] mb-2">Nome do Produto</label>
                  <input 
                    type="text" 
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                    placeholder="Ex: Ray-Ban Aviator"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Marca</label>
                    <input 
                      type="text" 
                      value={newProduct.brand}
                      onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                      className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                      placeholder="Marca"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Categoria</label>
                    <select 
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                      className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                    >
                      <option value="frame">Armação</option>
                      <option value="lens">Lente</option>
                      <option value="accessory">Acessório</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Preço (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                      className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#334155] mb-2">Estoque Inicial</label>
                    <input 
                      type="number" 
                      required
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                      className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] outline-none"
                      placeholder="0"
                    />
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
                    Salvar Produto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
