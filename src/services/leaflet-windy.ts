const loadScript = (src: string) => {
  return new Promise((resolve, reject) => {
    // Avoid loading the same script twice
    if (document.querySelector(`script[src="${src}"]`)) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const loadCss = (href: string) => {
  // Avoid loading the same CSS twice
  if (document.querySelector(`link[href="${href}"]`)) {
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
};

export const loadLeafletWindy = async () => {
  // Load Leaflet 1.4.0 from CDN
  loadCss('https://unpkg.com/leaflet@1.4.0/dist/leaflet.css');
  await loadScript('https://unpkg.com/leaflet@1.4.0/dist/leaflet.js');
  
  // The script will create a global L object.
  return (window as any).L;
};

export const loadWindyApi = () => {
  return loadScript('https://api.windy.com/assets/map-forecast/libBoot.js');
};