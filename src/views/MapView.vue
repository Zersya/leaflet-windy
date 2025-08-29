<template>
  <div class="map-container">
    <div id="default-map" class="map" :class="{ 'hidden': windyVisible }"></div>
    <div id="windy" class="map" :class="{ 'visible': windyVisible }"></div>
    <div class="controls">
      <button @click="toggleWindy" class="toggle-btn">
        {{ windyVisible ? 'Hide Windy' : 'Show Windy' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue';
import { loadLeafletDefault } from '@/services/leaflet-default';
import { loadLeafletWindy, loadWindyApi } from '@/services/leaflet-windy';

// Define types for the different Leaflet versions
type LeafletDefault = typeof import('leaflet-default');
// Use 'any' for the windy leaflet version to avoid type conflicts with the default version.
type LeafletWindy = any;

// Declare the windyInit function that will be loaded from the script
declare const windyInit: (options: any, callback: (windyAPI: any) => void) => void;

const defaultMap = ref<any>(null);
const windyMap = ref<any>(null);
const windyVisible = ref(false);
const windyInitialized = ref(false);

const cameraState = ref({ center: [-6.9175, 107.6191], zoom: 13 });

const bandungLocations = ref([
  { lat: -6.9175, lng: 107.6191, name: 'Gedung Sate', description: 'Historic government building' },
  { lat: -6.9023, lng: 107.6187, name: 'Trans Studio Bandung', description: 'Indoor theme park' },
  { lat: -6.8915, lng: 107.6102, name: 'Cihampelas Walk', description: 'Shopping center' },
  { lat: -6.9147, lng: 107.6098, name: 'Bandung City Hall', description: 'Municipal government center' },
  { lat: -6.8951, lng: 107.6084, name: 'Paris van Java Mall', description: 'Shopping mall' },
]);

const defaultMarkers = ref<any[]>([]);
const windyMarkers = ref<any[]>([]);

const addMarkers = (map: any, L: any, isWindy = false) => {
  const markers = isWindy ? windyMarkers : defaultMarkers;
  bandungLocations.value.forEach((location) => {
    const marker = L.marker([location.lat, location.lng]).bindPopup(`
      <div>
        <h3>${location.name}</h3>
        <p>${location.description}</p>
      </div>
    `);
    marker.addTo(map);
    markers.value.push(marker);
  });
};

const initializeDefaultMap = async () => {
  const L_default: LeafletDefault = await loadLeafletDefault();
  const mapElement = document.getElementById('default-map');
  if (!mapElement || defaultMap.value) return;

  const map = L_default.map(mapElement, {
    center: cameraState.value.center,
    zoom: cameraState.value.zoom,
    zoomControl: true,
  });

  L_default.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  addMarkers(map, L_default);

  defaultMap.value = map;
  setTimeout(() => map.invalidateSize(), 250);
};

const initializeWindyMap = async () => {
  if (windyInitialized.value) return;

  await loadLeafletWindy();
  await loadWindyApi();

  const options = {
    key: 'rKeSJTymMGZ5greXk3cwkSIJOjYBcHpB', // REPLACE WITH YOUR KEY !!!
    verbose: true,
    lat: cameraState.value.center[0],
    lon: cameraState.value.center[1],
    zoom: cameraState.value.zoom,
  };

  windyInit(options, windyAPI => {
    windyMap.value = windyAPI.map;
    const L_windy: LeafletWindy = (window as any).L;

    addMarkers(windyAPI.map, L_windy, true);

    // L_windy.popup()
    //   .setLatLng([50.4, 14.3])
    //   .setContent('Hello World')
    //   .openOn(windyAPI.map);
    windyInitialized.value = true;
  });
};

const toggleWindy = () => {
  // Get camera state from the currently active map
  if (windyVisible.value) {
    if (windyMap.value) {
      const center = windyMap.value.getCenter();
      const zoom = windyMap.value.getZoom();
      cameraState.value = { center: [center.lat, center.lng], zoom };
    }
  } else {
    if (defaultMap.value) {
      const center = defaultMap.value.getCenter();
      const zoom = defaultMap.value.getZoom();
      cameraState.value = { center: [center.lat, center.lng], zoom };
    }
  }

  windyVisible.value = !windyVisible.value;

  if (windyVisible.value) {
    if (!windyInitialized.value) {
      initializeWindyMap();
    } else {
      // If windy map is already initialized, just set its view
      windyMap.value.setView(cameraState.value.center, cameraState.value.zoom);
    }
  } else {
    // Set the view for the default map
    defaultMap.value.setView(cameraState.value.center, cameraState.value.zoom);
  }

  // Force maps to resize
  setTimeout(() => {
    if (windyVisible.value && windyMap.value) {
      windyMap.value.invalidateSize();
    } else if (!windyVisible.value && defaultMap.value) {
      defaultMap.value.invalidateSize();
    }
  }, 100);
};

onMounted(() => {
  initializeDefaultMap();
});

onUnmounted(() => {
  if (defaultMap.value) {
    defaultMap.value.remove();
  }
  if (windyMap.value) {
    windyMap.value.remove();
  }
});
</script>

<style scoped>
.map-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.map {
  width: 100%;
  height: 100%;
  z-index: 1;
  background-color: transparent;
  transition: opacity 0.5s ease-in-out;
}

.map.hidden {
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}

#windy {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}

#windy.visible {
  opacity: 1;
  pointer-events: auto;
  z-index: 2;
}

.controls {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 3;
}

.toggle-btn {
  background: #fff;
  border: 2px solid #007cff;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  color: #007cff;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.toggle-btn:hover {
  background: #f0f8ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}
</style>
