require('dotenv').config();

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// API Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

async function start() {
  try {
    // Run migrations if enabled
    if (process.env.RUN_MIGRATIONS === 'true') {
      console.log('Running database migrations...');
      await db.migrate.latest();
      console.log('Migrations completed.');
    }

    // Run seeds if enabled (only seeds if tables are empty)
    if (process.env.RUN_SEEDS === 'true') {
      const customers = await db('customers').count('id as count').first();
      if (parseInt(customers.count) === 0) {
        console.log('Seeding database...');
        await db.seed.run();
        console.log('Seeding completed.');
      } else {
        console.log('Database already has data, skipping seeds.');
      }
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`OpenAPI Spec: http://localhost:${PORT}/api-docs.json`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
