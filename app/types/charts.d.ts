export type ChartSource = "live" | "events";

export type ChartCurve = "smooth" | "step";

export interface ValueTransform {
  scale?: number;
  round?: number | false;
}

export interface ChartSeries {
  key: string;
  name: string;
  color: string;
}

interface ChartDefinitionBase {
  title?: string;
  description?: string;
  yLabel: string;
  source?: ChartSource;
  curve?: ChartCurve;
  transform?: ValueTransform;
}

export interface StaticChartDefinition extends ChartDefinitionBase {
  series: ChartSeries[];
}

export interface PatternChartDefinition extends ChartDefinitionBase {
  pattern: string;
  name: string;
  color: string;
}

export type ChartDefinition = StaticChartDefinition | PatternChartDefinition;

export interface ChartGroupDefinition {
  title: string;
  charts: ChartDefinition[];
}

export type ChartRow = Record<string, string | number>;

export interface ResolvedChart {
  id: string;
  title?: string;
  description?: string;
  yLabel: string;
  curve: ChartCurve;
  data: ChartRow[];
  categories: Record<string, { name: string; color: string }>;
}

export interface ResolvedGroup {
  title: string;
  fallback: boolean;
  charts: ResolvedChart[];
}
