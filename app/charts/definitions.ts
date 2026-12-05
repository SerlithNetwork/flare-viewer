import type { ChartGroupDefinition, ValueTransform } from "~/types/charts";
import { GIB } from "~/util/timeline-utils";

const CPU: ValueTransform = { scale: 1000 };
const RAW: ValueTransform = { round: false };
const INTEGER: ValueTransform = { round: 0 };

export const chartGroups: ChartGroupDefinition[] = [
  {
    title: "Performance Metrics",
    charts: [
      {
        yLabel: "Ticks",
        series: [{ key: "airplane:tps", name: "TPS", color: "#53DB75" }],
      },
      {
        yLabel: "Milliseconds",
        series: [{ key: "airplane:mspt", name: "MSPT", color: "#53DBC7" }],
      },
    ],
  },
  {
    title: "World Performance Metrics",
    charts: [
      {
        yLabel: "Milliseconds",
        pattern: "flare:perf:world[*]:mspt",
        name: "World [%s] MSPT",
        color: "#53DBC7",
        transform: RAW,
      },
    ],
  },
  {
    title: "Region Performance Metrics",
    charts: [
      {
        yLabel: "Ticks",
        pattern: "flare:perf:region[*]:tps",
        name: "Region [%s] TPS",
        color: "#53DB75",
        transform: RAW,
      },
      {
        yLabel: "Milliseconds",
        pattern: "flare:perf:region[*]:mspt",
        name: "Region [%s] MSPT",
        color: "#53DBC7",
        transform: RAW,
      },
    ],
  },
  {
    title: "Region Scheduler",
    charts: [
      {
        title: "Region TPS",
        yLabel: "Ticks",
        series: [
          { key: "flare:fidorial:region:tps_min", name: "Worst", color: "#2E9E4F" },
          { key: "flare:fidorial:region:tps_avg", name: "Average", color: "#53DB75" },
          { key: "flare:fidorial:region:tps_max", name: "Best", color: "#A8F0BA" },
        ],
      },
      {
        title: "Region MSPT",
        yLabel: "Milliseconds",
        series: [
          { key: "flare:fidorial:region:mspt_min", name: "Best", color: "#A8EFE6" },
          { key: "flare:fidorial:region:mspt_avg", name: "Average", color: "#53DBC7" },
          { key: "flare:fidorial:region:mspt_max", name: "Worst", color: "#2A9E8F" },
        ],
      },
      {
        yLabel: "Tasks",
        series: [
          { key: "flare:fidorial:region:queued", name: "Queued Region Tasks", color: "#FFD36E" },
        ],
      },
      {
        yLabel: "Regions",
        series: [
          { key: "flare:fidorial:regioncount", name: "Active Regions", color: "#FF8787" },
        ],
      },
    ],
  },
  {
    title: "Resource Utilisation",
    charts: [
      {
        yLabel: "Usage %",
        transform: CPU,
        series: [{ key: "builtin:stat:cpu_process", name: "CPU Process", color: "#A579F7" }],
      },
      {
        yLabel: "Usage %",
        transform: CPU,
        series: [{ key: "builtin:stat:cpu", name: "CPU System", color: "#7B38E8" }],
      },
      {
        yLabel: "GiB",
        transform: GIB,
        series: [{ key: "builtin:stat:memory_used", name: "Memory Used", color: "#FFB46E" }],
      },
      {
        yLabel: "GiB",
        transform: GIB,
        series: [{ key: "builtin:stat:memory_total", name: "Memory Allocated", color: "#FF996E" }],
      },
    ],
  },
  {
    title: "World Resources",
    charts: [
      {
        yLabel: "Players",
        series: [{ key: "airplane:world:playercount", name: "Players", color: "#FCD4FF" }],
      },
      {
        yLabel: "Entities",
        series: [{ key: "airplane:world:entitycount", name: "Entities", color: "#FCC7FF" }],
      },
      {
        yLabel: "Block Entities",
        series: [
          { key: "airplane:world:blockentitycount", name: "Block Entities", color: "#FCBDFF" },
        ],
      },
      {
        yLabel: "Chunks Loaded",
        series: [{ key: "airplane:world:chunkcount", name: "Chunks", color: "#FF8787" }],
      },
      {
        yLabel: "Regions",
        pattern: "flare:count:world[*]:regions",
        name: "World [%s] Regions",
        color: "#FF8787",
        transform: INTEGER,
      },
    ],
  },
  {
    title: "Proxy Resources",
    charts: [
      {
        yLabel: "Players",
        series: [{ key: "flare:proxy:playercount", name: "Players", color: "#FCD4FF" }],
      },
      {
        yLabel: "Servers",
        series: [{ key: "flare:proxy:servercount", name: "Servers", color: "#FF8787" }],
      },
    ],
  },
  {
    title: "Garbage Collections",
    charts: [
      {
        yLabel: "Milliseconds",
        source: "events",
        curve: "step",
        series: [{ key: "builtin:gc:minor", name: "Minor GC Pause", color: "#5476FF" }],
      },
      {
        yLabel: "Milliseconds",
        source: "events",
        curve: "step",
        series: [{ key: "builtin:gc:generic", name: "Generic GC Pause", color: "#2954FF" }],
      },
      {
        yLabel: "Milliseconds",
        source: "events",
        curve: "step",
        series: [{ key: "builtin:gc:major", name: "Major GC Pause", color: "#082FC9" }],
      },
    ],
  },
  {
    title: "Thread Utilisation",
    charts: [
      {
        yLabel: "Threads",
        series: [{ key: "builtin:thread:threadcount", name: "Native Threads", color: "#ADFFB2" }],
      },
      {
        yLabel: "Threads",
        series: [{ key: "builtin:thread:daemoncount", name: "Daemon Threads", color: "#C7FFCC" }],
      },
      {
        yLabel: "Threads",
        series: [
          { key: "builtin:thread:startedcount", name: "Threads Started", color: "#4DFFC0" },
        ],
      },
      {
        yLabel: "Threads",
        series: [
          { key: "builtin:thread:peakcount", name: "Max Threads Lifetime", color: "#4DFFC0" },
        ],
      },
      {
        yLabel: "Threads",
        series: [
          {
            key: "builtin:thread:schedulercount",
            name: "Craft Async Scheduler Threads",
            color: "#80FF88",
          },
        ],
      },
      {
        yLabel: "Threads",
        series: [
          {
            key: "builtin:thread:foliaschedulercount",
            name: "Folia Async Scheduler Threads",
            color: "#80FF88",
          },
        ],
      },
    ],
  },
];
