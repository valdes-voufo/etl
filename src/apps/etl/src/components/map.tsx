// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { Box, Flex, Icon, Separator, Text, VStack } from "@chakra-ui/react";
import { BasemapSwitcher } from "@open-pioneer/basemap-switcher";
import { CoordinateViewer } from "@open-pioneer/coordinate-viewer";
import { Geolocation } from "@open-pioneer/geolocation";
import { DefaultMapProvider, MapAnchor, MapContainer, useMapModel } from "@open-pioneer/map";
import { InitialExtent, ZoomIn, ZoomOut } from "@open-pioneer/map-navigation";
import { Measurement } from "@open-pioneer/measurement";
import { Notifier } from "@open-pioneer/notifier";
import { OverviewMap } from "@open-pioneer/overview-map";
import { SectionHeading, TitledSection } from "@open-pioneer/react-utils";
import { ScaleBar } from "@open-pioneer/scale-bar";
import { ScaleViewer } from "@open-pioneer/scale-viewer";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { useIntl } from "open-pioneer:react-hooks";
import { useEffect, useId, useMemo } from "react";
import { MAP_ID } from "../../services";
import { ETLInput } from "./inputs/etlinput";
import { InputType } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { MapMarkingController } from "./map/MapMarkingController";
import markerIconUrl from "../images/mapMarker.png";
import { useMapInteraction } from "../context/MapInteractionContext";
import Feature, { FeatureLike } from "ol/Feature";
import { Style, Icon as OlIcon, Fill, Stroke, Text as TextStyle } from "ol/style";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import { Point } from "ol/geom";
import { MapInteractionReceiver } from "./map/MapInteractionReceiver";
import CircleStyle from "ol/style/Circle";
import { fromLonLat } from "ol/proj";

import { useColorMode, useColorModeValue } from "./ColorMode";

export function MapApp() {
    const intl = useIntl();
    const { colorMode } = useColorMode();

    const overviewMapLayer = useMemo(
        () =>
            new TileLayer({
                source: new OSM()
            }),
        []
    );

    const boxBg = useColorModeValue("#FFFFFF", "#2D3748");
    const boxBorder = useColorModeValue("#E2E8F0", "#4A5568");
    const darkModeButtonsCss = `
        /* Buttons dunkel machen */
        .anchor-box button {
            background-color: #2D3748 !important;
            color: #E2E8F0 !important;
            border: 1px solid #4A5568 !important;
        }
        
        /* Hover im Dark Mode */
        .anchor-box button:hover {
            background-color: #4A5568 !important;
        }

        /* Icons (SVG) weiß färben */
        .anchor-box button svg {
            fill: currentColor !important;
            stroke: currentColor !important;
        }

        /* Focus Ring anpassen */
        .anchor-box button:focus-visible {
            box-shadow: 0 0 0 3px rgba(99, 179, 237, 0.6) !important;
            border-color: #63b3ed !important;
        }
    `;

    return (
        <Flex height="100%" flex={1} direction="column" overflow="hidden">
            <Notifier />
            <DefaultMapProvider mapId={MAP_ID}>
                <AutoBasemapSwitcher />
                <Flex flex="1" direction="column" position="relative">
                    <MapContainer
                        role="region"
                        aria-label={intl.formatMessage({ id: "ariaLabel.map" })}
                    >
                        <MapInteractionReceiver />
                        <MarkedPointsLayer />
                        <FormMarkersLayer />

                        <MapAnchor
                            position="top-right"
                            className="basemap-switch"
                            horizontalGap={5}
                            verticalGap={5}
                        >
                            <Box
                                backgroundColor={boxBg}
                                borderWidth="1px"
                                borderColor={boxBorder}
                                padding={2}
                                boxShadow="lg"
                                role="region"
                                aria-label={intl.formatMessage({ id: "ariaLabel.topRight" })}
                            >
                                <BasemapSwitcherComponent />
                            </Box>
                        </MapAnchor>

                        <MapAnchor position="manual" className="anchor-center-right">
                            {colorMode === "dark" && <style>{darkModeButtonsCss}</style>}

                            <div className="anchor-box">
                                <Geolocation />
                                <InitialExtent />
                                <ZoomIn />
                                <ZoomOut />
                                <MapMarkingController />
                            </div>
                        </MapAnchor>
                    </MapContainer>
                </Flex>
            </DefaultMapProvider>
        </Flex>
    );
}

