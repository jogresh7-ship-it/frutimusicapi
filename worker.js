// Cloudflare Workers entry
import { httpServerHandler } from 'cloudflare:node';
import axios from 'axios';
import app from './app.js';

axios.defaults.adapter = 'fetch';
app.listen(3000);
export default httpServerHandler({ port: 3000 });
