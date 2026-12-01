const express = require("express");
const { requireRole } = require("../middleware/auth");

function productRoutes(controller) {
  const router = express.Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", requireRole("owner"), controller.create);
  return router;
}

module.exports = { productRoutes };
