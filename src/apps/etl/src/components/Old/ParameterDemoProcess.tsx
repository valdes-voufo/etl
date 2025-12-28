// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React, { useState, ChangeEvent, useEffect } from "react";

import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient";
import { IOgcApi } from "@open-pioneer/ogc-api-client/src/api/IOgcApi";

interface FmeParameterDemoProps {
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    apiBaseUrl: string;
}

const FmeParameterDemo: React.FC<FmeParameterDemoProps> = ({ setJobIds, apiBaseUrl }) => {
    const [mandatoryText, setMandatoryText] = useState<string>("");
    const [numberValue, setNumberValue] = useState<string>("");
    const [numberRange, setNumberRange] = useState<string>("5");
    const [date, setDate] = useState<string>("20251224");
    const [datetime, setDatetime] = useState<string>("");
    const [colorValue, setColorValue] = useState<string>("0.113725,0.2,1");
    const [choice, setChoice] = useState<string>("Choice A");
    const [choicesMultiple, setChoicesMultiple] = useState<string[]>(["DWG"]);
    const [checkboxValue, setCheckboxValue] = useState<"YES" | "NO">("NO");
    const [file, setFile] = useState<File | null>(null);
    const [executionMode, setExecutionMode] = useState<"sync" | "async">("sync");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [resultMessage, setResultMessage] = useState<string>("");
    const [processDescription, setProcessDescription] = useState<string>("");

    const ogcClient: IOgcApi = new OgcApiClient(apiBaseUrl);

    // lade Prozess-Metadaten (Beschreibung)
    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const p = await ogcClient.getProcess("fme-etl-parameter_demo");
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

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        setFile(selectedFile);
    };

    // Hauptlogik: Prozess starten
    const handleExecute = async () => {
        if (!mandatoryText) {
            setResultMessage("⚠️ Bitte Pflichttext eingeben!");
            return;
        }

        try {
            setIsLoading(true);
            setResultMessage("Prozess wird ausgeführt...");

            const fileInput = file ? { filename: file.name, content: await toBase64(file) } : null;

            const inputs = {
                MANDATORY_TEXT: mandatoryText,
                NUMBER: numberValue ? parseFloat(numberValue) : null,
                NUMBER_RANGE: parseFloat(numberRange),
                DATE: date,
                DATETIME: datetime || null,
                COLOR: colorValue,
                CHOICE: choice,
                CHOICE_MULTIPLE: choicesMultiple,
                CHECKBOX: checkboxValue,
                FILE: fileInput,
                GEOMETRY: {
                    type: "Point",
                    coordinates: [7.628, 51.962] // Münster (Demo-Koordinate)
                }
            };

            console.log("➡️ Sende Inputs:", JSON.stringify(inputs, null, 2));

            if (executionMode === "async") {
                // Mode asynchrone
                const result = await ogcClient.executeProcessAsync(
                    "fme-etl-parameter_demo",
                    inputs
                );

                if ("jobID" in result && result.jobID) {
                    console.log("✅ Job zur JobBar hinzugefügt:", result.jobID);

                    setJobIds((prev) => {
                        const newList = [...prev, result.jobID as string];
                        console.log("📋 Vollständige Job-Liste:", newList);
                        return newList;
                    });

                    setResultMessage(
                        `✅ Prozess gestartet. Job-ID: ${result.jobID}\n\nSchauen Sie unten rechts in der JobBar.`
                    );
                } else {
                    setResultMessage("✅ Prozess erfolgreich ausgeführt.");
                }
            } else {
                // Mode synchrone
                const result = await ogcClient.executeProcessSync("fme-etl-parameter_demo", inputs);
                console.log("✅ Ergebnis:", result);
                setResultMessage("✅ Prozess erfolgreich ausgeführt! Ergebnis siehe Konsole.");
            }
        } catch (err) {
            console.error("❌ Fehler:", err);
            setResultMessage("❌ Fehler beim Ausführen des Prozesses: " + (err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    // Zurücksetzen
    const handleReset = () => {
        setMandatoryText("");
        setNumberValue("");
        setNumberRange("5");
        setDate("20251224");
        setDatetime("");
        setColorValue("0.113725,0.2,1");
        setChoice("Choice A");
        setChoicesMultiple(["DWG"]);
        setCheckboxValue("NO");
        setFile(null);
        setExecutionMode("sync");
        setResultMessage("");
    };

    return (
        <div
            style={{
                maxWidth: "500px",
                margin: "20px auto",
                padding: "10px",
                background: "#f9fafb",
                borderRadius: "8px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                fontFamily: "system-ui, sans-serif",
                fontSize: "13px",
                lineHeight: "1.0"
            }}
        >
            <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "10px" }}>
                FME Parameter Demo
            </h2>
            <p style={{ marginBottom: "20px", color: "#555" }}>
                Testprozess zur Validierung verschiedener Eingabetypen.
            </p>

            {/* Eingabefelder */}
            <label>Pflichttext *</label>
            <input
                type="text"
                value={mandatoryText}
                onChange={(e) => setMandatoryText(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Zahl</label>
            <input
                type="number"
                value={numberValue}
                onChange={(e) => setNumberValue(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Zahlenbereich (0–10)</label>
            <input
                type="number"
                value={numberRange}
                onChange={(e) => setNumberRange(e.target.value)}
                min={0}
                max={10}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Datum (yyyymmdd)</label>
            <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Datum/Zeit</label>
            <input
                type="text"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Farbe (RGB 0–1)</label>
            <input
                type="text"
                value={colorValue}
                onChange={(e) => setColorValue(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            />

            <label>Auswahl</label>
            <select
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "12px" }}
            >
                <option>Choice A</option>
                <option>Choice B</option>
                <option>Choice C</option>
            </select>

            <label>Mehrfachauswahl</label>
            <div style={{ marginBottom: "12px" }}>
                {["Brot", "Käse", "Croissant", "Salami"].map((v) => (
                    <label key={v} style={{ marginRight: "12px" }}>
                        <input
                            type="checkbox"
                            checked={choicesMultiple.includes(v)}
                            onChange={() =>
                                setChoicesMultiple((prev) =>
                                    prev.includes(v) ? prev.filter((p) => p !== v) : [...prev, v]
                                )
                            }
                        />
                        {v}
                    </label>
                ))}
            </div>

            <label>Checkbox</label>
            <div style={{ marginBottom: "12px" }}>
                <label style={{ marginRight: "10px" }}>
                    <input
                        type="radio"
                        value="YES"
                        checked={checkboxValue === "YES"}
                        onChange={(e) => setCheckboxValue(e.target.value as "YES" | "NO")}
                    />{" "}
                    JA
                </label>
                <label>
                    <input
                        type="radio"
                        value="NO"
                        checked={checkboxValue === "NO"}
                        onChange={(e) => setCheckboxValue(e.target.value as "YES" | "NO")}
                    />{" "}
                    NEIN
                </label>
            </div>

            <label>Datei</label>
            <input type="file" onChange={handleFileChange} />
            {file && <p style={{ color: "#666" }}>📄 {file.name}</p>}

            <label style={{ display: "block", marginTop: "12px" }}>Ausführungsmodus:</label>
            <div style={{ marginBottom: "12px" }}>
                <label style={{ marginRight: "10px" }}>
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

            {/* Buttons */}
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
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

            {resultMessage && (
                <p
                    style={{
                        marginTop: "16px",
                        color: "#111",
                        whiteSpace: "pre-line"
                    }}
                >
                    {resultMessage}
                </p>
            )}
        </div>
    );
};

export default FmeParameterDemo;
