export default defineEventHandler((event) =>
  proxyProfilingUpload(event, "/timeline"),
);
