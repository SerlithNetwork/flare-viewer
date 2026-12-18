import { SessionError } from "~/composables/use-session";

export default defineNuxtRouteMiddleware(async (to) => {
  const isLogin = to.path.replace(/\/+$/, "") === "/profilers";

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

  let user;
  try {
    user = await session.ensureUser();
  } catch (error) {
    console.error("Failed to check user session", error);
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
    return user ? navigateTo("/profilers/panel") : undefined;
  }

  if (!user) {
    return navigateTo("/profilers");
  }
});
