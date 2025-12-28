// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React, { useState, ChangeEvent, useEffect } from "react";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src";
import { IOgcApi } from "@open-pioneer/ogc-api-client/src/api/IOgcApi";

interface FmeGeojsonBufferProps {
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    apiBaseUrl: string;
}

const FmeGeojsonBuffer: React.FC<FmeGeojsonBufferProps> = ({ setJobIds, apiBaseUrl }) => {
    const [file, setFile] = useState<File | null>(null);
    const [bufferDistance, setBufferDistance] = useState<string>("100");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [executionMode, setExecutionMode] = useState<"async" | "sync">("async");
    const [message, setMessage] = useState<string>("");
    const [outputFormat, setOutputFormat] = useState<string>("");
    const [processDescription, setProcessDescription] = useState<string>("");

    const ogcClient: IOgcApi = new OgcApiClient(apiBaseUrl);
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const p = await ogcClient.getProcess("fme-etl-geojson_buffer");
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

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && selectedFile.type === "application/geo+json") {
            setFile(selectedFile);
        } else {
            setFile(null);
            alert("Bitte wählen Sie eine gültige GeoJSON-Datei aus.");
        }
    };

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
    const handleExecute = async () => {
        if (!file) {
            setMessage("⚠️ Bitte wählen Sie eine Datei aus.");
            return;
        }

        try {
            setIsLoading(true);
            setMessage("Prozess wird gestartet...");

            const base64 = await toBase64(file);

            const inputs = {
                BUFFER_DISTANCE: Number(bufferDistance),
                INPUT_GEOJSON: base64
            };

            console.log("➡️ Sending inputs:", JSON.stringify(inputs, null, 2));

            const result =
                executionMode === "async"
                    ? await ogcClient.executeProcessAsync("fme-etl-geojson_buffer", inputs, {
                          processResult: { transmissionMode: "reference" }
                      })
                    : await ogcClient.executeProcessSync(
                          "fme-etl-geojson_buffer",
                          inputs,
                          { processResult: { transmissionMode: "reference" } },
                          "raw"
                      );

            console.log("✅ Result:", result);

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
                console.log("ℹ️ Kein Job erstellt (Prozess lief synchron)");
                setMessage("✅ Prozess erfolgreich ausgeführt.");
            }
        } catch (err) {
            console.error("❌ Fehler:", err);
            setMessage("❌ Fehler: " + (err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setFile(null);
        setBufferDistance("100");
        setExecutionMode("async");
        setMessage("");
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
                FME GeoJSON Buffer
            </h2>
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
                    Eingabe-Datei
                </label>
                <input
                    type="file"
                    accept=".json,.geojson"
                    onChange={handleFileChange}
                    style={{
                        width: "100%",
                        padding: "8px",
                        fontSize: "14px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px"
                    }}
                />
                {file && (
                    <p style={{ marginTop: "6px", fontSize: "13px", color: "#6b7280" }}>
                        📄 {file.name} ({(file.size / 1024).toFixed(2)} KB)
                    </p>
                )}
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
                    Buffer-Distanz
                </label>
                <input
                    type="number"
                    value={bufferDistance}
                    onChange={(e) => setBufferDistance(e.target.value)}
                    placeholder="100"
                    step="1"
                    min="0"
                    style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: "14px",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        background: "#fff",
                        color: "#1a1a1a"
                    }}
                />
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
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <input
                            type="radio"
                            value="async"
                            checked={executionMode === "async"}
                            onChange={(e) => setExecutionMode(e.target.value as "async" | "sync")}
                        />
                        Asynchron
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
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
                    style={{
                        flex: "1",
                        padding: "12px 20px",
                        fontSize: "14px",
                        fontWeight: "500",
                        border: "none",
                        borderRadius: "6px",
                        background: "#2563eb",
                        color: "#fff"
                    }}
                >
                    Prozess ausführen
                </button>
            </div>

            {message && (
                <p style={{ marginTop: "16px", fontSize: "14px", color: "#333" }}>{message}</p>
            )}
        </div>
    );
};

export default FmeGeojsonBuffer;
