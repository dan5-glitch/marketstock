# MarketStock: Implementation I and II

These notes summarize the requirements from **Week 7: Implementation I** and **Week 8: Implementation II**.

## Week 7: Implementation I

### Project setup

- Clone the repository, run `npm install`, copy `.env.example` to `.env`, and run `npm run seed`.
- Start the application with `npm run dev` and open `http://localhost:3000`.
- Commit `package-lock.json` so installations use identical dependency versions.
- Never commit `node_modules/`, `.env`, or real secrets.

### Application architecture

The Express application is divided into clear layers:

- `routes/`: maps HTTP methods and URLs to controllers.
- `controllers/`: handles requests and responses.
- `services/`: contains validation and business rules.
- `repositories/`: executes SQL and converts database rows into application objects.
- `middleware/`: handles authentication and role checks.
- `public/`: contains browser HTML and JavaScript.
- `requests/`: contains REST Client `.http` requests.

`src/app.js` creates the Express application, and `src/server.js` opens the database and starts listening. Keeping them separate allows tests to create the application with an in-memory database.

### Database and repositories

- `node:sqlite` provides the SQLite database API.
- `schema.sql` initializes the database tables.
- The repository is the only layer that should write SQL.
- Repositories convert database names such as `buy_price`, `sell_price`, and `min_quantity` into JavaScript names such as `buyPrice`, `sellPrice`, and `minQuantity`.
- Always use parameter placeholders (`?`) in SQL. Never build queries by concatenating untrusted values.

### Validation and errors

Custom application errors carry an HTTP status and response code:

- `ValidationError`: HTTP 400.
- `NotFoundError`: HTTP 404.
- `InsufficientStockError`: HTTP 409.

The service validates inputs and throws errors. A central Express error handler converts application errors into consistent JSON responses.

### Coding and API testing

- Use Prettier for formatting and ESLint for detecting programming mistakes.
- Run `npm run lint` and fix every problem before opening a pull request.
- Store settings and secrets in environment variables.
- Keep `.env.example` with safe example values, but never commit `.env`.
- Test successful and unsuccessful requests in committed `.http` files.

### Week 7 individual task

Create a `PATCH /api/products/:id` endpoint that allows the owner to change `sellPrice` and/or `minQuantity`.

Implement it through every required layer:

1. Repository update.
2. Service update with validation and 404 handling.
3. Controller update.
4. Route update with the owner role check.

A string such as `"abc"` supplied as `sellPrice` must produce an HTTP 400 clear error rather than an HTTP 500.

### Week 7 group checkpoint

- Adapt `schema.sql` to the group ER diagram.
- Split an important Must use case into member-owned endpoints.
- Open branch-based pull requests linked to issues.
- Include `Closes #N` in pull request descriptions.
- Obtain one approval and pass lint before merging.
- Build an HTML page that uses the API with `fetch`.
- Verify that a fresh clone works with `npm install` and `npm run dev`.

## Week 8: Implementation II

### Transactions

A sale can update several tables. Use a database transaction so the operation is atomic:

1. Call `BEGIN`.
2. Validate that every product exists and has enough stock.
3. Find or create a credit customer if needed.
4. Insert the sale and sale items.
5. Update customer balance and stock.
6. Call `COMMIT`.
7. If an error occurs, call `ROLLBACK` and rethrow the original error.

Do not update customer balances or stock until all required checks have passed.

### Browser requests

Browser code should use `fetch` with `async` and `await`:

- Disable the confirm or submit button while a request is running.
- Show a clear error message when `response.ok` is false.
- Show a receipt or success state after a successful response.
- Handle network failures separately from API errors.
- Re-enable the button in `finally` so users can retry.

This prevents duplicate submissions on slow connections.

### Pull requests

A good pull request is:

- Small, with one issue or feature per request.
- Given an imperative title, such as `Add credit sale to POST /api/sales`.
- Described with what changed, why, how to test it, and `Closes #N`.
- Verified with lint and manual `.http` requests.
- Open to specific, constructive review comments.

Review comments should point at the relevant code and explain why it might fail. Use `nit:` for minor preferences and GitHub suggestions for exact proposed replacements.

### Keeping branches up to date

Before opening a pull request:

```sh
git switch main
git pull
git switch add-credit-sale
git merge main
# Resolve conflicts, if needed
git push
```

Never force-push `main` or rewrite history that has been shared with teammates.

Useful local recovery commands:

- `git restore file.js`: discard working-file changes.
- `git restore --staged file.js`: unstage a file.
- `git commit --amend -m "Better message"`: improve an unpublished commit message.
- `git revert <commit-id>`: undo a pushed commit with a new commit.

