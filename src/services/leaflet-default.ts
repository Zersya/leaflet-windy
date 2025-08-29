export const loadLeafletDefault = async () => {
  const L = await import('leaflet-default');
  await import('leaflet-default/dist/leaflet.css');
  return L;
};
