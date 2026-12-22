// For running on your own computer or a Node host
const express = require('express');
const path = require('path');
const config = require('./config');
const api = require('./app');

const app = express();
app.use(express.static(path.join(__dirname, 'public')), api);
const port = process.env.PORT || config.port;
app.listen(port, () => console.log(`http://localhost:${port}`));