If `.env` or another secret was committed, remove it from version control and update `.gitignore`, but also change the exposed secret.

### Debugging process

A repeatable debugging process is:

1. Reproduce the issue with an exact request or set of steps.
2. Read the error message and stack trace; find the first relevant line in project code.
3. Form a hypothesis and verify it with breakpoints.
4. Fix the cause, not the visible symptom.
5. Add a test that prevents the same bug from returning.

In VS Code, use a JavaScript Debug Terminal, set breakpoints, and inspect the Variables, Watch, and Call Stack panels.

- `F5`: continue to the next breakpoint.
- `F10`: step over.
- `F11`: step into.
- `Shift+F11`: step out.

### Week 8 practical bugs

The `lab8-bugs` branch contains bugs involving:

- A low-stock list that misses products exactly at their alert level.
- A credit sale that does not increase the customer's balance.
- Daily profit that uses selling price instead of selling price minus buying price.

Each bug should be reproduced, fixed with a breakpoint, committed separately, and documented in `BUGS.md` with its cause and fix.

### Week 8 assignment

**Individual:**

1. Push the fixes made on `lab8-bugs` to your fork.
2. Review a classmate's Week 7 PATCH branch.
3. Leave at least two specific comments, including at least one GitHub suggestion.

**Group:**

1. Add the pull request template.
2. Merge all remaining Must features.
3. Use transactions for features that write to two or more tables.
4. Require at least one approval and one specific comment for every pull request.
5. Build browser pages with visible error messages and disabled submit buttons while requests run.
6. Update project boards and ProjectLibre actuals for any slipped work.

## Practical build guide

Run every command from the project root (the folder containing `package.json`). In PowerShell, use `;` or run each command on a separate line.

### 1. Create the environment and install dependencies

```sh
git switch main
git pull origin main
npm install
Copy-Item .env.example .env
npm run seed
npm run dev
```

Open `http://localhost:3000`. Keep this server running in a terminal while testing requests.

Required setup files:

- `package.json`: project identity, dependencies, and scripts.
- `package-lock.json`: exact dependency versions; commit it.
- `.env.example`: safe example settings; commit it.
- `.env`: real local settings; never commit it.
- `.gitignore`: must contain `.env` and `node_modules/`.
- `schema.sql`: database table definitions.

Example `.env.example`:

```dotenv
PORT=3000
DB_FILE=data/marketstock.db
SESSION_SECRET=change-me
```

Example `.gitignore`:

```gitignore
node_modules/
.env
*.db
coverage/
```

Check:

- `npm install` completes.
- `npm run seed` creates the demo users and products.
- `npm run dev` starts without an error.
- The browser or API is reachable on port 3000.
- `git status --short` does not show `.env` or `node_modules/`.

## Week 7: Step-by-step implementation

### Step 1: Set up the database and repository

Create or update `src/db.js`:

```js
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

function openDatabase(file = process.env.DB_FILE || "data/marketstock.db") {
  if (file !== ":memory:") {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }

  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(fs.readFileSync(path.join(__dirname, "..", "schema.sql"), "utf8"));
  return db;
}

module.exports = { openDatabase };
```

Create `src/repositories/productRepository.js`:

```js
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

  function insert(product) {
    const result = db.prepare(`
      INSERT INTO products
        (name, unit, buy_price, sell_price, quantity, min_quantity)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      product.name,
      product.unit,
      product.buyPrice,
      product.sellPrice,
      product.quantity,
      product.minQuantity,
    );

    return findById(result.lastInsertRowid);
  }

  function update(id, values) {
    db.prepare(`
      UPDATE products
      SET sell_price = ?, min_quantity = ?
      WHERE id = ?
    `).run(values.sellPrice, values.minQuantity, id);

    return findById(id);
  }

  function decreaseStock(id, quantity) {
    db.prepare(
      "UPDATE products SET quantity = quantity - ? WHERE id = ?",
    ).run(quantity, id);
  }

  return { findAll, findById, insert, update, decreaseStock };
}

module.exports = { productRepository };
```

Why: SQL belongs only in repositories. Parameter placeholders prevent SQL injection. Mapping rows converts database column names into JavaScript property names.

### Step 2: Add shared errors

Create `src/errors.js`:

```js
class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(400, "VALIDATION_ERROR", message);
  }
}

class NotFoundError extends AppError {
  constructor(message) {
    super(404, "NOT_FOUND", message);
  }
}

