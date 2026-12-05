<script setup lang="ts">
import { chartGroups } from "~/charts/definitions";

interface Row {
  group: string;
  chart: string;
  key: string;
  pattern: boolean;
  series: string;
  yLabel: string;
  source: string;
  groupSpan: number;
  chartSpan: number;
}

const rows: Row[] = [];
for (const group of chartGroups) {
  const groupStart = rows.length;
  for (const chart of group.charts) {
    const chartStart = rows.length;
    const source = chart.source === "events" ? "Event" : "Live";
    const entries =
      "pattern" in chart
        ? [{ key: chart.pattern, name: chart.name, pattern: true }]
        : chart.series.map((s) => ({ key: s.key, name: s.name, pattern: false }));
    const chartLabel =
      chart.title ?? ("pattern" in chart ? chart.name.replace("%s", "…") : entries.map((e) => e.name).join(", "));
    for (const entry of entries) {
      rows.push({
        group: group.title,
        chart: chartLabel,
        key: entry.key,
        pattern: entry.pattern,
        series: entry.name,
        yLabel: chart.yLabel,
        source,
        groupSpan: 0,
        chartSpan: 0,
      });
    }
    rows[chartStart]!.chartSpan = rows.length - chartStart;
  }
  rows[groupStart]!.groupSpan = rows.length - groupStart;
}
</script>

<template>
  <ProseTable>
    <ProseThead>
      <ProseTr>
        <ProseTh>Group</ProseTh>
        <ProseTh>Chart</ProseTh>
        <ProseTh>Key</ProseTh>
        <ProseTh>Series name</ProseTh>
        <ProseTh>Y axis</ProseTh>
        <ProseTh>Type</ProseTh>
      </ProseTr>
    </ProseThead>
    <ProseTbody>
      <ProseTr v-for="(row, i) in rows" :key="i">
        <ProseTd v-if="row.groupSpan" :rowspan="row.groupSpan" class="align-top font-semibold">
          {{ row.group }}
        </ProseTd>
        <ProseTd v-if="row.chartSpan" :rowspan="row.chartSpan" class="align-top">
          {{ row.chart }}
        </ProseTd>
        <ProseTd>
          <ProseCode>{{ row.key }}</ProseCode>
          <UBadge
            v-if="row.pattern"
            label="pattern"
            color="neutral"
            variant="subtle"
            size="sm"
            class="ms-1"
          />
        </ProseTd>
        <ProseTd>{{ row.series }}</ProseTd>
        <ProseTd>{{ row.yLabel }}</ProseTd>
        <ProseTd>{{ row.source }}</ProseTd>
      </ProseTr>
    </ProseTbody>
  </ProseTable>
</template>
