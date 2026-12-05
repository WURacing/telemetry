<template>
  <div class="hello">
    <div id="scichart-speed"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from "vue";
import { useFileStoreStore } from "../../stores/FileStore";
import { chartSyncService } from "../../services/chartSync";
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

// Retrieve data from store
const store = useFileStoreStore();
let sciChartSurface: SciChartSurface | null = null;
let speedDataSeries: XyDataSeries | null = null;

const timeData = computed(() => store.Time);
const gpsspeedData = computed(() => store.GPSSpeed);
let liveStatus = store.isLive;

const updateChart = () => {
  if (!sciChartSurface || !speedDataSeries) {
    return;
  }

  if (liveStatus) {
    let lb = gpsspeedData.value.length - 1;
    let lt = timeData.value.length - 1;
    if (lb >= 0 && lt >= 0) {
      speedDataSeries?.append(timeData.value[lt], gpsspeedData.value[lb]);
    }
  } else {
    speedDataSeries?.clear();
    speedDataSeries?.appendRange(timeData.value, gpsspeedData.value);
  }
};

onMounted(async () => {
  SciChartSurface.UseCommunityLicense();

  const { wasmContext, sciChartSurface: surface } = await SciChartSurface.create("scichart-speed", {
    theme: new SciChartJSDarkTheme(),
  });
  sciChartSurface = surface;

  // Create the data series once
  speedDataSeries = new XyDataSeries(wasmContext);

  // Renderable series with sleek purple line
  sciChartSurface.renderableSeries.add(new FastLineRenderableSeries(wasmContext, {
    stroke: "#a855f7",
    strokeThickness: 2.5,
    opacity: 1,
    dataSeries: speedDataSeries,
  }));

  // Only keep RolloverModifier for hover inspection; zoom/pan/scroll removed to lock the chart
  const modifierGroup = chartSyncService.modifierGroupId;
  sciChartSurface.chartModifiers.add(
    new RolloverModifier({ modifierGroup })
  );

  // Axes - Locked Y-axis from 0 to 70 mph with sleek dark styling
  sciChartSurface.yAxes.add(new NumericAxis(wasmContext, {
    axisTitle: "mph",
    autoRange: EAutoRange.Never,
    visibleRange: new NumberRange(0, 70),
    drawMajorGridLines: true,
    majorGridLineStyle: { stroke: "#1f2937", strokeThickness: 1 },
    drawMinorGridLines: false,
    labelStyle: { color: "#9ca3af", fontSize: 10 },
  }));

  sciChartSurface.xAxes.add(new NumericAxis(wasmContext, {
    autoRange: EAutoRange.Always,
    drawLabels: false,
    drawMajorGridLines: false,
    drawMinorGridLines: false,
  }));

  chartSyncService.register(sciChartSurface);
  updateChart(); // Initial chart setup

  watch([timeData, gpsspeedData], () => {
    updateChart();
  });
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
#scichart-speed {
  width: 100%;
  height: 240px;
}
</style>