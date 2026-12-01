function productController(service) {
  return {
    list(req, res) {
      res.json(service.list({ lowOnly: req.query.low === "true" }));
    },
    get(req, res) {
      res.json(service.get(Number(req.params.id)));
    },
    create(req, res) {
      res.status(201).json(service.create(req.body));
    },
  };
}

module.exports = { productController };