class InsufficientStockError extends AppError {
  constructor(productName, available) {
    super(409, "INSUFFICIENT_STOCK", `Only ${available} ${productName} in stock`);
  }
}

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  InsufficientStockError,
};
```

Why: services should describe business failures without knowing how Express sends a response. The central handler owns HTTP formatting.

### Step 3: Add product business rules

Add or update `src/services/productService.js`:

```js
const { ValidationError, NotFoundError } = require("./../errors");

function requireWholeNumber(field, value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new ValidationError(`${field} must be a whole number, 0 or more`);
  }
}

function productService(repo) {
  function list({ lowOnly = false } = {}) {
    const products = repo.findAll();
    return lowOnly
      ? products.filter((product) => product.quantity <= product.minQuantity)
      : products;
  }

  function get(id) {
    const product = repo.findById(id);
    if (!product) throw new NotFoundError(`No product with id ${id}`);
    return product;
  }

  function update(id, input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new ValidationError("Request body must be a JSON object");
    }

    const keys = Object.keys(input);
    if (keys.length === 0) {
      throw new ValidationError("Send sellPrice and/or minQuantity");
    }

    for (const key of keys) {
      if (!["sellPrice", "minQuantity"].includes(key)) {
        throw new ValidationError("Only sellPrice and minQuantity may be changed");
      }
      requireWholeNumber(key, input[key]);
    }

    const existing = repo.findById(id);
    if (!existing) throw new NotFoundError(`No product with id ${id}`);

    return repo.update(id, {
      sellPrice: input.sellPrice ?? existing.sellPrice,
      minQuantity: input.minQuantity ?? existing.minQuantity,
    });
  }

  return { list, get, update };
}

module.exports = { productService };
```

Why: the service is where numbers are checked and partial PATCH values are merged with existing values. This produces 400 validation errors and 404 not-found errors before SQL is used.

### Step 4: Add the controller and route

Create `src/controllers/productController.js`:

```js
function productController(service) {
  return {
    get(req, res) {
      res.json(service.get(Number(req.params.id)));
    },

    list(req, res) {
      res.json(service.list({ lowOnly: req.query.low === "true" }));
    },

    update(req, res) {
      res.json(service.update(Number(req.params.id), req.body));
    },
  };
}

module.exports = { productController };
```

Create `src/routes/products.js`:

```js
const express = require("express");
const { requireRole } = require("../middleware/auth");

function productRoutes(controller) {
  const router = express.Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.patch("/:id", requireRole("owner"), controller.update);
  return router;
}

module.exports = { productRoutes };
```

Why: controllers translate HTTP requests into service calls and route files map a URL/method to that controller.

### Step 5: Connect the app and central error handler

Update `src/app.js`:

```js
const express = require("express");
const { AppError } = require("./errors");
const { openDatabase } = require("./db");
const { productRepository } = require("./repositories/productRepository");
const { productService } = require("./services/productService");
const { productController } = require("./controllers/productController");
const { productRoutes } = require("./routes/products");

function createApp(db = openDatabase()) {
  const app = express();
  app.use(express.json());

  const products = productController(productService(productRepository(db)));
  app.use("/api/products", productRoutes(products));

  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      return res.status(err.status).json({
        error: err.code,
        message: err.message,
      });
    }

    console.error(err);
    return res.status(500).json({
      error: "INTERNAL",
      message: "Something went wrong",
    });
  });

  return app;
}

module.exports = { createApp };
```

Why: one error handler is the final layer for predictable JSON responses. It prevents different routes from manually constructing inconsistent errors.

### Step 6: Create a branch and test the PATCH endpoint

```sh
git switch main
git pull origin main
# Replace YourName with your name or username, for example: patch-product-Jane-Doe
git switch -c patch-product-<YourName>
npm run dev
```

Add `requests/products.http`:

```http
@base = http://localhost:3000/api
@token = paste-owner-token-here

### Successful PATCH
PATCH {{base}}/products/1
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "sellPrice": 650,
  "minQuantity": 6
}

### Invalid sellPrice
PATCH {{base}}/products/1
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "sellPrice": "abc"
}

### Missing product
PATCH {{base}}/products/99999
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "sellPrice": 650
}
```

With the REST Client extension, send each request and confirm:

- The success request returns HTTP 200 and the updated product.
- `"abc"` returns HTTP 400, not HTTP 500.
- An unknown ID returns HTTP 404.
- A non-owner gets HTTP 403.
- No valid token gets HTTP 401.

### Step 7: Lint and commit

```sh
npm run lint
git diff --stat
git diff
git add src requests schema.sql package-lock.json .gitignore
git diff --cached --stat
git commit -m "Add PATCH product endpoint"

