import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('otica.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user', -- admin, manager, promoter, user
    permissions TEXT, -- JSON string of allowed modules
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    cpf TEXT,
    lifestyle TEXT,
    source TEXT DEFAULT 'store', -- store, street, social
    promoter_id TEXT, -- user_id of the promoter who captured
    street TEXT,
    number TEXT,
    neighborhood TEXT,
    city TEXT,
    state TEXT,
    zip_code TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (promoter_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    target_leads INTEGER NOT NULL,
    month TEXT NOT NULL, -- YYYY-MM
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    od_sph TEXT, od_cyl TEXT, od_axis TEXT,
    oe_sph TEXT, oe_cyl TEXT, oe_axis TEXT,
    dp TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    category TEXT, -- frame, lens, accessory
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    total REAL NOT NULL,
    payment_method TEXT,
    status TEXT DEFAULT 'completed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id TEXT PRIMARY KEY,
    sale_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS service_orders (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    prescription_id TEXT,
    status TEXT DEFAULT 'pending', -- pending, lab, ready, delivered
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id)
  );
`);

// Migrations for existing tables
try {
  db.exec("ALTER TABLE users ADD COLUMN permissions TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN promoter_id TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN source TEXT DEFAULT 'store'");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN street TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN number TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN neighborhood TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN city TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN state TEXT");
} catch (e) {}

try {
  db.exec("ALTER TABLE customers ADD COLUMN zip_code TEXT");
} catch (e) {}

export default db;
