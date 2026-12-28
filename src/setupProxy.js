const { createProxyMiddleware } = require('http-proxy-middleware');

// The API authorizer only accepts Origin https://www.9904.io, so in development
// /api/* is forwarded to the live API with that Origin set.
module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://7bwp04kcs8.execute-api.us-west-2.amazonaws.com/prod',
      changeOrigin: true,
      pathRewrite: { '^/api': '' },
      onProxyReq: (proxyReq) => {
        proxyReq.setHeader('Origin', 'https://www.9904.io');
        proxyReq.removeHeader('Referer');
      },
    })
  );
};