function AutoBasemapSwitcher() {
    const { colorMode } = useColorMode();
    const { map } = useMapModel(MAP_ID);

    useEffect(() => {
        if (!map) return;

        const timeout = setTimeout(() => {
            const layers = map.layers.getBaseLayers();

            const darkLayer = layers.find((l) => l.title === "Smooth Dark");
            const lightLayer = layers.find((l) => l.title === "OpenStreetMap");

            if (colorMode === "dark") {
                if (darkLayer) {
                    map.layers.activateBaseLayer(darkLayer.id);
                }
            } else {
                if (lightLayer) {
                    map.layers.activateBaseLayer(lightLayer.id);
                }
            }
        }, 100);

        return () => clearTimeout(timeout);
    }, [colorMode, map]);

    return null;
}
function BasemapSwitcherComponent() {
    const intl = useIntl();
    const labelId = useId();

    const textColor = useColorModeValue("#1A202C", "#E2E8F0");
    const separatorColor = useColorModeValue("#E2E8F0", "#4A5568");

    // Couleurs pour le BasemapSwitcher
    const selectBg = useColorModeValue("#FFFFFF", "#3D4451");
    const selectColor = useColorModeValue("#1A202C", "#E2E8F0");
    const selectBorder = useColorModeValue("#E2E8F0", "#4A5568");

    return (
        <VStack align="start" mt={2} gap={1}>
            <Text id={labelId} as="b" mb={1} color={textColor}>
                {intl.formatMessage({ id: "basemapLabel" })}
            </Text>

            <Box width="100%">
                <style>
                    {`
                        .basemap-dark-mode select,
                        .basemap-dark-mode button {
                            background-color: ${selectBg} !important;
                            color: ${selectColor} !important;
                            border: 1px solid ${selectBorder} !important;
                            padding: 8px !important;
                            border-radius: 8px !important;
                        }
                        .basemap-dark-mode option {
                            background-color: ${selectBg} !important;
                            color: ${selectColor} !important;
                        }
                    `}
                </style>
                <BasemapSwitcher
                    className="basemap-dark-mode"
                    aria-labelledby={labelId}
                    allowSelectingEmptyBasemap
                />
            </Box>
            <Separator mt={4} borderColor={separatorColor} />
        </VStack>
    );
}

function MarkedPointsLayer() {
    const { markedPoints } = useMapInteraction();
    const mapModel = useMapModel(MAP_ID);

    const vectorLayer = useMemo(() => {
        const styleFunction = (feature: FeatureLike) => {
            return new Style({
                image: new OlIcon({
                    anchor: [0.5, 1],
                    src: markerIconUrl,
                    scale: 0.8
                })
            });
        };

        return new VectorLayer({
            source: new VectorSource(),
            style: styleFunction,
            zIndex: 9999 // Ganz oben anzeigen
        });
    }, []);

    // Layer initial zur Karte hinzufügen
    useEffect(() => {
        const olMap = mapModel?.map?.olMap;
        if (!olMap) return;

        olMap.addLayer(vectorLayer);
        return () => {
            olMap.removeLayer(vectorLayer);
        };
    }, [mapModel, vectorLayer]);

    // Punkte aktualisieren wenn sich die Liste ändert
    useEffect(() => {
        const source = vectorLayer.getSource();
        if (!source) return;

        source.clear();

        markedPoints.forEach((coord) => {
            const feature = new Feature({
                geometry: new Point(coord)
            });
            source.addFeature(feature);
        });

        console.log("Updated MarkedPointsLayer:", markedPoints.length, "points");
    }, [markedPoints, vectorLayer]);

    return null;
}

function FormMarkersLayer() {
    const { formMarkers } = useMapInteraction();
    const mapModel = useMapModel(MAP_ID);

    const vectorLayer = useMemo(() => {
        const styleFunction = (feature: FeatureLike) => {
            const type = feature.get("type"); // 'start' | 'end' | 'generic'

            let color = "#3b82f6"; // Default Blau
            let label = "P";

            if (type === "start") {
                color = "#22c55e"; // Grün
                label = "S"; // S für Start
            } else if (type === "end") {
                color = "#ef4444"; // Rot
                label = "E"; // E für Ziel
            }

            return new Style({
                image: new CircleStyle({
                    radius: 10,
                    fill: new Fill({ color: color }),
                    stroke: new Stroke({ color: "#fff", width: 2 })
                }),
                text: new TextStyle({
                    text: label,
                    fill: new Fill({ color: "#fff" }),
                    font: "bold 12px sans-serif",
                    offsetY: 1
                })
            });
        };

        return new VectorLayer({
            source: new VectorSource(),
            style: styleFunction,
            zIndex: 10000 // Noch weiter oben als der Rest
        });
    }, []);

    useEffect(() => {
        const olMap = mapModel?.map?.olMap;
        if (!olMap) return;
        olMap.addLayer(vectorLayer);
        return () => {
            olMap.removeLayer(vectorLayer);
        };
    }, [mapModel, vectorLayer]);

    useEffect(() => {
        const source = vectorLayer.getSource();
        if (!source) return;
        source.clear();

        if (formMarkers) {
            Object.values(formMarkers).forEach((marker) => {
                const projectedCoord = fromLonLat(marker.coordinate);

                const feature = new Feature({
                    geometry: new Point(projectedCoord),
                    type: marker.type
                });
                source.addFeature(feature);
            });
        }
    }, [formMarkers, vectorLayer]);

    return null;
}
