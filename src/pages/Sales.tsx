import { useState, useEffect } from "react";
import { 
  Search, 
  Plus, 
  ShoppingCart, 
  User, 
  CreditCard, 
  Trash2,
  CheckCircle2,
  ChevronRight
} from "lucide-react";
import api from "../lib/api";
import { motion, AnimatePresence } from "motion/react";

export default function Sales() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get("/customers"),
        api.get("/products")
      ]);
      setCustomers(custRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      console.error("Erro ao buscar dados", err);
    }
  };

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!selectedCustomer || cart.length === 0) return;
    try {
      await api.post("/sales", {
        customerId: selectedCustomer.id,
        total,
        paymentMethod,
        items: cart.map(item => ({ productId: item.id, quantity: item.quantity, price: item.price }))
      });
      setIsSuccess(true);
      setCart([]);
      setSelectedCustomer(null);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      console.error("Erro ao finalizar venda", err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-160px)]">
      {/* Product Selection */}
      <div className="lg:col-span-2 flex flex-col space-y-6 overflow-hidden">
        <header>
          <h2 className="text-3xl font-bold text-[#0F172A]">PDV / Vendas</h2>
          <p className="text-[#64748B]">Selecione os produtos e o cliente para finalizar a venda.</p>
        </header>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input 
            type="text" 
            placeholder="Buscar produtos..." 
            className="w-full pl-12 pr-4 py-4 bg-white border border-[#E2E8F0] rounded-2xl focus:ring-2 focus:ring-[#3B82F6] outline-none transition-all shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 pr-2">
          {products.map((product) => (
            <button 
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-sm hover:shadow-md hover:border-[#3B82F6] transition-all text-left group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="bg-[#F8FAFC] p-3 rounded-2xl text-[#94A3B8] group-hover:text-[#3B82F6] transition-colors">
                  <ShoppingCart className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold text-[#10B981]">R$ {product.price.toLocaleString()}</span>
              </div>
              <h4 className="font-bold text-[#0F172A] mb-1">{product.name}</h4>
              <p className="text-xs text-[#64748B]">{product.brand} • {product.stock} em estoque</p>
            </button>
          ))}
        </div>
      </div>

      {/* Checkout Sidebar */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0]">
          <h3 className="text-xl font-bold text-[#0F172A] mb-4">Carrinho</h3>
          
          {/* Customer Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#64748B] uppercase">Cliente</label>
            <select 
              className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl outline-none focus:ring-2 focus:ring-[#3B82F6]"
              onChange={(e) => setSelectedCustomer(customers.find(c => c.id === e.target.value))}
              value={selectedCustomer?.id || ""}
            >
              <option value="">Selecionar Cliente...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center justify-between group">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-[#94A3B8] mr-3">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">{item.quantity}x R$ {item.price.toLocaleString()}</p>
                </div>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-[#EF4444] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-[#94A3B8] space-y-2">
              <ShoppingCart className="w-12 h-12 opacity-20" />
              <p className="text-sm">Carrinho vazio</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#64748B] uppercase">Pagamento</label>
            <div className="grid grid-cols-3 gap-2">
              {["pix", "cartao", "dinheiro"].map(method => (
                <button 
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={cn(
                    "py-2 text-xs font-bold rounded-xl border transition-all uppercase",
                    paymentMethod === method 
                      ? "bg-[#3B82F6] text-white border-[#3B82F6]" 
                      : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#3B82F6]"
                  )}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#64748B] font-medium">Total</span>
            <span className="text-2xl font-bold text-[#0F172A]">R$ {total.toLocaleString()}</span>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={!selectedCustomer || cart.length === 0}
            className="w-full py-4 bg-[#3B82F6] text-white font-bold rounded-2xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSuccess ? <CheckCircle2 className="w-6 h-6" /> : "Finalizar Venda"}
          </button>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
