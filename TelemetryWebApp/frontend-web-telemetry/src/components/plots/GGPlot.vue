<template>
  <div class="gg-plot">
    <div id="scichart-gg" />
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, onMounted, watch, computed } from "vue";
import { useFileStoreStore } from "../../stores/FileStore";
import {
  SciChartSurface,
  NumericAxis,
  EAutoRange,
  NumberRange,
  XyDataSeries,
  XyScatterRenderableSeries,
  EllipsePointMarker,
  SciChartJSDarkTheme,
} from "scichart";

// Retrieve data from store
const store = useFileStoreStore();
let sciChartSurface: SciChartSurface | null = null;
let ggDataSeries: XyDataSeries | null = null;

const xValues = computed(() => store.LatAcc);
const yValues = computed(() => store.LongAcc);
let liveStatus = store.isLive;

const updateChart = () => {
  if (!sciChartSurface || !ggDataSeries) {
    return;
  }

  if (liveStatus) {
    let lb = yValues.value.length - 1;
    let lt = xValues.value.length - 1;
    if (lt >= 0 && lb >= 0) {
      ggDataSeries?.append(xValues.value[lt], yValues.value[lb]);
    }
  } else {
    ggDataSeries?.clear();
    ggDataSeries?.appendRange(xValues.value, yValues.value);
  }
};

onMounted(async () => {
  SciChartSurface.UseCommunityLicense();

  const { wasmContext, sciChartSurface: surface } = await SciChartSurface.create("scichart-gg", {
    theme: new SciChartJSDarkTheme(),
  });
  sciChartSurface = surface;

  // Create the data series once
  ggDataSeries = new XyDataSeries(wasmContext);

  // Renderable scatter series with sleek blue markers
  sciChartSurface.renderableSeries.add(new XyScatterRenderableSeries(wasmContext, {
    strokeThickness: 0,
    pointMarker: new EllipsePointMarker(wasmContext, {
      width: 3,
      height: 3,
      strokeThickness: 0,
      fill: "#3b82f6", // Sleek blue matching your theme
      opacity: 0.8
    }),
    dataSeries: ggDataSeries
  }));

  // X Axis (Lateral G) - Locked fixed range for a stable friction circle
  sciChartSurface.xAxes.add(new NumericAxis(wasmContext, {
    isInnerAxis: false,
    drawMajorGridLines: true,
    majorGridLineStyle: { stroke: "#1f2937", strokeThickness: 1 },
    drawMinorGridLines: false,
    drawLabels: true,
    autoRange: EAutoRange.Never,
    visibleRange: new NumberRange(-1.5, 1.5),
    labelStyle: { color: "#9ca3af", fontSize: 10 },
  }));

  // Y Axis (Longitudinal G) - Locked fixed range
  sciChartSurface.yAxes.add(new NumericAxis(wasmContext, {
    isInnerAxis: false,
    drawMajorGridLines: true,
    majorGridLineStyle: { stroke: "#1f2937", strokeThickness: 1 },
    drawMinorGridLines: false,
    drawLabels: true,
    autoRange: EAutoRange.Never,
    visibleRange: new NumberRange(-1.5, 1.5),
    labelStyle: { color: "#9ca3af", fontSize: 10 },
  }));

  // Zoom and pan modifiers removed to lock the chart cleanly

  updateChart(); // Initial chart setup

  watch([xValues, yValues], () => {
    updateChart();
  });
});

onUnmounted(async () => {
  if (sciChartSurface) {
    sciChartSurface.delete();
    sciChartSurface = null;
  }
});
</script>

<style scoped>
#scichart-gg {
  width: 100%;
  height: 100%;
}
</style>