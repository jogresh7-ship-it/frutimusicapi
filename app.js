const express = require('express');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const Request = require('./util/request');
const DataHandle = require('./util/dataHandle');

process.chdir(__dirname);

// Cache of songs already matched across platforms (used by /song/find)
try {
  global.findMap = require('./data/findMap.json');
} catch {
  fs.mkdirSync('data', { recursive: true });
  global.findMap = {};
}

const app = express();
app.use(express.json(), express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Each file in routes/ becomes /<filename>/<path>
for (const file of fs.readdirSync(path.join(__dirname, 'routes'))) {
  const name = path.basename(file, '.js');
  for (const [route, handler] of Object.entries(require(`./routes/${file}`))) {
    app.all(`/${name}${route}`, async (req, res, next) => {
      try {
        req.query = { ...req.query, ...req.body };
        const platform = String(req.query._p || 'qq').toLowerCase();
        if (!config.hostMap[platform]) {
          return res.status(400).json({ result: 400, errMsg: '_p must be qq, 163 or migu' });
        }
        req.query.platform = platform;
        const R = new Request({ req, res });
        await handler({ req, res, next, platform, R, request: R.request, dataHandle: new DataHandle(platform) });
      } catch (err) {
        next(err);
      }
    });
  }
}

app.use((req, res) => res.status(404).json({ result: 404, errMsg: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err.message);
  if (!res.headersSent) res.status(500).json({ result: 500, errMsg: err.message });
});

const port = process.env.PORT || config.port;
app.listen(port, () => console.log(`http://localhost:${port}`));
