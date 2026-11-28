import type {
  CreateProfile_TimelineData,
  CreateProfile_V3,
  TimelineFile,
} from "~/proto/ProfileFile_pb";
import type {
  ChartCurve,
  ChartDefinition,
  ChartGroupDefinition,
  ChartRow,
  ChartSeries,
  ChartSource,
  ResolvedChart,
  ResolvedGroup,
  ValueTransform,
} from "~/types/charts";

export const GIB: ValueTransform = { scale: 1 / 1073741824 };
export const PERCENT: ValueTransform = { scale: 100 };

const OTHER_GROUP = "Other Metrics";
const METADATA_COLOR = "#FD81B7";
const RAW_COLOR = "#ffffff";

const timeFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function formatTime(epochMillis: number): string {
  return timeFormat.format(new Date(epochMillis));
}

export interface LiveSeries {
  at: number[];
  values: number[];
}

export interface EventPoint {
  time: string;
  value: number;
}

export interface TimelineIndex {
  times: string[];
  live: Map<string, LiveSeries>;
  events: Map<string, EventPoint[]>;
}

export function indexTimeline(samples: readonly TimelineFile[]): TimelineIndex {
  const times: string[] = [];
  const live = new Map<string, LiveSeries>();
  const events = new Map<string, EventPoint[]>();

  samples.forEach((sample, at) => {
    times.push(formatTime(sample.startedAt));

    for (const entry of sample.live) {
      const avg = entry.data.reduce((a, b) => a + b, 0) / entry.data.length;
      if (!Number.isFinite(avg)) {
        continue;
      }
      let series = live.get(entry.type);
      if (!series) {
        series = { at: [], values: [] };
        live.set(entry.type, series);
      }
      series.at.push(at);
      series.values.push(avg);
    }

    for (const entry of sample.events) {
      let points = events.get(entry.type);
      if (!points) {
        points = [];
        events.set(entry.type, points);
      }
      points.push({ time: formatTime(entry.time), value: entry.duration });
      points.push({ time: formatTime(entry.time + entry.duration), value: 0 });
    }
  });

  return { times, live, events };
}

export function applyTransform(value: number, transform: ValueTransform = {}): number {
  const scaled = transform.scale === undefined ? value : value * transform.scale;
  const round = transform.round ?? 2;
  if (round === false) {
    return scaled;
  }
  const factor = 10 ** round;
  return Math.round(scaled * factor) / factor;
}

export function describeFormat(format: string | undefined): {
  yLabel?: string;
  transform: ValueTransform;
} {
  if (format === "builtin:percent") {
    return { yLabel: "Percent", transform: PERCENT };
  }
  if (format === "builtin:bytes") {
    return { yLabel: "GiB", transform: GIB };
  }
  if (format === "builtin:ms") {
    return { yLabel: "Milliseconds", transform: {} };
  }
  if (format?.startsWith("builtin:suffix:")) {
    const [singular, plural] = format.slice("builtin:suffix:".length).split(":");
    const label = (plural ?? singular ?? "").trim();
    return { yLabel: label || undefined, transform: {} };
  }
  return { transform: {} };
}

type Claim = (source: ChartSource, key: string) => boolean;

function keysOf(index: TimelineIndex, source: ChartSource): Iterable<string> {
  return source === "live" ? index.live.keys() : index.events.keys();
}

function hasData(index: TimelineIndex, source: ChartSource, key: string): boolean {
  return source === "live" ? index.live.has(key) : index.events.has(key);
}

function buildChart(
  index: TimelineIndex,
  id: string,
  source: ChartSource,
  series: ChartSeries[],
  options: {
    title?: string;
    description?: string;
    yLabel: string;
    curve?: ChartCurve;
    transform?: ValueTransform;
  },
): ResolvedChart {
  const categories: ResolvedChart["categories"] = {};
  let data: ChartRow[];

  if (source === "events") {
    data = [];
    series.forEach((s, i) => {
      const prop = `s${i}`;
      categories[prop] = { name: s.name, color: s.color };
      for (const point of index.events.get(s.key)!) {
        data.push({ time: point.time, [prop]: applyTransform(point.value, options.transform) });
      }
    });
  } else if (series.length === 1) {
    const s = series[0]!;
    const points = index.live.get(s.key)!;
    categories.s0 = { name: s.name, color: s.color };
    data = points.values.map((value, i) => ({
      time: index.times[points.at[i]!]!,
      s0: applyTransform(value, options.transform),
    }));
  } else {
    const rows: ChartRow[] = [];
    series.forEach((s, i) => {
      const prop = `s${i}`;
      categories[prop] = { name: s.name, color: s.color };
      const points = index.live.get(s.key)!;
      points.values.forEach((value, j) => {
        const at = points.at[j]!;
        const row = (rows[at] ??= { time: index.times[at]! });
        row[prop] = applyTransform(value, options.transform);
      });
    });
    data = rows.filter((row) => row !== undefined);
  }

  return {
    id,
    title: options.title,
    description: options.description,
    yLabel: options.yLabel,
    curve: options.curve ?? "smooth",
    data,
    categories,
  };
}

