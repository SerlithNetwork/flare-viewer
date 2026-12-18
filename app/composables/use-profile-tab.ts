export type ProfileTab = "profiler" | "config" | "server" | "system";

export const profileTabs: { value: ProfileTab; label: string }[] = [
  { value: "profiler", label: "Profiler" },
  { value: "config", label: "Configurations" },
  { value: "server", label: "Statistics" },
  { value: "system", label: "System" },
];

export function useProfileTab() {
  const route = useRoute();

  const tab = computed<ProfileTab>(() => {
    const raw = route.query.tab;
    const value = Array.isArray(raw) ? raw[0] : raw;
    return (
      profileTabs.find((entry) => entry.value === value)?.value ?? "profiler"
    );
  });

  function tabLocation(target: ProfileTab) {
    return {
      path: route.path,
      query: {
        ...route.query,
        tab: target === "profiler" ? undefined : target,
      },
    };
  }

  return { tab, tabLocation };
}
