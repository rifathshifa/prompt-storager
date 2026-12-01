const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const clientDir = path.join(__dirname, 'client');

// Serve client static assets at root (matching Zoho Catalyst client hosting)
app.use(express.static(clientDir));

// Also expose /client/* so standalone /prompt.html resolves relative client/ paths identically
app.use('/client', express.static(clientDir));

// Serve root prompt.html if visited directly
app.get('/prompt.html', (_req, res) => {
  res.sendFile(path.join(__dirname, 'prompt.html'));
});

// Fallback to client/index.html
app.get('/', (_req, res) => {
  res.sendFile(path.join(clientDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Prompt Storager running at http://${HOST}:${PORT}`);
});
