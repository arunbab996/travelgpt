"use client";

import { useEffect, useRef } from "react";

export interface MapActivity {
  name: string;
  lat: number;
  lng: number;
  index: number;
  timeOfDay?: string;
}

interface Props {
  activities: MapActivity[];
}

export default function DayMap({ activities }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<ReturnType<typeof import("leaflet")["map"]> | null>(null);

  useEffect(() => {
    if (!containerRef.current || activities.length === 0) return;

    // Clean up any previous map instance
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    let isMounted = true;

    // Inject Leaflet CSS once
    const cssId = "leaflet-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    import("leaflet").then((L) => {
      if (!isMounted || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        zoomControl: false,
        attributionControl: false,
      });
      mapRef.current = map;

      // CartoDB Dark Matter tiles — matches the app's dark palette
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { subdomains: "abcd", maxZoom: 19 }
      ).addTo(map);

      // Minimal attribution in bottom-right
      L.control
        .attribution({ position: "bottomright", prefix: false })
        .addTo(map);

      // Dotted polyline connecting stops in order
      const latlngs = activities.map(
        (a) => [a.lat, a.lng] as [number, number]
      );
      L.polyline(latlngs, {
        color: "#c8b89a",
        weight: 1.5,
        opacity: 0.5,
        dashArray: "4 7",
      }).addTo(map);

      // Numbered markers
      activities.forEach((activity) => {
        const icon = L.divIcon({
          html: `<div style="
            width:22px;height:22px;
            background:#111111;
            border:1.5px solid #c8b89a;
            border-radius:50%;
            display:flex;align-items:center;justify-content:center;
            font-family:'JetBrains Mono',monospace;
            font-size:9px;font-weight:600;
            color:#f0e6d3;
            box-shadow:0 2px 6px rgba(0,0,0,0.6);
          ">${activity.index}</div>`,
          className: "",
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          popupAnchor: [0, -14],
        });

        const popupContent = `<div style="
          font-family:'JetBrains Mono',monospace;
          font-size:10px;line-height:1.4;
          color:#e5e5e5;
          white-space:nowrap;
        ">${activity.timeOfDay ? `<span style="color:#999">${activity.timeOfDay} · </span>` : ""}${activity.name}</div>`;

        L.marker([activity.lat, activity.lng], { icon })
          .addTo(map)
          .bindPopup(popupContent, {
            className: "voyager-popup",
            closeButton: false,
            offset: [0, -4],
          });
      });

      // Fit map to all markers with padding
      map.fitBounds(L.latLngBounds(latlngs), {
        padding: [28, 28],
        maxZoom: 15,
      });

      // Zoom control bottom-right
      L.control.zoom({ position: "bottomright" }).addTo(map);
    });

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [activities]);

  if (activities.length === 0) return null;

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="h-52 w-full rounded-sm overflow-hidden border border-border"
      />
      {/* Popup styling injected via style tag */}
      <style>{`
        .voyager-popup .leaflet-popup-content-wrapper {
          background: #111111;
          border: 1px solid #222222;
          border-radius: 2px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.6);
          padding: 0;
        }
        .voyager-popup .leaflet-popup-content {
          margin: 6px 10px;
        }
        .voyager-popup .leaflet-popup-tip {
          background: #111111;
        }
        .leaflet-attribution-flag { display: none !important; }
        .leaflet-control-attribution {
          background: rgba(10,10,10,0.7) !important;
          color: #444 !important;
          font-size: 9px !important;
        }
        .leaflet-control-attribution a { color: #666 !important; }
        .leaflet-control-zoom a {
          background: #111 !important;
          color: #999 !important;
          border-color: #222 !important;
        }
        .leaflet-control-zoom a:hover {
          background: #1a1a1a !important;
          color: #e5e5e5 !important;
        }
      `}</style>
    </div>
  );
}
