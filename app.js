require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const app = express();
const PORT = process.env.PORT || 3000;

// dbReady is a thenable that will initiate the DB connection only when awaited.
// This prevents module `require` from connecting immediately (important for tests
// which set env vars in setup hooks). Awaiting `dbReady` will start the connection.
const waitForEnv = (key, timeout = 10000, interval = 50) => new Promise((resolve, reject) => {
  const start = Date.now();
  (function check() {
    if (process.env[key]) return resolve(process.env[key]);
    if (Date.now() - start > timeout) return reject(new Error(`${key} not set within timeout`));
    setTimeout(check, interval);
  })();
});

let _dbPromise = null;
const dbReady = {
  then(resolve, reject) {
    if (!_dbPromise) {
      _dbPromise = (async () => {
        if (process.env.NODE_ENV === 'test') {
          await waitForEnv('MONGODB');
        }
        return connectDB();
      })();
    }
    return _dbPromise.then(resolve, reject);
  }
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // allow x-www-form-urlencoded if needed

// Structured minimal logger
const LOG_LEVEL = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');
const shouldLogBodies = LOG_LEVEL === 'debug';
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const base = `${req.method} ${req.originalUrl} -> ${res.statusCode} ${duration}ms`;
    if (shouldLogBodies && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
      console.log(base, 'body=', JSON.stringify(req.body));
    } else {
      console.log(base);
    }
  });
  next();
});

// Routes
const authRouter = require('./routes/auth');
// Swagger docs
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const openapiDocument = YAML.load(require('path').join(__dirname, 'openapi.yml'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument, { explorer: true }));

app.use('/auth', authRouter);
// convenience root endpoints
app.post('/register', authRouter); 
app.post('/login', authRouter);
app.use('/posts', require('./routes/posts'));
app.use('/comments', require('./routes/comments'));
// legacy convenience adapter for update endpoints (thin layer calling canonical logic)
app.use('/update', require('./routes/update'));

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Blog API running' });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware 
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = { app, server, dbReady };