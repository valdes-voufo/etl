// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { useEffect } from "react";
import { useMapModel } from "@open-pioneer/map";
import { toLonLat } from "ol/proj";
import type { MapBrowserEvent } from "ol";
import BaseEvent from "ol/events/Event";

import { MAP_ID } from "../../../services";
import { useMapInteraction } from "../../context/MapInteractionContext";

export function MapInteractionReceiver() {
    const {
        mode, // Der aktuelle State (IDLE, PICKING, MARKING)
        _resolvePicking, // Funktion zum Beenden des Picking-Modes
        addMarkedPoint, // Funktion zum Speichern eines Punktes im Marking-Mode
        stopInteraction // Funktion zum Abbrechen (für den Button im Overlay)
    } = useMapInteraction();

    const mapModelResult = useMapModel(MAP_ID);
    const olMap = mapModelResult?.map?.olMap;

    useEffect(() => {
        if (!olMap) return;

        const targetElement = olMap.getTargetElement();
        if (!targetElement) return;

        const isActive = mode.type === "PICKING" || mode.type === "MARKING";

        if (!isActive) {
            targetElement.style.cursor = "default";
            return;
        }

        // Fadenkreuz für präzises Klicken anzeigen
        targetElement.style.cursor = "crosshair";

        const handleClick = (e: MapBrowserEvent<PointerEvent>) => {
            e.originalEvent.stopPropagation();

            // --- Fall A: PICKING
            if (mode.type === "PICKING") {
                const view = olMap.getView();
                if (!view) return;

                const projection = view.getProjection();
                if (!projection) return;

                const lonLat = toLonLat(e.coordinate, projection);

                if (
                    !lonLat ||
                    lonLat.length < 2 ||
                    typeof lonLat[0] !== "number" ||
                    typeof lonLat[1] !== "number"
                ) {
                    console.error(
                        "Konnte Koordinate nicht transformieren oder Koordinate ist ungültig."
                    );
                    return;
                }

                const coords = {
                    lon: lonLat[0].toFixed(7),
                    lat: lonLat[1].toFixed(7)
                };

                console.log("Picking Koordinate:", coords);
                _resolvePicking(coords);
            }

            // --- Fall B: MARKING (Freies Zeichnen von Punkten) ---
            if (mode.type === "MARKING") {
                console.log("Neuer Punkt markiert:", e.coordinate);
                addMarkedPoint(e.coordinate);
            }
        };

        olMap.on("singleclick", handleClick as unknown as (event: BaseEvent) => void);

        return () => {
            olMap.un("singleclick", handleClick as unknown as (event: BaseEvent) => void);
            if (targetElement) {
                targetElement.style.cursor = "default";
            }
        };
    }, [olMap, mode, _resolvePicking, addMarkedPoint]);

    if (mode.type !== "PICKING") {
        return null;
    }

    return (
        <div
            style={{
                position: "absolute",
                top: "10px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(0, 0, 0, 0.75)",
                color: "white",
                padding: "8px 12px",
                borderRadius: "8px",
                zIndex: 1000,
                display: "flex",
                alignItems: "center",
                gap: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4)"
            }}
        >
            <span>{mode.prompt || "Punkt auswählen..."}</span>
            <button
                onClick={stopInteraction}
                style={{
                    background: "#555",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    padding: "4px 8px",
                    cursor: "pointer"
                }}
            >
                Abbrechen
            </button>
        </div>
    );
}