function resolveDefinition(
  index: TimelineIndex,
  id: string,
  definition: ChartDefinition,
  claim: Claim,
): ResolvedChart | undefined {
  const source = definition.source ?? "live";
  let series: ChartSeries[];

  if ("pattern" in definition) {
    const [prefix = "", suffix = ""] = definition.pattern.split("*");
    series = [];
    for (const key of keysOf(index, source)) {
      if (
        key.length < prefix.length + suffix.length ||
        !key.startsWith(prefix) ||
        !key.endsWith(suffix) ||
        !claim(source, key)
      ) {
        continue;
      }
      const identifier = key.slice(prefix.length, key.length - suffix.length);
      series.push({
        key,
        name: definition.name.replace("%s", identifier),
        color: definition.color,
      });
    }
  } else {
    series = definition.series.filter(
      (s) => claim(source, s.key) && hasData(index, source, s.key),
    );
  }

  if (series.length === 0) {
    return undefined;
  }
  return buildChart(index, id, source, series, definition);
}

function fallbackChart(
  index: TimelineIndex,
  source: ChartSource,
  key: string,
  metadata: CreateProfile_TimelineData | undefined,
  categorised: boolean,
): ResolvedChart {
  const id = `${source}:${key}`;
  const curve: ChartCurve = source === "events" ? "step" : "smooth";
  if (!metadata && !categorised) {
    return buildChart(index, id, source, [{ key, name: key, color: RAW_COLOR }], {
      yLabel: key,
      curve,
    });
  }
  const name = metadata?.name || key;
  const format = describeFormat(metadata?.format);
  return buildChart(index, id, source, [{ key, name, color: METADATA_COLOR }], {
    description: metadata?.description || undefined,
    yLabel: format.yLabel ?? name,
    curve,
    transform: format.transform,
  });
}

export function resolveChartGroups(
  index: TimelineIndex,
  definitions: readonly ChartGroupDefinition[],
  v3?: CreateProfile_V3,
): ResolvedGroup[] {
  const claimed = new Set<string>();
  const claim: Claim = (source, key) => {
    const id = `${source}:${key}`;
    if (claimed.has(id)) {
      return false;
    }
    claimed.add(id);
    return true;
  };

  const groups: ResolvedGroup[] = [];
  definitions.forEach((group, g) => {
    const charts: ResolvedChart[] = [];
    group.charts.forEach((definition, c) => {
      const chart = resolveDefinition(index, `${g}:${c}`, definition, claim);
      if (chart) {
        charts.push(chart);
      }
    });
    if (charts.length > 0) {
      groups.push({ title: group.title, fallback: false, charts });
    }
  });

  const timelineData = v3?.timelineData ?? {};
  const categoryOf = new Map<string, string>();
  const byCategory = new Map<string, ResolvedChart[]>();
  for (const category of v3?.graphCategories ?? []) {
    byCategory.set(category.name, byCategory.get(category.name) ?? []);
    for (const key of category.types) {
      if (!categoryOf.has(key)) {
        categoryOf.set(key, category.name);
      }
    }
  }

  const other: ResolvedChart[] = [];
  for (const source of ["live", "events"] as const) {
    for (const key of keysOf(index, source)) {
      if (!claim(source, key)) {
        continue;
      }
      const metadata = Object.hasOwn(timelineData, key) ? timelineData[key] : undefined;
      const category = categoryOf.get(key);
      const chart = fallbackChart(index, source, key, metadata, category !== undefined);
      (category === undefined ? other : byCategory.get(category)!).push(chart);
    }
  }

  for (const [title, charts] of byCategory) {
    if (charts.length > 0) {
      groups.push({ title, fallback: true, charts });
    }
  }
  if (other.length > 0) {
    groups.push({ title: OTHER_GROUP, fallback: true, charts: other });
  }
  return groups;
}
