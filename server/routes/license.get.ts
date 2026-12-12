export default defineEventHandler((event) =>
  proxyToJet(event, "/v1/profiling/license"),
);
