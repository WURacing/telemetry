<template>
  <div class="min-h-screen bg-[#0b0e14] text-gray-100 flex flex-col font-sans select-none overflow-hidden">
    <!-- Top Pit Wall Header -->
    <header class="bg-[#12161f] border-b border-gray-800 px-6 py-3 flex items-center justify-between shrink-0 z-10">
      <div class="flex items-center gap-6">
        <button 
          @click="toggleStreaming"
          class="font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition-colors shadow-lg cursor-pointer"
          :class="store.isLive ? 'bg-red-600/90 hover:bg-red-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'"
        >
          {{ store.isLive ? 'Stop Streaming' : 'Begin Streaming Session' }}
        </button>

        <div class="flex items-center gap-3 border-l border-gray-800 pl-6">
          <div class="w-2.5 h-2.5 rounded-full" :class="store.isLive ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'"></div>
          <div>
            <h1 class="text-sm font-extrabold tracking-tight text-white uppercase">WASHU RACING</h1>
            <p class="text-[10px] text-gray-400 font-mono">FSAE TELEMETRY / PIT WALL</p>
          </div>
        </div>
      </div>

      <!-- Live Session & Weather Status Badges -->
      <div class="flex items-center gap-3 text-xs font-mono">
        <div class="px-3 py-1.5 rounded bg-[#1a1f2c] border border-gray-800 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full" :class="store.isLive ? 'bg-emerald-400' : 'bg-gray-500'"></span>
          <span :class="store.isLive ? 'text-emerald-400 font-bold' : 'text-gray-400'">
            {{ store.isLive ? `LIVE SESSION — LAP ${store.currentLap || 1}` : 'SESSION OFFLINE' }}
          </span>
        </div>

        <!-- Dynamic Weather Badges -->
        <div class="px-3 py-1.5 rounded bg-[#1a1f2c] border border-gray-800 text-gray-300">
          TRACK <span class="font-bold" :class="weather.track === 'WET' ? 'text-blue-400' : 'text-white'">{{ weather.track }}</span>
        </div>
        <div class="px-3 py-1.5 rounded bg-[#1a1f2c] border border-gray-800 text-gray-300">
          AIR TEMP <span class="font-bold text-white">{{ weather.temp }}</span>
        </div>
        <div class="px-3 py-1.5 rounded bg-[#1a1f2c] border border-gray-800 text-gray-300">
          HUMIDITY <span class="font-bold text-white">{{ weather.humidity }}</span>
        </div>
        <div class="px-3 py-1.5 rounded bg-[#1a1f2c] border border-gray-800 text-gray-300">
          WIND <span class="font-bold text-white">{{ weather.wind }}</span>
        </div>

        <!-- Car Connection Badge -->
        <div class="px-3 py-1.5 rounded border font-bold transition-colors" :class="store.isLive ? 'bg-emerald-950/40 border-emerald-600/80 text-emerald-400' : 'bg-red-950/40 border-red-600/80 text-red-400'">
          {{ store.isLive ? 'Car Connected' : 'Car Disconnected' }}
        </div>

        <button class="bg-[#1a1f2c] hover:bg-gray-800 border border-gray-800 text-xs text-gray-300 font-medium px-3 py-1.5 rounded transition-colors cursor-pointer">
          Choose File
        </button>
      </div>
    </header>

    <!-- Main Workspace Layout -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left Sidebar: Data Channels & Acquisition -->
      <aside class="w-64 bg-[#12161f] border-r border-gray-800 p-4 flex flex-col gap-6 shrink-0 overflow-y-auto">
        <div>
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-gray-400">DATA CHANNELS</span>
            <span class="text-xs font-mono text-gray-500">
              {{ dataChannels.filter(c => c.enabled).length }} / {{ dataChannels.length }}
            </span>
          </div>
          
          <div class="space-y-1.5">
          <label v-for="channel in dataChannels" :key="channel.id" class="flex items-center justify-between text-xs p-2 rounded hover:bg-[#1a1f2c] cursor-pointer transition-colors">
            <div class="flex items-center gap-2.5">
              <!-- Changed text-emerald-500 to text-red-500 and added accent-red-600 -->
              <input type="checkbox" v-model="channel.enabled" class="rounded bg-[#0b0e14] border-gray-700 text-red-500 accent-red-600 focus:ring-0 cursor-pointer" />
              <span class="text-gray-300 font-medium">{{ channel.name }}</span>
            </div>
            <span class="text-[10px] font-mono text-gray-500 uppercase">{{ channel.unit }}</span>
          </label>
        </div>
        </div>

        <!-- Acquisition Sidebar Box -->
        <div class="bg-[#0b0e14] border border-gray-800/80 rounded-xl p-3.5 space-y-2.5 text-xs font-mono shadow-inner">
          <div class="text-[10px] font-bold uppercase text-gray-400 tracking-wider mb-1">ACQUISITION</div>
          <div class="flex justify-between items-center">
            <span class="text-gray-400 text-[11px]">CAN bus</span>
            <span :class="store.isLive ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'" class="text-[11px]">
              {{ store.isLive ? 'Connected' : 'Disconnected' }}
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-gray-400 text-[11px]">Sample rate</span>
            <span class="text-gray-200 text-[11px]">{{ store.isLive ? `${store.sampleRate || 100} Hz` : '0 Hz' }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-gray-400 text-[11px]">Packet loss</span>
            <span class="text-gray-200 text-[11px]">{{ store.isLive ? (store.packetLoss || '0.02%') : '---' }}</span>
          </div>
          <div class="pt-2.5 border-t border-gray-800 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full" :class="store.isLive ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'"></span>
            <span class="text-[10px] font-bold tracking-wide" :class="store.isLive ? 'text-emerald-400' : 'text-red-400'">
              {{ store.isLive ? 'SYSTEMS NOMINAL' : 'OFFLINE / NO SIGNAL' }}
            </span>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="flex-1 p-6 overflow-y-auto bg-[#0b0e14]">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted } from "vue";
