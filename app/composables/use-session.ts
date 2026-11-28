import type {
  AuthenticationForm$Password,
  FlareManagerDetails$View,
  FlareUserDetails$View,
} from "~/types/authentication";

export type SessionFailure =
  | "unauthorized" // 401: wrong credentials / invalid token
  | "forbidden" // 403: token valid but not allowed to manage profilers
  | "rate-limited" // 429: too many attempts
  | "unavailable" // network failure or 5xx
  | "unexpected"; // anything else

export class SessionError extends Error {
  constructor(
    readonly reason: SessionFailure,
    readonly status?: number,
    options?: { cause?: unknown },
  ) {
    super(
      status
        ? `Session request failed: ${reason} (HTTP ${status})`
        : `Session request failed: ${reason}`,
      options,
    );
    this.name = "SessionError";
  }
}

export interface SessionState<T> {
  view: T | null;
  checked: boolean;
}

const authenticationApi = "/api/v1/authentication";

function failureOf(status: number): SessionFailure {
  switch (status) {
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 429:
      return "rate-limited";
    default:
      return status >= 500 ? "unavailable" : "unexpected";
  }
}

export default function () {
  const { $api } = useNuxtApp();

  const manager = useState<SessionState<FlareManagerDetails$View>>(
    "session-manager",
    () => ({ view: null, checked: false }),
  );
  const user = useState<SessionState<FlareUserDetails$View>>(
    "session-user",
    () => ({ view: null, checked: false }),
  );

  async function request<T>(
    path: string,
    options: { method: "GET" | "POST"; body?: Record<string, unknown> },
  ) {
    try {
      return await $api.raw<T>(`${authenticationApi}${path}`, {
        method: options.method,
        body: options.body,
        ignoreResponseError: true,
      });
    } catch (error) {
      throw new SessionError("unavailable", undefined, { cause: error });
    }
  }

  async function fetchSession<T>(
    path: string,
    state: Ref<SessionState<T>>,
  ): Promise<T | null> {
    const response = await request<T>(path, { method: "GET" });
    if (response.status === 200) {
      state.value = { view: response._data ?? null, checked: true };
    } else if (response.status === 401) {
      state.value = { view: null, checked: true };
    } else {
      throw new SessionError(failureOf(response.status), response.status);
    }
    return state.value.view;
  }

  async function login<T>(
    path: string,
    body: Record<string, unknown>,
    state: Ref<SessionState<T>>,
  ): Promise<T> {
    const response = await request<T>(path, { method: "POST", body });
    if (response.status !== 200 || !response._data) {
      throw new SessionError(failureOf(response.status), response.status);
    }
    state.value = { view: response._data, checked: true };
    return response._data;
  }

  async function logout<T>(path: string, state: Ref<SessionState<T>>) {
    const response = await request<void>(path, { method: "POST" });
    if (!response.ok && response.status !== 401) {
      throw new SessionError(failureOf(response.status), response.status);
    }
    state.value = { view: null, checked: true };
  }

  function fetchManager() {
    return fetchSession("/manager/session", manager);
  }

  function fetchUser() {
    return fetchSession("/user/session", user);
  }

  function loginManager(username: string, password: string) {
    return login(
      "/manager/login",
      { username, password } satisfies AuthenticationForm$Password,
      manager,
    );
  }

  function loginUser(token: string) {
    return login("/user/login", { token }, user);
  }

  function logoutManager() {
    return logout("/manager/logout", manager);
  }

  function logoutUser() {
    return logout("/user/logout", user);
  }

  async function ensureManager() {
    return manager.value.checked ? manager.value.view : fetchManager();
  }

  async function ensureUser() {
    return user.value.checked ? user.value.view : fetchUser();
  }

  function clearManager() {
    manager.value = { view: null, checked: true };
  }

  function clearUser() {
    user.value = { view: null, checked: true };
  }

  return {
    manager,
    user,

    fetchManager,
    fetchUser,
    ensureManager,
    ensureUser,

    loginManager,
    loginUser,
    logoutManager,
    logoutUser,

    clearManager,
    clearUser,
  };
}
