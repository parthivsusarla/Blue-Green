const express = require('express');
const app = express();

// Main route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Blue-Green Deployment Demo</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 10px;
          text-align: center;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }
        h1 { color: #333; }
        p { color: #666; font-size: 18px; }
        .version { color: #667eea; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Blue-Green Deployment Demo</h1>
        <p>Application is running!</p>
        <p>Hostname: <span class="version">${require('os').hostname()}</span></p>
        <p>Timestamp: <span class="version">${new Date().toISOString()}</span></p>
      </div>
    </body>
    </html>
  `);
});

// Health check endpoint (CRITICAL for deployment)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Readiness probe
app.get('/ready', (req, res) => {
  res.status(200).json({ ready: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
});
