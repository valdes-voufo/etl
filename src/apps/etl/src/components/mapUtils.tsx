// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { useCallback } from "react";
import GeoJSON from "ol/format/GeoJSON";
import type { Map as OlMap } from "ol";
import { Feature } from "ol";
import { useMapModel } from "@open-pioneer/map";
import { MAP_ID, routeLayer } from "../../services";
import { Point, LineString, Geometry } from "ol/geom";
import { fromLonLat } from "ol/proj";
import { Coordinate } from "ol/coordinate";
import { Icon, Style, Stroke } from "ol/style";
import blueflag from "../assets/blueflag.png";
import bluepin from "../assets/bluepin.png";

export function useDrawRoute() {
    const { map: mapModel } = useMapModel(MAP_ID);
    const olMap: OlMap | undefined = mapModel?.olMap;

    const drawRoute = useCallback(
        (geojson: unknown, mode?: string) => {
            if (!olMap) {
                console.error("OpenLayers map nicht verfügbar!");
                return;
            }

            // GeoJSON Features laden
            const features = new GeoJSON().readFeatures(geojson, {
                featureProjection: "EPSG:3857"
            });

            // Style für Auto setzen
            if (mode == "car") {
                const carStyle = new Style({
                    stroke: new Stroke({
                        color: "#2563eb",
                        width: 6
                    })
                });
                features.forEach((f) => f.setStyle(carStyle));
            }
            // Start- und Zielkoordinaten extrahieren
            const feature = features[0] as Feature;

            const geometry = feature.getGeometry() as LineString;
            const coords = geometry.getCoordinates();

            const startCoordinate = coords[0] as Coordinate;
            const startGeometry = new Point(startCoordinate);

            const destinationCoordinate = coords[coords.length - 1] as Coordinate;
            const destinationGeometry = new Point(destinationCoordinate);

            // Features für start und Ziel erstellen

            const startFeature = new Feature({
                name: "start",
                geometry: startGeometry
            });

            const startStyle = new Style({
                image: new Icon({
                    anchor: [0.5, 0.9],
                    src: bluepin
                })
            });

            const destinationFeature = new Feature({
                name: "destination",
                geometry: destinationGeometry
            });

            const destinationStyle = new Style({
                image: new Icon({
                    anchor: [0.1, 0.9],
                    src: blueflag
                })
            });

            startFeature.setStyle(startStyle);
            destinationFeature.setStyle(destinationStyle);

            // Routing-Layer leeren und neue Features hinzufügen
            const source = routeLayer.getSource();
            if (source) {
                source.clear();
                source.addFeatures(features);
                source.addFeature(startFeature);
                source.addFeature(destinationFeature);
            }

            // Routing-Layer sichtbar machen
            routeLayer.setVisible(true);

            // Auf Route zoomen
            const extent = source?.getExtent();
            if (extent) {
                olMap.getView().fit(extent, {
                    padding: [50, 50, 50, 50],
                    duration: 1000
                });
            }

            console.log("Route auf Karte gezeichnet");
        },
        [olMap]
    );

    const clearRoute = useCallback(() => {
        const source = routeLayer.getSource();
        if (source) {
            source.clear();
        }
        routeLayer.setVisible(false);
    }, []);

    return {
        drawRoute,
        clearRoute
    };
}
