'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.createDevPulseExpressMiddleware = createDevPulseExpressMiddleware;
exports.createDevPulseExpressErrorMiddleware = createDevPulseExpressErrorMiddleware;
const route_normalizer_utils_1 = require('./route-normalizer.utils');
function createDevPulseExpressMiddleware(client) {
  return (req, res, next) => {
    const startedAt = performance.now();
    res.on('finish', () => {
      client.recordMetric({
        method: req.method ?? 'GET',
        route: (0, route_normalizer_utils_1.resolveRequestRoute)(req),
        statusCode: res.statusCode ?? 200,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });
    next();
  };
}
function createDevPulseExpressErrorMiddleware(client) {
  return (err, req, res, next) => {
    const statusCode = res.statusCode && res.statusCode >= 400 ? res.statusCode : 500;
    client.captureException(err, {
      method: req.method ?? 'GET',
      route: (0, route_normalizer_utils_1.resolveRequestRoute)(req),
      statusCode,
    });
    next(err);
  };
}
