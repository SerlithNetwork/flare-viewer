import type { UseFetchOptions } from "#app";
import type {
  FlareManagerDetails$Request,
  FlareManagerDetails$Reset,
  FlareManagerDetails$Update,
  FlareManagerDetails$View,
  FlareUserDetails$Request,
  FlareUserDetails$Update,
  FlareUserDetails$View,
} from "~/types/authentication";
import type { FlareProfileData$View } from "~/types/profiling";

const flarePath = "/v1/flare";
const managementApi = "/v1/management";
const userApi = "/v1/user";

export default function () {
  const { $api } = useNuxtApp();
  const base = useApiBase();
  const messages = useToastGeneric();
  const toast = useToast();

  const flareApi = `${base.browser}${flarePath}`;

  function fetchManagers(opts: UseFetchOptions<any> | undefined = undefined) {
    return useFetch<FlareManagerDetails$View[]>(`${managementApi}/manager`, {
      $fetch: $api,
      method: "get",
      ...opts,
    });
  }

  function createManager(request: FlareManagerDetails$Request) {
    return $api<FlareManagerDetails$View>(`${managementApi}/manager`, {
      method: "post",
      body: request,
      ...messages,
    });
  }

  function updateManager(id: number, request: FlareManagerDetails$Update) {
    return $api<FlareManagerDetails$View>(`${managementApi}/manager/${id}`, {
      method: "put",
      body: request,
      ...messages,
    });
  }

  function resetManagerPassword(
    id: number,
    request: FlareManagerDetails$Reset,
  ) {
    return $api<FlareManagerDetails$View>(
      `${managementApi}/manager/${id}/reset`,
      {
        method: "put",
        body: request,
        ...messages,
        onResponse(event) {
          if (!event.error && event.response.ok) {
            toast.add({
              title: "Done!",
              description: "Manager password changed successfully",
              icon: "i-lucide-circle-check",
              color: "success",
            });
          }
        },
      },
    );
  }

  function deleteManager(user: FlareManagerDetails$View) {
    return $api<number>(`${managementApi}/manager/${user.id}`, {
      method: "delete",
      ...messages,
    });
  }

  function fetchUsers(opts: UseFetchOptions<any> | undefined = undefined) {
    return useFetch<FlareUserDetails$View[]>(`${managementApi}/user`, {
      $fetch: $api,
      method: "get",
      ...opts,
    });
  }

  function createUser(request: FlareUserDetails$Request) {
    return $api<FlareUserDetails$View>(`${managementApi}/user`, {
      method: "post",
      body: request,
      ...messages,
    });
  }

  function updateUser(id: number, request: FlareUserDetails$Update) {
    return $api<FlareUserDetails$View>(`${managementApi}/user/${id}`, {
      method: "put",
      body: request,
      ...messages,
    });
  }

  function resetUserToken(user: FlareUserDetails$View) {
    return $api<FlareUserDetails$View>(
      `${managementApi}/user/${user.id}/reset`,
      {
        method: "put",
        ...messages,
        onResponse(event) {
          if (!event.error && event.response.ok) {
            toast.add({
              title: "Done!",
              description: "User token reset successfully",
              icon: "i-lucide-circle-check",
              color: "success",
            });
          }
        },
      },
    );
  }

  function deleteUser(user: FlareUserDetails$View) {
    return $api<number>(`${managementApi}/user/${user.id}`, {
      method: "delete",
      ...messages,
    });
  }

  function fetchProfilerSummaries(
    opts: UseFetchOptions<any> | undefined = undefined,
  ) {
    return useFetch<FlareProfileData$View[]>(`${userApi}/profiler`, {
      $fetch: $api,
      method: "get",
      ...opts,
    });
  }

  function refreshProfiler(key: string) {
    return $api<boolean>(`${userApi}/profiler/${key}`, {
      method: "patch",
      onRequestError() {
        toast.add({
          title: "Error",
          description: "Service down, please try again later",
          icon: "i-lucide-circle-x",
          color: "error",
        });
      },
      onResponseError() {
        toast.add({
          title: "Error",
          description:
            "Profiling token invalid or not authorized to perform this operation",
          icon: "i-lucide-circle-x",
          color: "error",
        });
      },
    });
  }

  function deleteProfiler(key: string) {
    return $api<number>(`${userApi}/profiler/${key}`, {
      method: "delete",
      onRequestError() {
        toast.add({
          title: "Error",
          description: "Service down, please try again later",
          icon: "i-lucide-circle-x",
          color: "error",
        });
      },
      onResponseError() {
        toast.add({
          title: "Error",
          description:
            "Profiling token invalid or not authorized to perform this operation",
          icon: "i-lucide-circle-x",
          color: "error",
        });
      },
    });
  }

  function fetchProfilerSummary(key: string) {
    return useFetch<FlareProfileData$View>(`${flarePath}/profiler/${key}`, {
      $fetch: $api,
      method: "get",
      server: base.request !== null,
    });
  }

  function fetchProfilerEncoded(key: string) {
    return $api<string>(`${flarePath}/profiler/encoded/${key}`, {
      method: "get",
    });
  }

  return {
    flareApi,
    managementApi,
    userApi,

    fetchManagers,
    createManager,
    updateManager,
    resetManagerPassword,
    deleteManager,

    fetchUsers,
    createUser,
    updateUser,
    resetUserToken,
    deleteUser,

    fetchProfilerSummaries,
    refreshProfiler,
    deleteProfiler,

    fetchProfilerSummary,
    fetchProfilerEncoded,
  };
}
