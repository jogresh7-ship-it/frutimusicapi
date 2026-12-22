// Addresses of the source APIs. On Cloudflare, set them in the dashboard.
module.exports = {
  port: 3600,
  hostMap: {
    get qq() { return process.env.QQ_API || 'http://localhost:3300'; },
    get 163() { return process.env.NETEASE_API || 'http://localhost:3000'; },
    get migu() { return process.env.MIGU_API || 'http://localhost:3400'; },
  },
};