import { useFileStoreStore } from "@/stores/FileStore";

const store = useFileStoreStore();

const weather = ref({
  track: "---",
  temp: "---",
  humidity: "---",
  wind: "---",
});

const degreesToCompass = (deg: number): string => {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(deg / 45) % 8;
  return directions[index];
};

const fetchWeather = async () => {
  try {
    const lat = store.currentLat || 38.627;
    const lon = store.currentLon || -90.1994;

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");

    const data = await res.json();
    const current = data.current;

    weather.value = {
      track: current.precipitation > 0 ? "WET" : "DRY",
      temp: `${current.temperature_2m.toFixed(1)}°C`,
      humidity: `${Math.round(current.relative_humidity_2m)}%`,
      wind: `${Math.round(current.wind_speed_10m)} km/h ${degreesToCompass(current.wind_direction_10m)}`,
    };
  } catch (err) {
    console.error("Failed to fetch live weather:", err);
  }
};

let pollInterval: ReturnType<typeof setInterval> | null = null;
let weatherInterval: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  fetchWeather();
  weatherInterval = setInterval(fetchWeather, 5 * 60 * 1000);

  if (typeof store.checkConnection === "function") {
    store.checkConnection();
    pollInterval = setInterval(() => {
      store.checkConnection();
    }, 3000);
  }
});

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval);
  if (weatherInterval) clearInterval(weatherInterval);
});

const toggleStreaming = () => {
  store.setLiveMode(!store.isLive);
};

const dataChannels = ref([
  { id: "trackmap", name: "Track Map", unit: "GPS", enabled: true },
  { id: "speed", name: "Speed", unit: "km/h", enabled: true },
  { id: "rpm", name: "Engine RPM", unit: "rpm", enabled: true },
  { id: "ggplot", name: "Lateral G-Force", unit: "G", enabled: true },
  { id: "throttle", name: "Throttle Position", unit: "%", enabled: true },
  { id: "brake", name: "Brake Pressure", unit: "bar", enabled: true },
  { id: "coolant", name: "Coolant Temp", unit: "°C", enabled: true },
]);

provide("dataChannels", dataChannels);
</script>