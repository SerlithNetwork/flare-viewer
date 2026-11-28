import {
  createError,
  getRequestHeader,
  getRequestProtocol,
  proxyRequest,
  sendStream,
  setResponseHeader,
  type H3Event,
} from "h3";

export function proxyToJet(event: H3Event, path: string) {
  const { apiInternalUrl, builtInProxy } = useRuntimeConfig(event);
  if (!builtInProxy) {
    throw createError({ status: 404, statusText: "Not Found" });
  }
  if (!apiInternalUrl) {
    throw createError({
      status: 502,
      statusText: "Backend Not Configured",
      message:
        "NUXT_BUILT_IN_PROXY is enabled but NUXT_API_INTERNAL_URL is not set, so the viewer cannot forward requests to Jet",
    });
  }

  const target = `${apiInternalUrl.replace(/\/+$/, "")}${path}`;

  const forwardedHost =
    getRequestHeader(event, "x-forwarded-host")?.split(",")[0]?.trim() ||
    getRequestHeader(event, "host");
  const forwardedProto =
    getRequestHeader(event, "x-forwarded-proto")?.split(",")[0]?.trim() ||
    getRequestProtocol(event, { xForwardedProto: false });

  const headers: Record<string, string> = {
    "x-forwarded-proto": forwardedProto,
  };
  if (forwardedHost) {
    headers["x-forwarded-host"] = forwardedHost;
  }
  const accept = getRequestHeader(event, "accept");
  if (accept) {
    headers.accept = accept;
  }

  return proxyRequest(event, target, {
    headers,
    onResponse(event, response) {
      if (response.body) {
        return sendStream(event, response.body);
      }
    },
  });
}

const PROFILING_SEGMENT = /^[A-Za-z0-9_-]+$/;

export function proxyProfilingUpload(event: H3Event, suffix = "") {
  const id = getRouterParam(event, "id") ?? "";
  const key = getRouterParam(event, "key") ?? "";

  const { viewerPaths, builtInProxy } = useRuntimeConfig(event);
  if (builtInProxy && viewerPaths.includes(id.toLowerCase())) {
    setResponseHeader(event, "Allow", "GET, HEAD");
    throw createError({ status: 405, statusText: "Method Not Allowed" });
  }

  if (!PROFILING_SEGMENT.test(id) || !PROFILING_SEGMENT.test(key)) {
    throw createError({ status: 404, statusText: "Not Found" });
  }
  return proxyToJet(event, `/api/v1/profiling/${id}/${key}${suffix}`);
}
