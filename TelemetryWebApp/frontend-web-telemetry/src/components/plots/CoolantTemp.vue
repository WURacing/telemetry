<template>
  <div class="hello">
    <div id="scichart-coolanttemp"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from "vue";
import { useFileStoreStore } from "../../stores/FileStore";
import { chartSyncService } from "../../services/chartSync";
import { channelConfig } from "../../services/channelConfig";
import {
  SciChartSurface,
  NumericAxis,
  EAutoRange,
  NumberRange,
  FastLineRenderableSeries,
  XyDataSeries,
  SciChartJSDarkTheme,
  RolloverModifier
} from "scichart";

const store = useFileStoreStore();
let sciChartSurface: SciChartSurface | null = null;
let coolanttempDataSeries: XyDataSeries | null = null;

const timeData = computed(() => store.Time);
const coolanttempData = computed(() => store.CoolantTemp);

const updateChart = () => {
  if (!sciChartSurface || !coolanttempDataSeries) return;
  const cfg = channelConfig['CoolantTemp'];
  coolanttempDataSeries.clear();
  coolanttempDataSeries.appendRange(
    timeData.value.slice(-cfg.windowSamples),
    coolanttempData.value.slice(-cfg.windowSamples)
  );
};

onMounted(async () => {
  SciChartSurface.UseCommunityLicense();
  const cfg = channelConfig['CoolantTemp'];

  const { wasmContext, sciChartSurface: surface } = await SciChartSurface.create("scichart-coolanttemp", {
    theme: new SciChartJSDarkTheme(),
  });
  sciChartSurface = surface;
  coolanttempDataSeries = new XyDataSeries(wasmContext);

  sciChartSurface.renderableSeries.add(new FastLineRenderableSeries(wasmContext, {
    stroke: "#a855f7", // Sleek purple matching your theme
    strokeThickness: 2.5,
    opacity: 1,
    dataSeries: coolanttempDataSeries,
  }));

  // X Axis (Time / Samples) - Minimalist & clean
  sciChartSurface.xAxes.add(new NumericAxis(wasmContext, {
    autoRange: EAutoRange.Always,
    drawLabels: false,
    drawMajorGridLines: false,
    drawMinorGridLines: false,
  }));

  // Y Axis - Locked to config range with sleek dark styling
  sciChartSurface.yAxes.add(new NumericAxis(wasmContext, {
    axisTitle: cfg.yUnit,
    autoRange: EAutoRange.Never,
    visibleRange: new NumberRange(cfg.yMin || 0, cfg.yMax),
    drawMajorGridLines: true,
    majorGridLineStyle: { stroke: "#1f2937", strokeThickness: 1 },
    drawMinorGridLines: false,
    labelStyle: { color: "#9ca3af", fontSize: 10 },
  }));

  // Only keep RolloverModifier for hover inspection; zoom/pan/scroll removed to lock the charts
  const modifierGroup = chartSyncService.modifierGroupId;
  sciChartSurface.chartModifiers.add(
    new RolloverModifier({ modifierGroup })
  );

  chartSyncService.register(sciChartSurface);
  updateChart();
  watch([timeData, coolanttempData], updateChart);
});

onUnmounted(() => {
  if (sciChartSurface) {
    chartSyncService.unregister(sciChartSurface);
    sciChartSurface.delete();
    sciChartSurface = null;
  }
});
</script>

<style scoped>
#scichart-coolanttemp {
  width: 100%;
  height: 240px;
}
</style>