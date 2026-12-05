<template>
  <div class="space-y-6 pb-8">
    <!-- View Sub-Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-white flex items-center gap-3">
          Live telemetry
          <span class="text-xs font-normal text-gray-400 font-mono">ENDURANCE / RUN 03</span>
        </h2>
      </div>

      <!-- Quick Action Controls -->
      <div class="flex items-center gap-3">
        <span class="px-2.5 py-1 rounded bg-[#1a1f2c] border border-gray-800 text-xs text-emerald-400 font-mono">
          {{ liveSampleRate }} Hz
        </span>
        <select class="bg-[#1a1f2c] border border-gray-800 text-xs text-gray-300 rounded px-3 py-1 font-mono focus:outline-none">
          <option>Last 60 seconds</option>
          <option>Last 3 minutes</option>
          <option>Full session</option>
        </select>
        <button class="bg-[#1a1f2c] hover:bg-gray-800 border border-gray-800 text-xs text-gray-300 font-medium px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer">
          <span>⏸</span> Pause
        </button>
        <button class="bg-[#1a1f2c] hover:bg-gray-800 border border-gray-800 text-xs text-gray-300 font-medium px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer">
          <span>📥</span> Export
        </button>
      </div>
    </div>

    <!-- Command Center Asymmetric Split -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      <!-- LEFT ANCHOR COLUMN (4 cols): Track Map + Sector Split & Lap Analysis -->
      <div class="xl:col-span-4 space-y-6 xl:sticky xl:top-0">
        
        <!-- Track Map Card -->
        <div v-if="isEnabled('trackmap')" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-5 flex flex-col h-[380px]">
          <div class="flex justify-between items-start mb-2">
            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-gray-400">TRACK MAP</h3>
              <span class="text-[10px] text-gray-500">St. Louis, Missouri</span>
            </div>
            <span class="text-[10px] font-mono text-gray-500">↑ N / GPS LIVE</span>
          </div>

          <div class="flex-1 w-full bg-[#0b0e14]/50 rounded border border-gray-800/40 p-2 overflow-hidden relative flex items-center justify-center my-2">
            <TrackMap class="w-full h-full object-contain" />
          </div>

          <div class="flex justify-between items-center text-xs pt-3 border-t border-gray-800/60 font-mono">
            <div>
              <span class="text-gray-500 uppercase text-[10px] block">LAST LAP</span>
              <span class="text-white font-semibold">{{ liveLastLapTime }}</span>
            </div>
            <div>
              <span class="text-gray-500 uppercase text-[10px] block">SESSION BEST</span>
              <span class="text-red-400 font-semibold">{{ liveBestLapTime }}</span>
            </div>
            <div class="text-right">
              <span class="text-gray-500 uppercase text-[10px] block">DELTA</span>
              <span class="text-emerald-400 font-semibold">{{ liveLapDelta }}</span>
            </div>
          </div>
        </div>

        <!-- Sector Split & Lap Analysis Table -->
        <div class="bg-[#12161f] border border-gray-800/80 rounded-xl p-5">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xs font-bold uppercase tracking-wider text-gray-400">TIMING & LAP SPLITS</h3>
            <span class="text-[10px] font-mono" :class="store.isLive ? 'text-emerald-400' : 'text-amber-400'">
              {{ store.isLive ? 'LIVE STREAM' : 'STANDBY' }}
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr class="text-gray-500 border-b border-gray-800 text-[10px] uppercase">
                  <th class="pb-2">LAP</th>
                  <th class="pb-2">TIME</th>
                  <th class="pb-2">S1</th>
                  <th class="pb-2">S2</th>
                  <th class="pb-2">S3</th>
                  <th class="pb-2 text-right">DELTA</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-800/50">
                <tr v-if="store.laps && store.laps.length > 0" v-for="lap in store.laps" :key="lap.number" class="text-white" :class="{ 'bg-red-950/20': lap.isBest }">
                  <td class="py-2 font-bold">{{ lap.number }}</td>
                  <td class="py-2 font-bold" :class="lap.isBest ? 'text-red-400' : 'text-white'">{{ lap.time }}</td>
                  <td class="py-2 text-gray-300">{{ lap.sector1 }}</td>
                  <td class="py-2 text-emerald-400">{{ lap.sector2 }}</td>
                  <td class="py-2 text-emerald-400">{{ lap.sector3 }}</td>
                  <td class="py-2 text-right font-bold" :class="Number(lap.delta) < 0 ? 'text-emerald-400' : 'text-red-400'">{{ lap.delta }}</td>
                </tr>
                <tr v-else>
                  <td colspan="6" class="py-6 text-center text-gray-500 italic text-[11px]">
                    {{ store.isLive ? 'Waiting for completed laps...' : 'No active telemetry session' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex justify-between items-center text-[10px] font-mono text-gray-500 mt-4 pt-3 border-t border-gray-800">
            <span>
              ECU: 
              <span :class="store.isLive ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'">
                {{ store.isLive ? 'ONLINE' : 'OFFLINE' }}
              </span>
            </span>
            <span :class="store.isLive ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'">
              ● {{ store.isLive ? 'NOMINAL' : 'NO SIGNAL' }}
            </span>
          </div>
        </div>
      </div>

      <!-- RIGHT TELEMETRY STREAM COLUMN (8 cols): Grouped by Vehicle Subsystem -->
      <div class="xl:col-span-8 space-y-6">

        <!-- SUBSYSTEM 1: VEHICLE DYNAMICS -->
        <section v-if="isEnabled('speed') || isEnabled('ggplot')" class="space-y-3">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- GPS Speed (7 cols) -->
            <div v-if="isEnabled('speed')" :class="isEnabled('ggplot') ? 'lg:col-span-7' : 'lg:col-span-12'" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[240px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">VEHICLE SPEED</span>
                <span class="px-2 py-0.5 rounded bg-purple-950/50 border border-purple-800/50 text-xs font-bold text-purple-300 font-mono">
                  {{ liveSpeed }} mph
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <VehicleSpeed class="w-full h-full absolute inset-0" />
              </div>
            </div>

            <!-- G-G Friction Circle (5 cols) -->
            <div v-if="isEnabled('ggplot')" :class="isEnabled('speed') ? 'lg:col-span-5' : 'lg:col-span-12'" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[240px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">G-G DIAGRAM</span>
                <span class="px-2 py-0.5 rounded bg-blue-950/50 border border-blue-800/50 text-xs font-bold text-blue-300 font-mono">
                  {{ liveLatG }} G
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <GGPlot class="w-full h-full absolute inset-0" />
              </div>
            </div>
          </div>
        </section>

        <!-- SUBSYSTEM 2: DRIVER INPUTS -->
        <section v-if="isEnabled('throttle') || isEnabled('brake')" class="space-y-3">

          <div class="space-y-4">
            <!-- Throttle Position -->
            <div v-if="isEnabled('throttle')" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[220px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">THROTTLE POSITION</span>
                <span class="px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/50 text-xs font-bold text-emerald-300 font-mono">
                  {{ liveThrottle }} %
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <ThrottlePos class="w-full h-full absolute inset-0" />
              </div>
            </div>

            <!-- Brake Pressure -->
            <div v-if="isEnabled('brake')" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[220px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">BRAKE PRESSURE</span>
                <span class="px-2 py-0.5 rounded bg-red-950/50 border border-red-800/50 text-xs font-bold text-red-300 font-mono">
                  {{ liveBrake }} bar
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <BrakePos class="w-full h-full absolute inset-0" />
              </div>
            </div>
          </div>
        </section>

        <!-- SUBSYSTEM 3: POWERTRAIN & THERMAL -->
        <section v-if="isEnabled('rpm') || isEnabled('coolant')" class="space-y-3">

          <div class="space-y-4">
            <!-- Engine RPM -->
            <div v-if="isEnabled('rpm')" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[220px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">ENGINE RPM</span>
                <span class="px-2 py-0.5 rounded bg-amber-950/50 border border-amber-800/50 text-xs font-bold text-amber-300 font-mono">
                  {{ liveRpm }} rpm
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <EngineSpeed class="w-full h-full absolute inset-0" />
              </div>
            </div>

            <!-- Coolant Temperature -->
            <div v-if="isEnabled('coolant')" class="bg-[#12161f] border border-gray-800/80 rounded-xl p-4 flex flex-col h-[220px]">
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase tracking-wider text-gray-400">COOLANT TEMPERATURE</span>
                <span class="px-2 py-0.5 rounded bg-purple-950/50 border border-purple-800/50 text-xs font-bold text-purple-300 font-mono">
                  {{ liveCoolant }} °C
                </span>
              </div>
              <div class="flex-1 w-full overflow-hidden relative">
                <CoolantTemp class="w-full h-full absolute inset-0" />
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, computed } from "vue";
import { useFileStoreStore } from "@/stores/FileStore";
import TrackMap from "@/components/plots/TrackMap.vue";
import VehicleSpeed from "@/components/plots/VehicleSpeed.vue";
import EngineSpeed from "@/components/plots/EngineSpeed.vue";
import GGPlot from "@/components/plots/GGPlot.vue";
import ThrottlePos from "@/components/plots/ThrottlePos.vue";
import BrakePos from "@/components/plots/BrakePos.vue";
import CoolantTemp from "@/components/plots/CoolantTemp.vue";

const store = useFileStoreStore();
const channels = inject<any>("dataChannels");

const isEnabled = (id: string) => {
  if (!channels || !channels.value) return true;
  const channel = channels.value.find((c: any) => c.id === id);
  return channel ? channel.enabled : true;
};

const liveSpeed = computed(() => {
  const arr = store.GPSSpeed;
  return arr && arr.length > 0 ? Math.round(arr[arr.length - 1]) : 0;
});

const liveRpm = computed(() => {
  const arr = store.RPM;
  return arr && arr.length > 0 ? Math.round(arr[arr.length - 1]) : 0;
});

const liveLatG = computed(() => {
  const arr = store.LateralG;
  return arr && arr.length > 0 ? Number(arr[arr.length - 1]).toFixed(1) : "0.0";
});

const liveThrottle = computed(() => {
  const arr = store.Throttle;
  return arr && arr.length > 0 ? Math.round(arr[arr.length - 1]) : 0;
});

const liveBrake = computed(() => {
  const arr = store.Brake;
  return arr && arr.length > 0 ? Math.round(arr[arr.length - 1]) : 0;
});

const liveCoolant = computed(() => {
  const arr = store.CoolantTemp;
  return arr && arr.length > 0 ? Number(arr[arr.length - 1]).toFixed(1) : "0.0";
});

const liveSampleRate = computed(() => store.sampleRate || 100);
const liveLastLapTime = computed(() => store.lastLapTime || "---");
const liveBestLapTime = computed(() => store.bestLapTime || "---");
const liveLapDelta = computed(() => store.lapDelta || "---");
</script>