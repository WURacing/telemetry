<template>
  <div class="hello">
    <div id="scichart-brakes"></div>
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
let brakeDataSeries: XyDataSeries | null = null;

const timeData = computed(() => store.Time);
const brakepressureData = computed(() => store.FrBrakePressure);

const updateChart = () => {
  if (!sciChartSurface || !brakeDataSeries) return;
  const cfg = channelConfig['FrBrakePressure'];
  brakeDataSeries.clear();
  brakeDataSeries.appendRange(
    timeData.value.slice(-cfg.windowSamples),
    brakepressureData.value.slice(-cfg.windowSamples)
  );
};

onMounted(async () => {
  SciChartSurface.UseCommunityLicense();
  const cfg = channelConfig['FrBrakePressure'];

  const { wasmContext, sciChartSurface: surface } = await SciChartSurface.create("scichart-brakes", {
    theme: new SciChartJSDarkTheme(),
  });
  sciChartSurface = surface;
  brakeDataSeries = new XyDataSeries(wasmContext);

  sciChartSurface.renderableSeries.add(new FastLineRenderableSeries(wasmContext, {
    stroke: "#ef4444", // Sleek red matching your theme
    strokeThickness: 2.5,
    opacity: 1,
    dataSeries: brakeDataSeries,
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
  watch([timeData, brakepressureData], updateChart);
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
#scichart-brakes {
  width: 100%;
  height: 240px;
}
</style>