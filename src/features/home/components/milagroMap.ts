import '@/config/maplibreWorker';
import { Map, Marker, NavigationControl, AttributionControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';

export type MapAction = 'left' | 'right' | 'up' | 'down' | 'home';

export function mountMap(
  container: HTMLDivElement,
  signal: AbortSignal,
  reveal: () => void,
  fail: () => void,
) {
  const isDark = () => document.documentElement.classList.contains('dark');
  const style = () => 'https://tiles.openfreemap.org/styles/' + (isDark() ? 'dark' : 'positron');
  const center = CHURCH_LOCATION.coords;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  const map = new Map({
    container,
    center,
    zoom: 5.5,
    minZoom: 4,
    canvasContextAttributes: { antialias: true },
    maxZoom: 20,
    maxPitch: 69,
    dragRotate: true,
    pitchWithRotate: true,
    touchZoomRotate: true,
    touchPitch: true,
    style: style(),
    transformStyle: (_, next) => {
      const dark = isDark();
      for (const layer of next.layers) {
        if (layer.type === 'symbol' && layer.id.includes('shield') && layer.filter) {
          layer.filter = ['all', ['has', 'ref_length'], layer.filter] as typeof layer.filter;
        }
        if (
          layer.type === 'symbol' &&
          layer.layout &&
          ['place_town', 'place_city', 'place_city_large'].includes(layer.id)
        )
          delete layer.layout['icon-image'];
        if (layer.type === 'background' && dark) layer.paint = { 'background-color': '#0e233d' };
        if (layer.type === 'fill' && layer.paint) {
          if (layer.id === 'landcover_wood') delete layer.paint['fill-pattern'];
          if (dark)
            layer.paint['fill-color'] =
              layer.id === 'water' ? '#085a95' : /wood|park/.test(layer.id) ? '#104150' : '#162f4d';
        }
        if (layer.type === 'line' && layer.paint && /^highway/.test(layer.id)) {
          layer.paint['line-color'] = dark
            ? layer.id.includes('major')
              ? '#79a5c4'
              : '#406281'
            : '#b7c8d5';
        }
        if (layer.type === 'symbol' && layer.paint && layer.layout?.['text-field']) {
          layer.paint['text-color'] = dark ? '#dfedff' : '#19456a';
          layer.paint['text-halo-color'] = dark ? '#0b2038' : '#ffffff';
        }
      }
      const label = next.layers.findIndex((l) => l.type === 'symbol');
      if (next.sources.openmaptiles)
        next.layers.splice(label < 0 ? next.layers.length : label, 0, {
          id: 'milagro-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 14,
          filter: ['!', ['has', 'hide_3d']],
          paint: {
            'fill-extrusion-color': dark ? '#609bc6' : '#8bb7d5',
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['zoom'],
              14,
              0,
              16,
              ['coalesce', ['get', 'render_height'], 0],
            ],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.94,
          },
        });
      return next;
    },
    attributionControl: false,
    scrollZoom: true,
    cooperativeGestures: true,
    // Manage resizing here so a display:none ancestor never resizes or paints
    // the WebGL canvas while its container has no layout dimensions.
    trackResize: false,
    locale: {
      'CooperativeGesturesHandler.TouchPanBlocker.Message': 'Usa dos dedos para mover el mapa',
      'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl y la rueda para acercar o alejar',
      'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ y la rueda para acercar o alejar',
      'NavigationControl.ZoomIn': 'Acercar',
      'NavigationControl.ZoomOut': 'Alejar',
    },
  });
  const home = () => ({
    center,
    zoom: container.clientWidth < 520 ? 18.15 : 18.9,
    pitch: 62,
    bearing: -22,
  });
  // Reserve right-drag for MapLibre instead of opening the site-wide menu.
  container.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    event.stopPropagation();
  }, { signal });
  let flight = 0;
  let targetBearing = map.getBearing();
  let targetPitch = map.getPitch();
  map.on('moveend', () => {
    targetBearing = map.getBearing();
    targetPitch = map.getPitch();
  });
  const offset = () => ({
    top: 0,
    left: 0,
    right: 0,
    bottom: Math.min(88, container.clientHeight * 0.13),
  });
  map.setPadding(offset());
  map.addControl(new AttributionControl({ compact: true }), 'bottom-right');
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  const dot = document.createElement('div');
  dot.className = 'church-beacon';
  dot.setAttribute('aria-label', CHURCH_LOCATION.name);
  dot.setAttribute('role', 'img');
  const facade = document.createElement('img');
  facade.src = '/images/cuadrangular/fachada-iglesia-jerusalen-milagro.webp';
  facade.alt = '';
  dot.append(facade);
  const marker = new Marker({ element: dot }).setLngLat(center).addTo(map);
  const hasSize = () => container.clientWidth > 0 && container.clientHeight > 0;
  let suspended = !hasSize();
  let width = container.clientWidth;
  let height = container.clientHeight;
  let resizeFrame = 0;
  // MapLibre can schedule a frame after the container is hidden (for example
  // while tiles are arriving). Guard this instance's render entry point until
  // the observer restores a real viewport. redraw() uses the same entry point.
  const renderMap = map._render.bind(map);
  const originalRender = map._render;
  map._render = (timestamp) => {
    if (!hasSize()) {
      suspended = true;
      return map;
    }
    if (suspended) return map;
    return renderMap(timestamp);
  };
  const observer = new ResizeObserver(() => {
    if (resizeFrame || signal.aborted) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (signal.aborted) return;
      if (!hasSize()) {
        suspended = true;
        map.stop();
        return;
      }
      const nextWidth = container.clientWidth;
      const nextHeight = container.clientHeight;
      if (!suspended && width === nextWidth && height === nextHeight) return;
      width = nextWidth;
      height = nextHeight;
      suspended = false;
      map.resize();
      map.setPadding(offset());
      map.triggerRepaint();
    });
  });
  observer.observe(container);
  let current = style();
  const themes = new MutationObserver(() => {
    if (current === style()) return;
    current = style();
    map.setStyle(current, { diff: false });
  });
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const timeout = window.setTimeout(fail, 18000);
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timeout);
      clearTimeout(flight);
      themes.disconnect();
      observer.disconnect();
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      map._render = originalRender;
      marker.remove();
      map.remove();
    },
    { once: true },
  );
  map.getCanvas().addEventListener('webglcontextlost', fail, { signal });
  map.on('error', () => {
    // A failed style cannot render. Individual tiles may recover while the camera moves.
    if (!map.getStyle()) queueMicrotask(fail);
  });
  map.once('load', () => {
    if (signal.aborted) return;
    if (!map.getSource('openmaptiles')) {
      fail();
      return;
    }
    clearTimeout(timeout);
    suspended = false;
    map.resize();
    map.setPadding(offset());
    import('./churchMapModel')
      .then(({ installChurch }) => {
        if (!signal.aborted) return installChurch(map, dot, signal);
      })
      .catch(() => {
        dot.hidden = false;
      });
    flight = window.setTimeout(
      () => {
        if (signal.aborted) return;
        reveal();
        map.once('moveend', () => dot.classList.add('arrived'));
        map.easeTo({
          ...home(),
          duration: reduced ? 0 : 4300,
          easing: (t) => t * t * (3 - 2 * t),
        });
      },
      reduced ? 0 : Math.max(0, 850 - (performance.now() - start)),
    );
  });
  return (action: MapAction) => {
    if (signal.aborted) return;
    const target =
      action === 'home'
        ? home()
        : action === 'left' || action === 'right'
          ? { bearing: map.getBearing() + (action === 'left' ? -35 : 35) }
          : { pitch: Math.min(69, Math.max(0, map.getPitch() + (action === 'up' ? 15 : -15))) };
    if (action === 'home') {
      targetBearing = target.bearing ?? map.getBearing();
      targetPitch = target.pitch ?? map.getPitch();
    } else if (action === 'left' || action === 'right') {
      targetBearing += action === 'left' ? -35 : 35;
      target.bearing = targetBearing;
    } else {
      targetPitch = Math.min(69, Math.max(0, targetPitch + (action === 'up' ? 15 : -15)));
      target.pitch = targetPitch;
    }
    map.easeTo({ ...target, duration: reduced ? 0 : action === 'home' ? 1100 : 600,
      easing: t => 1 - Math.pow(1 - t, 3) });
  };
}