# Replace YourName with the exact branch name created above
git push -u origin patch-product-<YourName>
```

On Windows PowerShell, create the branch name in a variable and push it:

```powershell
$Branch = "patch-product-<YourName>"
git push -u origin $Branch
```

If the student is working from an individual fork, push to that fork and then open a pull request to the group repository:

```sh
git remote -v
git remote add fork https://github.com/<YourUsername>/marketstock.git
git push -u fork patch-product-<YourName>
```

Do not push implementation or assignment work directly to `main`.

Do not add `.env` or `node_modules/` to Git.

Open a pull request with:

```text
Title: Add PATCH product endpoint

What this changes:
- Adds owner-only product updates.
- Validates sellPrice and minQuantity.
- Adds success and failure REST requests.

Why:
Closes #N

How to test:
- npm run lint passes
- Successful request returns 200
- String price returns 400
- Missing product returns 404
```

## Week 8: Step-by-step implementation

### Step 1: Create the sale service

Create `src/services/saleService.js`:

```js
const {
  ValidationError,
  NotFoundError,
  InsufficientStockError,
} = require("../errors");

const PAYMENT_METHODS = ["cash", "mtn_momo", "orange_money", "credit"];

function validate(input) {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new ValidationError("A sale needs at least one item");
  }

  for (const item of input.items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new ValidationError("Each quantity must be a whole number above 0");
    }
  }

  if (!PAYMENT_METHODS.includes(input.paymentMethod)) {
    throw new ValidationError(
      `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`,
    );
  }

  if (input.paymentMethod === "credit" && !input.customer?.name) {
    throw new ValidationError("A credit sale needs the customer's name");
  }
}

