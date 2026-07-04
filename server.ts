import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "./src/db.ts";
import { v4 as uuidv4 } from "uuid";
import { Server } from "socket.io";
import http from "http";
import { connectToWhatsApp } from "./src/whatsapp.ts";
import { GoogleGenAI } from "@google/genai";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: "*" },
  });

  app.use(cors());
  app.use(express.json());

  const whatsappConnections = new Map<string, any>();

  // --- AUTH ROUTES ---
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, tenantName } = req.body;
    try {
      const tenantId = uuidv4();
      const userId = uuidv4();
      const hashedPassword = bcrypt.hashSync(password, 10);

      db.transaction(() => {
        db.prepare("INSERT INTO tenants (id, name) VALUES (?, ?)").run(tenantId, tenantName);
        db.prepare("INSERT INTO users (id, tenant_id, name, email, password, role) VALUES (?, ?, ?, ?, ?, ?)")
          .run(userId, tenantId, name, email, hashedPassword, "admin");
      })();

      const token = jwt.sign({ userId, tenantId, role: "admin" }, JWT_SECRET);
      res.json({ token, user: { id: userId, name, email, tenantId, role: "admin" } });
    } catch (error) {
      res.status(400).json({ error: "Email already exists or invalid data" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ userId: user.id, tenantId: user.tenant_id, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, tenantId: user.tenant_id, role: user.role } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // --- MIDDLEWARE ---
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;
      next();
    } catch (error) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- BUSINESS ROUTES ---
  app.get("/api/users", authenticate, (req: any, res) => {
    const users = db.prepare("SELECT id, name, email, role, permissions FROM users WHERE tenant_id = ?").all(req.user.tenantId);
    res.json(users);
  });

  app.post("/api/users", authenticate, (req: any, res) => {
    const { name, email, password, role, permissions } = req.body;
    const id = uuidv4();
    const hashedPassword = bcrypt.hashSync(password, 10);
    try {
      db.prepare("INSERT INTO users (id, tenant_id, name, email, password, role, permissions) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(id, req.user.tenantId, name, email, hashedPassword, role || "user", JSON.stringify(permissions || []));
      res.json({ id, name, email, role });
    } catch (error) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.patch("/api/users/:id", authenticate, (req: any, res) => {
    const { role, permissions } = req.body;
    db.prepare("UPDATE users SET role = ?, permissions = ? WHERE id = ? AND tenant_id = ?")
      .run(role, JSON.stringify(permissions), req.params.id, req.user.tenantId);
    res.json({ success: true });
  });

  app.get("/api/customers", authenticate, (req: any, res) => {
    const customers = db.prepare(`
      SELECT c.*, u.name as promoter_name 
      FROM customers c 
      LEFT JOIN users u ON c.promoter_id = u.id 
      WHERE c.tenant_id = ?
    `).all(req.user.tenantId);
    res.json(customers);
  });

  app.post("/api/customers", authenticate, (req: any, res) => {
    const { name, phone, cpf, lifestyle, prescription, source, street, number, neighborhood, city, state, zip_code } = req.body;
    
    // Phone validation: 55DDDNUMERO
    const phoneRegex = /^55\d{10,11}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: "Formato de telefone inválido. Use 55DDDNUMERO" });
    }

    const id = uuidv4();
    const promoterId = req.user.role === 'promoter' ? req.user.userId : null;

    db.transaction(() => {
      db.prepare(`
        INSERT INTO customers (
          id, tenant_id, name, phone, cpf, lifestyle, source, promoter_id, 
          street, number, neighborhood, city, state, zip_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, req.user.tenantId, name, phone, cpf, lifestyle, source || 'store', promoterId,
        street, number, neighborhood, city, state, zip_code
      );
      
      if (prescription) {
        const pId = uuidv4();
        db.prepare(`
          INSERT INTO prescriptions (id, customer_id, od_sph, od_cyl, od_axis, oe_sph, oe_cyl, oe_axis, dp)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          pId, id, 
          prescription.od_sph, prescription.od_cyl, prescription.od_axis,
          prescription.oe_sph, prescription.oe_cyl, prescription.oe_axis,
          prescription.dp
        );
      }
    })();
    res.json({ id, name, phone, cpf });
  });

  // --- GOALS & PERFORMANCE ---
  app.get("/api/goals", authenticate, (req: any, res) => {
    const goals = db.prepare("SELECT * FROM goals WHERE tenant_id = ?").all(req.user.tenantId);
    res.json(goals);
  });

  app.post("/api/goals", authenticate, (req: any, res) => {
    const { user_id, target_leads, month } = req.body;
    const id = uuidv4();
    db.prepare(`
      INSERT INTO goals (id, tenant_id, user_id, target_leads, month) 
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET target_leads = excluded.target_leads
    `).run(id, req.user.tenantId, user_id, target_leads, month);
    res.json({ success: true });
  });

  app.get("/api/promoters/performance", authenticate, (req: any, res) => {
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM
    const performance = db.prepare(`
      SELECT 
        u.id, 
        u.name, 
        COALESCE(g.target_leads, 0) as target,
        (SELECT COUNT(*) FROM customers WHERE promoter_id = u.id AND strftime('%Y-%m', created_at) = ?) as achieved
      FROM users u
      LEFT JOIN goals g ON u.id = g.user_id AND g.month = ?
      WHERE u.tenant_id = ? AND u.role = 'promoter'
    `).all(month, month, req.user.tenantId);
    res.json(performance);
  });

  // --- AI RECOMMENDATION ---
  app.get("/api/ai/recommend/:customerId", authenticate, async (req: any, res) => {
    const { customerId } = req.params;
    if (!GEMINI_API_KEY) return res.status(500).json({ error: "Gemini API key not configured" });

    const customer: any = db.prepare("SELECT * FROM customers WHERE id = ? AND tenant_id = ?").get(customerId, req.user.tenantId);
    if (!customer) return res.status(404).json({ error: "Cliente não encontrado" });

    const prescription: any = db.prepare("SELECT * FROM prescriptions WHERE customer_id = ? ORDER BY date DESC LIMIT 1").get(customerId);
    const sales: any[] = db.prepare(`
      SELECT s.*, p.name as product_name, p.brand, p.category 
      FROM sales s 
      JOIN sale_items si ON s.id = si.sale_id
      JOIN products p ON si.product_id = p.id
      WHERE s.customer_id = ? AND s.tenant_id = ?
    `).all(customerId, req.user.tenantId);

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt = `
      Você é um consultor óptico sênior de uma ótica de luxo. Sua tarefa é gerar recomendações personalizadas para um cliente.
      
      DADOS DO CLIENTE:
      - Nome: ${customer.name}
      - Estilo de Vida: ${customer.lifestyle || "Não informado"}
      
      RECEITA MÉDICA (Grau):
      ${prescription ? `
      - Olho Direito (OD): Esférico ${prescription.od_sph}, Cilíndrico ${prescription.od_cyl}, Eixo ${prescription.od_axis}
      - Olho Esquerdo (OE): Esférico ${prescription.oe_sph}, Cilíndrico ${prescription.oe_cyl}, Eixo ${prescription.oe_axis}
      - DP: ${prescription.dp}
      ` : "Nenhuma receita cadastrada no momento."}
      
      HISTÓRICO DE COMPRAS RECENTES:
      ${sales.length > 0 ? sales.map(s => `- ${s.product_name} (${s.brand}) - Categoria: ${s.category}`).join("\n") : "Nenhuma compra anterior registrada."}
      
      INSTRUÇÕES:
      1. Sugira 3 combinações ideais de armação e lentes.
      2. Justifique cada escolha com base no grau (ex: lentes de alto índice para graus altos) e no estilo de vida (ex: lentes com filtro azul para quem trabalha no PC).
      3. Seja persuasivo, profissional e use uma linguagem que ajude o vendedor a fechar a venda.
      4. Formate a resposta usando Markdown (use negrito, listas e títulos).
      5. Responda em Português do Brasil.
    `;

    try {
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
      });
      res.json({ recommendations: result.text });
    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ error: "AI recommendation failed" });
    }
  });

  app.get("/api/products", authenticate, (req: any, res) => {
    const products = db.prepare("SELECT * FROM products WHERE tenant_id = ?").all(req.user.tenantId);
    res.json(products);
  });

  app.post("/api/products", authenticate, (req: any, res) => {
    const { name, brand, category, price, stock } = req.body;
    const id = uuidv4();
    db.prepare("INSERT INTO products (id, tenant_id, name, brand, category, price, stock) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, req.user.tenantId, name, brand, category, price, stock);
    res.json({ id, name, brand, category, price, stock });
  });

  app.get("/api/sales", authenticate, (req: any, res) => {
    const sales = db.prepare(`
      SELECT s.*, c.name as customer_name 
      FROM sales s 
      JOIN customers c ON s.customer_id = c.id 
      WHERE s.tenant_id = ?
      ORDER BY s.created_at DESC
    `).all(req.user.tenantId);
    res.json(sales);
  });

  app.post("/api/sales", authenticate, (req: any, res) => {
    const { customerId, total, paymentMethod, items } = req.body;
    const saleId = uuidv4();
    db.transaction(() => {
      db.prepare("INSERT INTO sales (id, tenant_id, customer_id, total, payment_method) VALUES (?, ?, ?, ?, ?)")
        .run(saleId, req.user.tenantId, customerId, total, paymentMethod);
      for (const item of items) {
        db.prepare("INSERT INTO sale_items (id, sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)")
          .run(uuidv4(), saleId, item.productId, item.quantity, item.price);
        db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.productId);
      }
    })();
    res.json({ id: saleId });
  });

  // --- WHATSAPP ROUTES ---
  app.post("/api/whatsapp/connect", authenticate, async (req: any, res) => {
    const { tenantId } = req.user;
    if (whatsappConnections.has(tenantId)) {
      return res.json({ status: "already_connecting" });
    }
    const sock = await connectToWhatsApp(io, tenantId);
    whatsappConnections.set(tenantId, sock);
    res.json({ status: "connecting" });
  });

  // --- AI ROUTES ---
  app.post("/api/ai/analyze", authenticate, async (req: any, res) => {
    const { text } = req.body;
    if (!GEMINI_API_KEY) return res.status(500).json({ error: "Gemini API key not configured" });

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt = `Analise a seguinte conversa de uma ótica e forneça um resumo, identificando a intenção do cliente (Compra, Dúvida, Suporte) e sugerindo uma resposta curta e profissional em português: \n\n${text}`;

    try {
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      res.json({ analysis: result.text });
    } catch (error) {
      res.status(500).json({ error: "AI analysis failed" });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
