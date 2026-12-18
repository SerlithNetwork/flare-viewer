import { SessionError } from "~/composables/use-session";

export default defineNuxtRouteMiddleware(async (to) => {
  const isLogin = to.path.replace(/\/+$/, "") === "/login";

  if (import.meta.server) {
    return abortNavigation(
      createError({
        status: 500,
        statusText: "Authenticated pages must be client-rendered",
      }),
    );
  }

  const session = useSession();
  const toast = useToast();

  let manager;
  try {
    manager = await session.ensureManager();
  } catch (error) {
    console.error("Failed to check manager session", error);
    toast.add({
      title: "Error",
      description: "Service unavailable, please try again later",
      icon: "i-lucide-circle-x",
      color: "error",
    });
    if (isLogin) {
      return;
    }
    return abortNavigation(
      createError({
        status: 503,
        statusText: "Service Unavailable",
        message:
          error instanceof SessionError
            ? error.message
            : "Could not verify the session",
      }),
    );
  }

  if (isLogin) {
    return manager ? navigateTo("/panel") : undefined;
  }

  if (!manager) {
    return navigateTo("/login");
  }
});
