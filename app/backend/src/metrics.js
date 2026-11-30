import client from '@prometheus-io/client';

export const metricsRegistry = new client.Registry();

client.collectDefaultMetrics({
  prefix: 'cloudops_',
  register: metricsRegistry,
});

const requestCount = new client.Counter({
  name: 'cloudops_http_requests_total',
  help: 'Total HTTP requests handled by the CloudOps API.',
  labelNames: ['method', 'route', 'status_code'],
  registers: [metricsRegistry],
});

const requestDuration = new client.Histogram({
  name: 'cloudops_http_request_duration_seconds',
  help: 'CloudOps API request duration in seconds.',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [metricsRegistry],
});

export const databaseReadyMetric = new client.Gauge({
  name: 'cloudops_database_ready',
  help: 'Whether the MongoDB connection is ready (1 = ready, 0 = unavailable).',
  registers: [metricsRegistry],
});

export function recordRequestMetrics(req, res, next) {
  if (req.path === '/metrics') return next();

  const startedAt = process.hrtime.bigint();
  res.on('finish', () => {
    const route = req.route?.path || 'unmatched';
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };
    const durationSeconds = Number(process.hrtime.bigint() - startedAt) / 1e9;

    requestCount.inc(labels);
    requestDuration.observe(labels, durationSeconds);
  });

  next();
}
