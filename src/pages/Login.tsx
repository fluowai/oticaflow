import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { motion } from "motion/react";

export default function Login({ setUser }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao fazer login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-[#E2E8F0]"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2">Ótica<span className="text-[#3B82F6]">Flow</span></h1>
          <p className="text-[#64748B]">Bem-vindo de volta! Entre na sua conta.</p>
        </div>

        {error && <div className="mb-6 p-4 bg-[#FEF2F2] text-[#EF4444] rounded-xl text-sm font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent transition-all outline-none"
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#334155] mb-2">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent transition-all outline-none"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-4 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#2563EB] transition-all shadow-lg shadow-[#3B82F6]/20"
          >
            Entrar
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-[#64748B]">
          Não tem uma conta? <Link to="/register" className="text-[#3B82F6] font-bold hover:underline">Cadastre-se</Link>
        </p>
      </motion.div>
    </div>
  );
}
