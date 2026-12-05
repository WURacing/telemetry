<template>
  <div class="hello">
    <div id="scichart-fuelpressure"></div>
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
let fuelPressureDataSeries: XyDataSeries | null = null;

const timeData = computed(() => store.Time);
const fuelPressureData = computed(() => store.FuelPressure);

const updateChart = () => {
  if (!sciChartSurface || !fuelPressureDataSeries) return;
  const cfg = channelConfig['FuelPressure'];
  fuelPressureDataSeries.clear();
  fuelPressureDataSeries.appendRange(
    timeData.value.slice(-cfg.windowSamples),
    fuelPressureData.value.slice(-cfg.windowSamples)
  );
};

onMounted(async () => {
  SciChartSurface.UseCommunityLicense();
  const cfg = channelConfig['FuelPressure'];

  const { wasmContext, sciChartSurface: surface } = await SciChartSurface.create("scichart-fuelpressure", {
    theme: new SciChartJSDarkTheme(),
  });
  sciChartSurface = surface;
  fuelPressureDataSeries = new XyDataSeries(wasmContext);

  sciChartSurface.renderableSeries.add(new FastLineRenderableSeries(wasmContext, {
    stroke: "#f97316", // Sleek orange matching your theme
    strokeThickness: 2.5,
    opacity: 1,
    dataSeries: fuelPressureDataSeries,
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

  // Zoom/pan/scroll modifiers removed so the chart stays locked; keeping RolloverModifier for tooltips
  const modifierGroup = chartSyncService.modifierGroupId;
  sciChartSurface.chartModifiers.add(
    new RolloverModifier({ modifierGroup })
  );

  chartSyncService.register(sciChartSurface);
  updateChart();
  watch([timeData, fuelPressureData], updateChart);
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
#scichart-fuelpressure {
  width: 100%;
  height: 240px;
}
</style>