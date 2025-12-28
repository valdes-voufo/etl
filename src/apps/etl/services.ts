// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { MapConfig, MapConfigProvider, SimpleLayer } from "@open-pioneer/map";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import XYZ from "ol/source/XYZ";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import { Style, Stroke } from "ol/style";

export const MAP_ID = "main";

// Globaler Routing-Layer
const routeSource = new VectorSource();
export const routeLayer = new VectorLayer({
    source: routeSource,
    properties: {
        title: "Routing",
        isBaseLayer: false
    },
    style: new Style({
        stroke: new Stroke({
            color: "#2563eb",
            width: 6,
            lineDash: [5, 5]
        })
    }),
    visible: true
});

export class MainMapProvider implements MapConfigProvider {
    mapId = MAP_ID;

    async getMapConfig(): Promise<MapConfig> {
        return {
            initialView: {
                kind: "position",
                center: { x: 847541, y: 6793584 },
                zoom: 14
            },
            projection: "EPSG:3857",
            layers: [
                new SimpleLayer({
                    title: "OpenStreetMap",
                    olLayer: new TileLayer({
                        source: new OSM(),
                        properties: { title: "OSM" }
                    }),
                    isBaseLayer: true
                }),
                new SimpleLayer({
                    title: "OpenTopoMap",
                    olLayer: new TileLayer({
                        source: new OSM({
                            url: "https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png"
                        }),
                        properties: { title: "OpenTopoMap" }
                    }),
                    isBaseLayer: true
                }),

                new SimpleLayer({
                    title: "dark",
                    olLayer: new TileLayer({
                        source: new XYZ({
                            url: "https://{a-d}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
                        }),
                        properties: { title: "..." },

                        visible: false
                    }),
                    isBaseLayer: true
                }),

                new SimpleLayer({
                    title: "Satellite",
                    olLayer: new TileLayer({
                        source: new OSM({
                            url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        }),
                        properties: { title: "Satellite" },
                        visible: false
                    }),
                    isBaseLayer: true
                }),

                new SimpleLayer({
                    title: "Smooth Dark",
                    olLayer: new TileLayer({
                        source: new XYZ({
                            url: "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}.png"
                        }),
                        properties: { title: "Smooth Dark" },
                        visible: false
                    }),
                    isBaseLayer: true
                }),
                // Routing-Layer als Overlay hinzufügen
                new SimpleLayer({
                    title: "Routing",
                    olLayer: routeLayer,
                    isBaseLayer: false
                })
            ]
        };
    }
}
