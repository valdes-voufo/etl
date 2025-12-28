// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React, { JSX, useEffect, useState } from "react";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient";
import { useDrawRoute } from "../mapUtils";

interface FmeRoutingNRWProps {
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    apiBaseUrl: string;
}

const FmeRoutingNRW: React.FC<FmeRoutingNRWProps> = ({ setJobIds, apiBaseUrl }) => {
    const [mode, setMode] = useState<"foot" | "car">("foot");
    const [startPoint, setStartPoint] = useState<{ lat: string; lon: string }>({
        lat: "51.970285",
        lon: "7.614019"
    });
    const [endPoint, setEndPoint] = useState<{ lat: string; lon: string }>({
        lat: "51.967853",
        lon: "7.639597"
    });
    const [executionMode, setExecutionMode] = useState<"async" | "sync">("async");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string>("");
    const [processDescription, setProcessDescription] = useState<string>("");

    const ogcClient = new OgcApiClient(apiBaseUrl);
    const { drawRoute, clearRoute } = useDrawRoute(); // Beide Funktionen verwenden

    // lade Prozess-Metadaten (Beschreibung)
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const p = await ogcClient.getProcess("fme-etl-routing_nrw");
                if (!mounted) return;
                setProcessDescription(p.description ?? "Keine Beschreibung verfügbar.");
            } catch (err) {
                console.error("Fehler beim Laden der Prozessinfo:", err);
                if (mounted) setProcessDescription("Fehler beim Laden der Beschreibung.");
            }
        };
        load();
        return () => {
            mounted = false;
        };
    }, []);

    const handleExecute = async () => {
        setIsLoading(true);
        setMessage("Prozess wird gestartet...");

        try {
            // Eingaben validieren
            if (!startPoint.lat || !startPoint.lon || !endPoint.lat || !endPoint.lon) {
                setMessage("⚠️ Bitte Start- und Endkoordinaten eingeben!");
                setIsLoading(false);
                return;
            }

            // Inputs vorbereiten nach OGC Schema
            const inputs = {
                MODE: mode,
                START_POINT_GEOJSON: {
                    value: {
                        coordinates: [parseFloat(startPoint.lon), parseFloat(startPoint.lat)],
                        type: "Point"
                    }
                },
                END_POINT_GEOJSON: {
                    value: {
                        coordinates: [parseFloat(endPoint.lon), parseFloat(endPoint.lat)],
                        type: "Point"
                    }
                }
            };
            console.log("➡️ Sende Inputs:", inputs);

            if (executionMode === "async") {
                const result = await ogcClient.executeProcessAsync("fme-etl-routing_nrw", inputs);

                if ("jobID" in result && result.jobID) {
                    console.log("✅ Job zur JobBar hinzugefügt:", result.jobID);
                    setJobIds((prev) => [...prev, result.jobID as string]);
                    setMessage(
                        `✅ Prozess gestartet. Job-ID: ${result.jobID}\n\nSchauen Sie unten rechts in der JobBar.`
                    );
                } else {
                    setMessage("✅ Prozess erfolgreich ausgeführt.");
                }
            } else {
                // synchroner Fall → Route zeichnen
                const response = (await ogcClient.executeProcessSync(
                    "fme-etl-routing_nrw",
                    inputs,
                    undefined,
                    "raw"
                )) as Response;

                const blob = await response.blob();
                if (blob.size === 0) {
                    setMessage("⚠️ Keine Daten zurückgegeben.");
                    return;
                }

                const text = await blob.text();
                const geojson = JSON.parse(text);

                // Route auf der Karte zeichnen
                drawRoute(geojson);

                console.log("Routing-Ergebnis als Objekt:", geojson);

                // Optional: Ergebnisse herunterladen
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "route.geojson";
                a.click();
                window.URL.revokeObjectURL(url);

                setMessage("✅ Route erfolgreich berechnet und auf Karte angezeigt!");
            }
        } catch (err) {
            console.error("❌ Fehler:", err);
            setMessage("❌ Fehler: " + (err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setMode("foot");
        setStartPoint({ lat: "", lon: "" });
        setEndPoint({ lat: "", lon: "" });
        setExecutionMode("sync");
        setMessage("");
        clearRoute();
    };

    return (
        <div
            style={{
                maxWidth: "500px",
                margin: "40px auto",
                padding: "32px",
                background: "#f5f5f5",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                fontFamily: "system-ui, sans-serif"
            }}
        >
            <h2
                style={{
                    margin: "0 0 8px 0",
                    fontSize: "20px",
                    fontWeight: "600",
                    color: "#1a1a1a"
                }}
            >
                FME Routing NRW
            </h2>
            {/* dynamische Prozessbeschreibung (HTML kann vom Backend kommen) */}
            <div
                style={{ margin: "0 0 24px 0", fontSize: 14, color: "#666", lineHeight: 1.5 }}
                dangerouslySetInnerHTML={{ __html: processDescription }}
            />

            <div style={{ marginBottom: "20px" }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#333"
                    }}
                >
                    Reisemodus
                </label>
                <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as "foot" | "car")}
                    style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        background: "#fff",
                        color: "#1a1a1a"
                    }}
                >
                    <option value="foot">Zu Fuß</option>
                    <option value="car">Auto</option>
                </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#333"
                    }}
                >
                    Startpunkt (GeoJSON Koordinaten)
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                    <input
                        type="number"
                        placeholder="Breite (lat)"
                        value={startPoint.lat}
                        onChange={(e) => setStartPoint({ ...startPoint, lat: e.target.value })}
                        style={{
                            flex: "1",
                            padding: "10px 12px",
                            fontSize: "14px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            background: "#fff",
                            color: "#1a1a1a"
                        }}
                    />
                    <input
                        type="number"
                        placeholder="Länge (lon)"
                        value={startPoint.lon}
                        onChange={(e) => setStartPoint({ ...startPoint, lon: e.target.value })}
                        style={{
                            flex: "1",
                            padding: "10px 12px",
                            fontSize: "14px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            background: "#fff",
                            color: "#1a1a1a"
                        }}
                    />
                </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#333"
                    }}
                >
                    Endpunkt (GeoJSON Koordinaten)
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                    <input
                        type="number"
                        placeholder="Breite (lat)"
                        value={endPoint.lat}
                        onChange={(e) => setEndPoint({ ...endPoint, lat: e.target.value })}
                        style={{
                            flex: "1",
                            padding: "10px 12px",
                            fontSize: "14px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            background: "#fff",
                            color: "#1a1a1a"
                        }}
                    />
                    <input
                        type="number"
                        placeholder="Länge (lon)"
                        value={endPoint.lon}
                        onChange={(e) => setEndPoint({ ...endPoint, lon: e.target.value })}
                        style={{
                            flex: "1",
                            padding: "10px 12px",
                            fontSize: "14px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            background: "#fff",
                            color: "#1a1a1a"
                        }}
                    />
                </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#333"
                    }}
                >
                    Ausführungsmodus:
                </label>
                <div style={{ display: "flex", gap: "16px" }}>
                    <label
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "14px",
                            color: "#333",
                            cursor: "pointer"
                        }}
                    >
                        <input
                            type="radio"
                            value="async"
                            checked={executionMode === "async"}
                            onChange={(e) => setExecutionMode(e.target.value as "async" | "sync")}
                        />
                        Asynchron
                    </label>
                    <label
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "14px",
                            color: "#333",
                            cursor: "pointer"
                        }}
                    >
                        <input
                            type="radio"
                            value="sync"
                            checked={executionMode === "sync"}
                            onChange={(e) => setExecutionMode(e.target.value as "async" | "sync")}
                        />
                        Synchron
                    </label>
                </div>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
                <button
                    onClick={handleReset}
                    style={{
                        flex: "1",
                        padding: "12px 20px",
                        fontSize: "14px",
                        fontWeight: "500",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        background: "#fff",
                        color: "#333",
                        cursor: "pointer"
                    }}
                >
                    ↺ Zurücksetzen
                </button>
                <button
                    onClick={handleExecute}
                    disabled={isLoading}
                    style={{
                        flex: "1",
                        padding: "12px 20px",
                        fontSize: "14px",
                        fontWeight: "500",
                        border: "none",
                        borderRadius: "6px",
                        background: isLoading ? "#93c5fd" : "#2563eb",
                        color: "#fff",
                        cursor: isLoading ? "not-allowed" : "pointer",
                        opacity: isLoading ? "0.6" : "1"
                    }}
                >
                    {isLoading ? "Wird ausgeführt …" : "↓ Prozess ausführen"}
                </button>
            </div>

            {message && (
                <p
                    style={{
                        marginTop: "16px",
                        fontSize: "14px",
                        color: "#333",
                        whiteSpace: "pre-line"
                    }}
                >
                    {message}
                </p>
            )}
        </div>
    );
};

export default FmeRoutingNRW;