function saleService(db, { productRepo, saleRepo, customerRepo }) {
  function recordSale(userId, input) {
    validate(input);
    const { items, paymentMethod, customer } = input;

    db.exec("BEGIN");

    try {
      let total = 0;
      const lines = items.map((item) => {
        const product = productRepo.findById(item.productId);

        if (!product) {
          throw new NotFoundError(`No product with id ${item.productId}`);
        }

        if (item.quantity > product.quantity) {
          throw new InsufficientStockError(product.name, product.quantity);
        }

        total += item.quantity * product.sellPrice;
        return { product, quantity: item.quantity };
      });

      let customerId = null;
      if (paymentMethod === "credit") {
        customerId = customerRepo.findOrCreate(customer.name, customer.phone);
        customerRepo.addToBalance(customerId, total);
      }

      const saleId = saleRepo.insert({
        userId,
        customerId,
        paymentMethod,
        total,
      });

      for (const line of lines) {
        saleRepo.insertItem({
          saleId,
          productId: line.product.id,
          quantity: line.quantity,
          unitPrice: line.product.sellPrice,
          unitCost: line.product.buyPrice,
        });
        productRepo.decreaseStock(line.product.id, line.quantity);
      }

      db.exec("COMMIT");
      return saleRepo.findById(saleId);
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return { recordSale };
}

module.exports = { saleService, PAYMENT_METHODS };
```

Why: `BEGIN` and `ROLLBACK` keep sale, customer, stock, and line changes from becoming partially committed. All validation and stock checks happen before writes.

### Step 2: Add the browser UI code

Create or update `public/sale.js`:

```js
async function submitSale(sale) {
  const button = document.querySelector("#confirm");
  button.disabled = true;

  try {
    const response = await fetch("/api/sales", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(sale),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.message);
      return;
    }

    showReceipt(data);
  } catch (error) {
    showError("No connection. Check your data and try again.");
  } finally {
    button.disabled = false;
  }
}
```

Why: `await` keeps JavaScript event handling responsive while the browser waits. Disabling the button prevents duplicate sales. `finally` restores the button after success, API failure, or network failure.

### Step 3: Debug the three planted bugs

Create a JavaScript Debug Terminal and run:

```sh
npm run dev
```

Then reproduce the bugs using `lab8.http` or `requests/*.http`.

Set a breakpoint before each suspect expression. Use **Variables** and **Watch** to inspect values such as `product.quantity`, `product.minQuantity`, `item.quantity`, `total`, and `product.sellPrice - product.buyPrice`.

Expected fixes:

- Low stock: use `quantity <= minQuantity`, not `<`.
- Credit sale: add `total` to the customer's balance in the same transaction.
- Daily profit: use `(sellPrice - buyPrice) * quantity`, not selling revenue alone.

Document the result in `BUGS.md`:

```markdown
# Week 8 bug fixes

## Bug name
Cause: State the wrong value or logic that caused the bug.
Fix: State the exact corrected logic.
```

Commit each fix separately:

```sh
git add .
git commit -m "Fix low-stock threshold"
# make and commit each remaining fix separately
git commit -m "Fix credit customer balance"
git commit -m "Fix daily profit calculation"
git push
```

### Step 4: Keep the branch current

```sh
git switch main
git pull origin main
git switch add-credit-sale
git merge main
# Resolve conflicts, save, and continue
npm run lint
git push
```

Use `git restore`, `git restore --staged`, `git commit --amend`, or `git revert` only in the appropriate situations described in the Git section above.

## Week 8 pull request review checklist

A reviewer should check:

- The code meets the acceptance criteria in the issue.
- Validation and database work are in the correct layer.
- SQL uses placeholders.
- Missing products and insufficient stock produce clear errors.
- Transactions include `COMMIT` and `ROLLBACK`.
- Credit-sale balance updates happen only after checks pass.
- Browser buttons are disabled while requests run.
- Error messages are shown to the user.
- `npm run lint` passes.
- `.http` requests cover success and failure cases.

Useful review commands:

```sh
npm run lint
npm run dev
```

Specific review comments can point to a line and explain why the code may fail. GitHub Suggestions are preferred for a small exact replacement.

## Exercise summary: why these files are organized this way

### The folder structure

- `package.json` identifies the project and gives teammates repeatable commands. Scripts such as `npm run dev` and `npm run lint` prevent everybody from inventing a different workflow.
- `package-lock.json` is a precise dependency record. It is committed so another machine installs the same package versions.
- `schema.sql` defines the shared database shape. It belongs outside JavaScript code so schema changes are easy to review and apply.
- `src/db.js` owns database opening, foreign keys, and schema loading. It does not contain business rules.
- `src/errors.js` gives the program named business failures. It separates validation, missing-data, and stock problems instead of sending generic `500` responses.
- `src/repositories/` is the SQL boundary. It is structured this way because SQL details and snake_case database names should not leak into controllers or browser code.
- `src/services/` contains validation and business decisions. It is where the PATCH fields are checked and the sale stock rules are enforced.
- `src/controllers/` is a thin HTTP adapter. It reads parameters and request bodies and then asks a service to perform the work.
- `src/routes/` defines public URLs and connects methods such as `PATCH` and `POST` to controller functions.
- `src/middleware/auth.js` protects endpoints and checks roles. A route should not need to know how passwords or tokens are encoded.
- `src/app.js` assembles the application and owns the final error handler. Keeping it separate from `src/server.js` allows tests to create the app without opening a real port.
- `src/server.js` performs the smallest runtime job: open the database and begin listening.
- `public/` contains browser HTML and JavaScript. It calls the API and presents success or failure to the user.
- `requests/*.http` makes HTTP behavior easy to repeat during development and code review.
- `.env.example` documents required settings without publishing real values. `.env` supplies local values and must remain ignored.
- `BUGS.md` records bug causes and fixes so the team learns from mistakes rather than relying only on code.
- `.github/pull_request_template.md` makes reviews consistent and asks contributors to state changes, issue links, testing, and screenshots.

### A request's full journey

For `PATCH /api/products/:id`, the request travels as follows:

```text
HTTP request
  -> route matches the method and URL
  -> auth middleware checks role
  -> controller reads req.params and req.body
  -> service validates values and finds the product
  -> repository runs parameterized SQL
  -> repository converts the row into JavaScript names
  -> service returns the updated product
  -> controller sends the HTTP response
  -> central error handler sends a consistent error if one was thrown
```

For a sale, the same layered route/controller/service pattern is used, but the service also protects a group of writes with a transaction. `BEGIN` starts the transaction, `COMMIT` saves every related change together, and `ROLLBACK` prevents partial changes when a check or write fails.

### Final self-check

Before submitting, check that:

1. The project starts from a fresh clone with `npm install` and `npm run dev`.
2. `package-lock.json` is committed and `.env` and `node_modules/` are ignored.
3. PATCH validation rejects strings and negative values with HTTP 400.
4. Missing products return HTTP 404 and insufficient stock returns HTTP 409.
5. Owner-only routes reject assistant or unauthenticated users.
6. Repository SQL uses `?` placeholders rather than string concatenation.
7. Sale writes use `BEGIN`, `COMMIT`, and `ROLLBACK` correctly.
8. Browser requests disable submit buttons and display server or network errors.
9. `npm run lint` passes before opening or merging a pull request.
10. Every committed HTTP request file includes a success case and at least one failure case.
11. Every bug fix is documented and committed separately where practical.
