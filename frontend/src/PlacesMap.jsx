import { useEffect, useRef, useState } from "react";
import { Check, Crosshair, Info, Maximize, Minimize } from "lucide-react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const center = [49.9935, 36.238];
const zoom = 13;

function pin(color) {
  return divIcon({
    className: `map-pin ${color}`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -36],
  });
}

const categories = {
  bomb_shelter: { label: "Укриття", color: "mint", icon: pin("mint") },
  animals_shelter: { label: "Притулки", color: "orange", icon: pin("orange") },
};

function MapControls({ expanded }) {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (expanded) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [expanded, map]);

  return (
    <button
      className="recenter"
      type="button"
      title="Повернутися до центру Харкова"
      onClick={() => map.setView(center, zoom)}
    >
      <Crosshair size={20} />
    </button>
  );
}

export default function PlacesMap() {
  const section = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [places, setPlaces] = useState([]);
  const [visible, setVisible] = useState({ bomb_shelter: true, animals_shelter: true });
  const [error, setError] = useState(false);

  useEffect(() => {
    function syncFullscreen() {
      setExpanded(document.fullscreenElement === section.current);
    }
    function handleEscape(event) {
      if (event.key !== "Escape") return;
      if (document.fullscreenElement === section.current) {
        document.exitFullscreen();
      } else {
        setExpanded(false);
      }
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("keydown", handleEscape, true);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("keydown", handleEscape, true);
    };
  }, []);

  async function toggleFullscreen() {
    if (document.fullscreenElement === section.current) {
      await document.exitFullscreen();
    } else if (expanded) {
      setExpanded(false);
    } else {
      try {
        await section.current.requestFullscreen();
      } catch {
        // Some mobile browsers only support filling the viewport with CSS.
        setExpanded(true);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/places", { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Помилка API");
        return response.json();
      })
      .then(setPlaces)
      .catch(error => {
        if (error.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, []);

  const visiblePlaces = places.filter(place => visible[place.kind]);
  const toggleLabel = expanded ? "Згорнути мапу" : "Відкрити мапу на весь екран";

  return (
    <section ref={section} id="map" className={expanded ? "map-expanded" : ""} aria-labelledby="map-heading">
      <div className="map-heading d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h2 id="map-heading">Мапа допомоги</h2>
        <div className="filters d-flex gap-2" role="group" aria-label="Показати на мапі">
          {Object.entries(categories).map(([kind, category]) => (
            <label key={kind} className={`filter ${category.color}`}>
              <input
                className="visually-hidden"
                type="checkbox"
                checked={visible[kind]}
                onChange={event => {
                  const checked = event.target.checked;
                  setVisible(current => ({ ...current, [kind]: checked }));
                }}
              />
              <span><Check size={14} strokeWidth={3.5} /></span>
              {category.label}
            </label>
          ))}
        </div>
      </div>

      <div className="map-frame">
        <button
          type="button"
          className="map-expand"
          onClick={toggleFullscreen}
          title={toggleLabel}
          aria-label={toggleLabel}
        >
          {expanded ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
        {error && (
          <div className="map-note" role="status">
            <Info size={16} />
            Не вдалося завантажити точки
          </div>
        )}
        <MapContainer
          center={center}
          zoom={zoom}
          className="map"
          zoomControl={false}
          scrollWheelZoom={false}
        >
          <TileLayer
            url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://stadiamaps.com/attribution/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <ZoomControl position="topright" zoomInTitle="Наблизити" zoomOutTitle="Віддалити" />
          <MapControls expanded={expanded} />
          {visiblePlaces.map(place => (
            <Marker
              key={place.id}
              title={place.name}
              position={[place.lat, place.lon]}
              icon={categories[place.kind].icon}
            >
              <Popup>
                <strong>{place.name}</strong>
                <br />
                {place.address}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
