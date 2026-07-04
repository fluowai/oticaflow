import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Glasses,
  UserPlus
} from "lucide-react";
import { Link } from "react-router-dom";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import api from "../lib/api";

const data = [
  { name: "Seg", vendas: 4000 },
  { name: "Ter", vendas: 3000 },
  { name: "Qua", vendas: 2000 },
  { name: "Qui", vendas: 2780 },
  { name: "Sex", vendas: 1890 },
  { name: "Sáb", vendas: 2390 },
  { name: "Dom", vendas: 3490 },
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    revenue: 12500.50,
    customers: 48,
    sales: 156,
    avgTicket: 80.13
  });

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-[#0F172A]">Dashboard</h2>
        <p className="text-[#64748B]">Bem-vindo ao centro de comando da sua ótica.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Faturamento Mensal", value: `R$ ${stats.revenue.toLocaleString()}`, icon: DollarSign, color: "bg-[#3B82F6]", trend: "+12%" },
          { label: "Novos Clientes", value: stats.customers, icon: Users, color: "bg-[#10B981]", trend: "+5%" },
          { label: "Vendas Totais", value: stats.sales, icon: ShoppingCart, color: "bg-[#F59E0B]", trend: "+8%" },
          { label: "Ticket Médio", value: `R$ ${stats.avgTicket}`, icon: TrendingUp, color: "bg-[#8B5CF6]", trend: "-2%" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-2xl text-white`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`text-sm font-bold flex items-center ${stat.trend.startsWith("+") ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                {stat.trend}
                {stat.trend.startsWith("+") ? <ArrowUpRight className="w-4 h-4 ml-1" /> : <ArrowDownRight className="w-4 h-4 ml-1" />}
              </span>
            </div>
            <p className="text-sm font-medium text-[#64748B] mb-1">{stat.label}</p>
            <h3 className="text-2xl font-bold text-[#0F172A]">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-[#0F172A]">Desempenho de Vendas</h3>
            <select className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2 text-sm outline-none">
              <option>Últimos 7 dias</option>
              <option>Últimos 30 dias</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="vendas" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorVendas)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-[#E2E8F0] shadow-sm">
          <h3 className="text-xl font-bold text-[#0F172A] mb-6">Ações Rápidas</h3>
          <div className="space-y-4">
            {[
              { label: "Nova Venda", color: "bg-[#3B82F6]", icon: ShoppingCart, path: "/sales" },
              { label: "Módulo Promotor", color: "bg-[#8B5CF6]", icon: UserPlus, path: "/promoter" },
              { label: "Cadastrar Cliente", color: "bg-[#10B981]", icon: Users, path: "/crm" },
              { label: "Adicionar Produto", color: "bg-[#F59E0B]", icon: Glasses, path: "/inventory" },
            ].map((action, i) => (
              <Link 
                key={i} 
                to={action.path}
                className="w-full flex items-center p-4 rounded-2xl hover:bg-[#F8FAFC] transition-colors border border-transparent hover:border-[#E2E8F0] group"
              >
                <div className={`${action.color} p-3 rounded-xl text-white mr-4`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="font-semibold text-[#334155] group-hover:text-[#0F172A]">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
