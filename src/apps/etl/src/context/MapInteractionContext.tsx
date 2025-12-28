// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import type { Coordinate } from "ol/coordinate";

export interface MapCoordinates {
    lat: string;
    lon: string;
}

export interface FormMarker {
    coordinate: Coordinate;
    type: "start" | "end" | "generic";
}

type IdleMode = { type: "IDLE" };
type PickingMode = { type: "PICKING"; prompt: string; resolver: (coords: MapCoordinates) => void };
type MarkingMode = { type: "MARKING" };

export type InteractionMode = IdleMode | PickingMode | MarkingMode;

interface MapInteractionContextType {
    // Aktueller Zustand
    mode: InteractionMode;

    // Daten: Die markierten Punkte
    markedPoints: Coordinate[];

    formMarkers: Record<string, FormMarker>;
    updateFormMarker: (
        fieldName: string,
        coordinate: Coordinate | null,
        type?: "start" | "end" | "generic"
    ) => void;

    // Aktionen
    requestPointSelection: (prompt: string) => Promise<MapCoordinates>;
    startMarkingMode: () => void;
    stopInteraction: () => void;

    // Daten-Manipulation
    addMarkedPoint: (coord: Coordinate) => void;
    clearMarkedPoints: () => void;

    // Interne Helper für den Receiver
    _resolvePicking: (coords: MapCoordinates) => void;
}

const MapInteractionContext = createContext<MapInteractionContextType | undefined>(undefined);

export function MapInteractionProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<InteractionMode>({ type: "IDLE" });
    const [markedPoints, setMarkedPoints] = useState<Coordinate[]>([]);
    const [formMarkers, setFormMarkers] = useState<Record<string, FormMarker>>({});

    const updateFormMarker = useCallback(
        (
            fieldName: string,
            coordinate: Coordinate | null,
            type: "start" | "end" | "generic" = "generic"
        ) => {
            setFormMarkers((prev) => {
                const next = { ...prev };
                if (coordinate) {
                    next[fieldName] = { coordinate, type };
                } else {
                    delete next[fieldName];
                }
                return next;
            });
        },
        []
    );

    // --- Actions ---

    const requestPointSelection = useCallback((prompt: string): Promise<MapCoordinates> => {
        return new Promise((resolve) => {
            setMode({
                type: "PICKING",
                prompt: prompt,
                resolver: resolve
            });
        });
    }, []);

    const startMarkingMode = useCallback(() => {
        setMode({ type: "MARKING" });
    }, []);

    const stopInteraction = useCallback(() => {
        setMode({ type: "IDLE" });
    }, []);

    const _resolvePicking = useCallback((coords: MapCoordinates) => {
        setMode((current) => {
            if (current.type === "PICKING") {
                current.resolver(coords);
            }
            return { type: "IDLE" };
        });
    }, []);

    // --- Punkt-Listen Logik ---

    const addMarkedPoint = useCallback((coord: Coordinate) => {
        setMarkedPoints((prev) => [...prev, coord]);
    }, []);

    const clearMarkedPoints = useCallback(() => {
        setMarkedPoints([]);
    }, []);

    const value: MapInteractionContextType = {
        mode,
        markedPoints,
        formMarkers,
        updateFormMarker,
        requestPointSelection,
        startMarkingMode,
        stopInteraction,
        addMarkedPoint,
        clearMarkedPoints,
        _resolvePicking
    };

    return (
        <MapInteractionContext.Provider value={value}>{children}</MapInteractionContext.Provider>
    );
}

export function useMapInteraction() {
    const context = useContext(MapInteractionContext);
    if (context === undefined) {
        throw new Error("useMapInteraction must be used within a MapInteractionProvider");
    }
    return context;
}
