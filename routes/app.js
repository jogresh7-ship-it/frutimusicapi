const express = require('express');
const config = require('./config');
const Request = require('./util/request');
const DataHandle = require('./util/dataHandle');

// Cache of songs already matched across platforms (used by /song/find)
global.findMap = require('./data/findMap.json');

const app = express();
app.use(express.json(), express.urlencoded({ extended: false }));

// Each entry becomes /<name>/<path>
const routes = {
  album: require('./routes/album'),
  comment: require('./routes/comment'),
  lyric: require('./routes/lyric'),
  mv: require('./routes/mv'),
  playlist: require('./routes/playlist'),
  radio: require('./routes/radio'),
  search: require('./routes/search'),
  singer: require('./routes/singer'),
  song: require('./routes/song'),
  top: require('./routes/top'),
  url: require('./routes/url'),
};
for (const [name, handlers] of Object.entries(routes)) {
  for (const [route, handler] of Object.entries(handlers)) {
    app.all(`/${name}${route}`, async (req, res, next) => {
      try {
        // Express 5 makes req.query read-only, so redefine it
        Object.defineProperty(req, 'query', { value: { ...req.query, ...req.body }, writable: true });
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

module.exports = app;
