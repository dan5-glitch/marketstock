const { openDatabase } = require("./db");
const { createApp } = require("./app");

const port = process.env.PORT || 3000;

createApp(openDatabase()).listen(port, () => {
  console.log(`MarketStock running on http://localhost:${port}`);
});
