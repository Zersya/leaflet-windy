<template>
  <div class="map-container">
    <div id="map" class="map"></div>
    <div v-if="windyVisible" class="windy-iframe-container">
      <iframe
        :src="windyUrl"
        frameborder="0"
      ></iframe>
    </div>
    <div class="controls">
      <button @click="toggleWindy" class="toggle-btn">
        {{ windyVisible ? 'Hide Windy' : 'Show Windy' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue';
import type { Map, Marker } from 'leaflet';

declare const L: any;

const map = ref<Map | null>(null);
const windyVisible = ref(false);
const markers = ref<Marker[]>([]);
const windyUrl = 'https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=default&metricTemp=default&metricWind=default&zoom=10&overlay=wind&product=ecmwf&level=surface&lat=-6.9175&lon=107.6191'

const toggleWindy = () => {
  windyVisible.value = !windyVisible.value;
};

const initializeMap = () => {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;


  map.value = L.map(mapElement, {
    center: [-6.9175, 107.6191],
    zoom: 13,
    zoomControl: true,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map.value);

  const bandungLocations = [
    { lat: -6.9175, lng: 107.6191, name: 'Gedung Sate', description: 'Historic government building' },
    { lat: -6.9023, lng: 107.6187, name: 'Trans Studio Bandung', description: 'Indoor theme park' },
    { lat: -6.8915, lng: 107.6102, name: 'Cihampelas Walk', description: 'Shopping center' },
    { lat: -6.9147, lng: 107.6098, name: 'Bandung City Hall', description: 'Municipal government center' },
    { lat: -6.8951, lng: 107.6084, name: 'Paris van Java Mall', description: 'Shopping mall' },
  ];

  bandungLocations.forEach((location) => {
    const marker = L.marker([location.lat, location.lng], {
      zIndexOffset: 2000,
    }).bindPopup(`
      <div>
        <h3>${location.name}</h3>
        <p>${location.description}</p>
      </div>
    `);

    marker.addTo(map.value as Map);
    markers.value.push(marker);
  });

  setTimeout(() => {
    map.value?.invalidateSize();
  }, 250);
};

onMounted(() => {
  initializeMap();
});

onUnmounted(() => {
  if (map.value) {
    map.value.remove();
  }
});
</script>

<style scoped>
.map-container {
  position: relative;
  width: 100vw;
  height: 100vh;
}

.map {
  width: 100%;
  height: 100%;
  z-index: 1;
  background-color: transparent;
}

.windy-iframe-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
}

.windy-iframe-container iframe {
  width: 100%;
  height: 100%;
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

.toggle-btn.active {
  background: #007cff;
  color: white;
}

.toggle-btn.active:hover {
  background: #0056cc;
}
</style>
