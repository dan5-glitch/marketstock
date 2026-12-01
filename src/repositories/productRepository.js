function toProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    unit: row.unit,
    buyPrice: row.buy_price,
    sellPrice: row.sell_price,
    quantity: row.quantity,
    minQuantity: row.min_quantity,
  };
}

function productRepository(db) {
  function findAll() {
    return db.prepare("SELECT * FROM products ORDER BY name").all().map(toProduct);
  }

  function findById(id) {
    return toProduct(db.prepare("SELECT * FROM products WHERE id = ?").get(id));
  }

  function insert(p) {
    const result = db
      .prepare(
        `INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(p.name, p.unit, p.buyPrice, p.sellPrice, p.quantity, p.minQuantity);
    return findById(result.lastInsertRowid);
  }

  function decreaseStock(id, quantity) {
    db.prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?").run(quantity, id);
  }

  return { findAll, findById, insert, decreaseStock };
}

module.exports = { productRepository };
