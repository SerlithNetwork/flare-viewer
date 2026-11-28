export default defineEventHandler((event) =>
  proxyToJet(event, "/api/v1/profiling/create"),
);
