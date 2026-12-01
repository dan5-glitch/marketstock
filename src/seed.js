const { openDatabase } = require("./db");
const { hashPassword } = require("./middleware/auth");

const db = openDatabase();

const addUser = db.prepare(
  "INSERT OR IGNORE INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)"
);
addUser.run("Demo Owner", "670000000", hashPassword("demo-owner"), "owner");
addUser.run("Demo Seller", "670000001", hashPassword("demo-seller"), "seller");

const { count } = db.prepare("SELECT COUNT(*) AS count FROM products").get();
if (count === 0) {
  const addProduct = db.prepare(
    `INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  addProduct.run("Rice (1 kg)", "kg", 600, 750, 40, 10);
  addProduct.run("Cooking oil", "litre", 1000, 1300, 4, 6);
  addProduct.run("Salt (500 g)", "pack", 150, 200, 25, 8);
}

console.log("Seeded demo users and products");
