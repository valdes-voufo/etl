// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

// src/components/EtlDownloadGeneric.tsx
import React, { JSX, useEffect, useState } from "react";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient"; // <-- Pfad anpassen
import { IOgcApi } from "@open-pioneer/ogc-api-client/src/api/IOgcApi";
// --- === Konfiguration / Client-Initialisierung === ---

interface EtlDownloadGenericProps {
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    apiBaseUrl: string;
}

// --- === Component === ---
export function EtlDownloadGeneric({
    setJobIds,
    apiBaseUrl
}: EtlDownloadGenericProps): JSX.Element {
    const [file, setFile] = useState<File | null>(null);
    const [fileURL, setFileURL] = useState<string>("");
    const [outputFormat, setOutputFormat] = useState<string>("");
    const [executionMode, setExecutionMode] = useState<"async" | "sync">("async");
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>("");
    const [processDescription, setProcessDescription] = useState<string>("");

    const ogcClient: IOgcApi = new OgcApiClient(apiBaseUrl);
    // lade Prozess-Metadaten (Beschreibung)
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const p = await ogcClient.getProcess("fme-etl-download_generic");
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;
        setFile(selected);
    };

    const handleReset = () => {
        setFile(null);
        setOutputFormat("");
        setExecutionMode("async");
        setMessage("");
    };
    const handleSubmit = async () => {
        if ((!file && !fileURL) || !outputFormat) {
            setMessage("⚠️ Bitte wählen Sie eine Datei und ein Format aus.");
            return;
        }

        try {
            setLoading(true);
            setMessage("Prozess wird gestartet...");

            let inputs;

            if (file) {
                const base64 = await toBase64(file);
                inputs = {
                    INPUT_GEOJSON: [
                        {
                            filename: file.name,
                            value: base64
                        }
                    ],
                    OUTPUT_FORMAT: outputFormat.toUpperCase()
                };
            } else {
                inputs = {
                    INPUT_GEOJSON: [fileURL],
                    OUTPUT_FORMAT: outputFormat.toUpperCase()
                };
            }

            const outputs = {
                processResult: { transmissionMode: "reference" }
            };

            console.log("➡️ Sending inputs:", JSON.stringify(inputs, null, 2));

            const result =
                executionMode === "async"
                    ? await ogcClient.executeProcessAsync(
                          "fme-etl-download_generic",
                          inputs,
                          outputs
                      )
                    : await ogcClient.executeProcessSync(
                          "fme-etl-download_generic",
                          inputs,
                          outputs,
                          "document"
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
            setLoading(false);
        }
    };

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

    return (
        <div
            style={{
                maxWidth: "500px",
                margin: "24px auto",
                padding: "28px",
                background: "#f8fafc",
                borderRadius: 8,
                boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
                fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial"
            }}
        >
            <h2
                style={{
                    margin: "0 0 8px 0",
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#0f172a"
                }}
            >
                FME ETL Download Generic
            </h2>

            {/* dynamische Prozessbeschreibung (HTML kann vom Backend kommen) */}
            <div
                style={{ margin: "0 0 24px 0", fontSize: 14, color: "#666", lineHeight: 1.5 }}
                dangerouslySetInnerHTML={{ __html: processDescription }}
            />

            <div style={{ marginBottom: 20 }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        color: "#111827"
                    }}
                >
                    INPUT_GEOJSON *
                </label>
                <input
                    type="file"
                    accept=".geojson"
                    onChange={handleFileChange}
                    style={{
                        width: "100%",
                        padding: 8,
                        fontSize: 14,
                        border: "1px solid #e5e7eb",
                        borderRadius: 6,
                        background: "#fff"
                    }}
                />
                {file && (
                    <p style={{ marginTop: 6, fontSize: 13, color: "#6b7280" }}>📄 {file.name}</p>
                )}
            </div>
            <div style={{ marginBottom: 20 }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        color: "#111827"
                    }}
                >
                    INPUT_GOJSON_URL
                </label>
                <input
                    type="text"
                    placeholder="Optional: URL to GeoJSON file"
                    value={fileURL}
                    onChange={(e) => setFileURL(e.target.value)}
                    style={{
                        width: "100%",
                        padding: 8,
                        fontSize: 14,
                        border: "1px solid #e5e7eb",
                        borderRadius: 6,
                        background: "#fff"
                    }}
                />
            </div>

            <div style={{ marginBottom: 20 }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        color: "#111827"
                    }}
                >
                    OUTPUT_FORMAT *
                </label>
                <select
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value)}
                    style={{
                        width: "100%",
                        padding: "10px 12px",
                        fontSize: 14,
                        border: "1px solid #e5e7eb",
                        borderRadius: 6,
                        background: "#fff",
                        color: "#0f172a"
                    }}
                >
                    <option value="">-- Format wählen --</option>
                    <option value="GEOJSON">GEOJSON</option>
                    <option value="GEOPARQUET">GEOPARQUET</option>
                    <option value="OGCGEOPACKAGE">OGCGEOPACKAGE</option>
                    <option value="OGCKML">OGCKML</option>
                    <option value="SHAPEFILE">SHAPEFILE</option>
                </select>
            </div>

            <div style={{ marginBottom: 20 }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        color: "#111827"
                    }}
                >
                    Job Control Options:
                </label>
                <div style={{ display: "flex", gap: 16 }}>
                    <label
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 14,
                            color: "#111827",
                            cursor: "pointer"
                        }}
                    >
                        <input
                            type="radio"
                            name="executionMode"
                            value="async"
                            checked={executionMode === "async"}
                            onChange={() => setExecutionMode("async")}
                        />
                        Async Execute
                    </label>
                    <label
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 14,
                            color: "#111827",
                            cursor: "pointer"
                        }}
                    >
                        <input
                            type="radio"
                            name="executionMode"
                            value="sync"
                            checked={executionMode === "sync"}
                            onChange={() => setExecutionMode("sync")}
                        />
                        Sync Execute
                    </label>
                </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <button
                    onClick={handleReset}
                    style={{
                        flex: 1,
                        padding: "12px 18px",
                        fontSize: 14,
                        fontWeight: 500,
                        border: "1px solid #e5e7eb",
                        borderRadius: 6,
                        background: "#fff",
                        color: "#111827",
                        cursor: "pointer"
                    }}
                >
                    ↺ Zurücksetzen
                </button>

                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{
                        flex: 1,
                        padding: "12px 18px",
                        fontSize: 14,
                        fontWeight: 500,
                        border: "none",
                        borderRadius: 6,
                        background: loading ? "#93c5fd" : "#2563eb",
                        color: "#fff",
                        cursor: loading ? "not-allowed" : "pointer",
                        opacity: loading ? 0.7 : 1
                    }}
                >
                    {loading ? "Bitte warten..." : "↓ Download starten"}
                </button>
            </div>

            {message && (
                <div
                    style={{
                        marginTop: 18,
                        padding: 12,
                        fontSize: 14,
                        borderRadius: 6,
                        background: "#f3f4f6",
                        color: "#111827",
                        lineHeight: 1.4
                    }}
                >
                    {message}
                </div>
            )}
        </div>
    );
}

export default EtlDownloadGeneric;
