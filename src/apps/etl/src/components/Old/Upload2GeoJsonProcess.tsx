// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React, { useState, ChangeEvent, useEffect } from "react";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient";
import { IOgcApi } from "@open-pioneer/ogc-api-client/src/api/IOgcApi";

interface FmeUploadToGeoJSONProps {
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    apiBaseUrl: string;
}

// Hilfsfunktion: Datei → Base64
function toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const res = reader.result;
            if (typeof res === "string") {
                resolve(res.split(",")[1] as string);
            } else {
                reject(new Error("FileReader result is not a string"));
            }
        };
        reader.onerror = (error) => reject(error);
    });
}

const FmeUploadToGeoJSON: React.FC<FmeUploadToGeoJSONProps> = ({ setJobIds, apiBaseUrl }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [epsg, setEpsg] = useState<string>("4326");
    const [executionMode, setExecutionMode] = useState<"async" | "sync">("async");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>("");
    const [processDescription, setProcessDescription] = useState<string>("");

    const ogcClient: IOgcApi = new OgcApiClient(apiBaseUrl);

    // lade Prozess-Metadaten (Beschreibung)
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const p = await ogcClient.getProcess("fme-etl-upload_to_geojson");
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

    // Datei-Upload
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files ? Array.from(e.target.files) : [];
        setFiles(selected);
    };

    // Prozess ausführen
    const handleExecute = async () => {
        if (files.length === 0) {
            setMessage("⚠️ Bitte laden Sie mindestens eine Datei hoch.");
            return;
        }

        setIsLoading(true);
        setMessage("⏳ Prozess wird gestartet...");

        try {
            // Dateien konvertieren zu Base64
            const base64Files = await Promise.all(
                files.map(async (f) => ({
                    filename: f.name,
                    value: await toBase64(f)
                }))
            );

            // Eingaben für OGC API
            const inputs = {
                INPUT_FILES: base64Files,
                DESTINATION_EPSG_CODE: epsg
            };

            console.log("➡️ Sende an Backend:", JSON.stringify(inputs, null, 2));

            // Prozess ausführen
            const processId = "fme-etl-upload_to_geojson";

            if (executionMode === "async") {
                // Mode asynchrone
                const result = await ogcClient.executeProcessAsync(processId, inputs);

                if ("jobID" in result && result.jobID) {
                    console.log("✅ Job zur JobBar hinzugefügt:", result.jobID);

                    setJobIds((prev) => {
                        const newList = [...prev, result.jobID as string];
                        console.log("📋 Vollständige Job-Liste:", newList);
                        return newList;
                    });

                    setMessage(
                        `✅ Prozess gestartet. Job-ID: ${result.jobID}\n\nSchauen Sie unten rechts in der JobBar.`
                    );
                } else {
                    setMessage("✅ Prozess erfolgreich ausgeführt.");
                }
            } else {
                // Mode synchrone
                const result = await ogcClient.executeProcessSync(processId, inputs);
                console.log("✅ Ergebnis:", result);
                setMessage("✅ Synchroner Prozess erfolgreich ausgeführt!");
            }
        } catch (err) {
            console.error("❌ Fehler:", err);
            setMessage("❌ Fehler: " + (err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    // Formular zurücksetzen
    const handleReset = () => {
        setFiles([]);
        setEpsg("4326");
        setExecutionMode("async");
        setMessage("");
    };

    return (
        <div
            style={{
                width: "500px",
                height: "50vh",
                overflowY: "auto",
                margin: "20px auto",
                padding: "16px 20px",
                background: "rgba(255,255,255,0.95)",
                borderRadius: "8px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                fontFamily: "system-ui, sans-serif",
                fontSize: "13px"
            }}
        >
            <h2 style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: 600 }}>
                FME Upload to GeoJSON
            </h2>
            <div
                style={{ margin: "0 0 24px 0", fontSize: 14, color: "#666", lineHeight: 1.5 }}
                dangerouslySetInnerHTML={{ __html: processDescription }}
            />
            {/* --- Datei-Upload --- */}
            <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Eingabedateien:
            </label>
            <input
                type="file"
                multiple
                accept=".zip,.shp,.kml,.gpx,.dwg,.gpkg,.geojson,.json"
                onChange={handleFileChange}
                style={{
                    width: "100%",
                    padding: "6px",
                    fontSize: "13px",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    background: "#fff"
                }}
            />
            {files.length > 0 && (
                <ul style={{ fontSize: "12px", marginTop: "8px", color: "#555" }}>
                    {files.map((f) => (
                        <li key={f.name}>
                            📄 {f.name} ({(f.size / 1024).toFixed(1)} KB)
                        </li>
                    ))}
                </ul>
            )}

            {/* EPSG */}
            <div style={{ marginTop: "16px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                    Ziel-EPSG-Code:
                </label>
                <input
                    type="text"
                    value={epsg}
                    onChange={(e) => setEpsg(e.target.value)}
                    placeholder="4326"
                    style={{
                        width: "100%",
                        padding: "6px 8px",
                        fontSize: "13px",
                        border: "1px solid #d1d5db",
                        borderRadius: "4px",
                        background: "#fff"
                    }}
                />
            </div>

            {/* --- Execution Mode --- */}
            <div style={{ marginTop: "16px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                    Ausführungsmodus:
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                    <label>
                        <input
                            type="radio"
                            value="async"
                            checked={executionMode === "async"}
                            onChange={(e) => setExecutionMode(e.target.value as "async" | "sync")}
                        />{" "}
                        Asynchron
                    </label>
                    <label>
                        <input
                            type="radio"
                            value="sync"
                            checked={executionMode === "sync"}
                            onChange={(e) => setExecutionMode(e.target.value as "async" | "sync")}
                        />{" "}
                        Synchron
                    </label>
                </div>
            </div>

            {/* --- Buttons --- */}
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                <button
                    onClick={handleReset}
                    style={{
                        flex: 1,
                        padding: "10px 14px",
                        fontSize: "13px",
                        border: "1px solid #d1d5db",
                        borderRadius: "4px",
                        background: "#fff",
                        cursor: "pointer"
                    }}
                >
                    ↺ Zurücksetzen
                </button>
                <button
                    onClick={handleExecute}
                    disabled={isLoading || files.length === 0}
                    style={{
                        flex: 1,
                        padding: "10px 14px",
                        fontSize: "13px",
                        border: "none",
                        borderRadius: "4px",
                        background: isLoading ? "#93c5fd" : "#2563eb",
                        color: "#fff",
                        cursor: isLoading ? "not-allowed" : "pointer"
                    }}
                >
                    {isLoading ? "Wird ausgeführt …" : "↓ Prozess ausführen"}
                </button>
            </div>

            {/* Ergebnisnachricht */}
            {message && (
                <div
                    style={{
                        marginTop: "16px",
                        padding: "10px",
                        background: "#f3f4f6",
                        borderRadius: "4px",
                        fontSize: "13px",
                        whiteSpace: "pre-line"
                    }}
                >
                    {message}
                </div>
            )}
        </div>
    );
};

export default FmeUploadToGeoJSON;
