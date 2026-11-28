import {
  createError,
  defineEventHandler,
  getRequestHeader,
  getRequestProtocol,
  proxyRequest,
  sendStream,
} from "h3";

export default defineEventHandler(async (event) => {
  const { apiInternalUrl } = useRuntimeConfig(event);
  if (!apiInternalUrl) {
    throw createError({
      status: 502,
      statusText: "Backend Not Configured",
      message:
        "NUXT_API_INTERNAL_URL is not set, so the viewer cannot forward /api/v1 requests to Jet",
    });
  }

  const target = `${apiInternalUrl.replace(/\/+$/, "")}${event.path}`;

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
});
