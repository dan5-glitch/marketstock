const express = require("express");
const { requireRole } = require("../middleware/auth");

function productRoutes(controller) {
  const router = express.Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", requireRole("owner"), controller.create);
  router.patch("/:id", requireRole("owner"), controller.update);
  return router;
}

module.exports = { productRoutes };
