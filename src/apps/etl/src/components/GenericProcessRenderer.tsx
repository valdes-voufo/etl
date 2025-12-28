// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React, { useEffect, useRef, useState } from "react";
import {
    FileInputPayload,
    FileInputValue,
    GeoJSONPoint,
    PROCESS_INPUT_DEFINITIONS,
    type ProcessDefinition,
    type ProcessInputField
} from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient";
import { JsonValue, OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";
import { OgcExecutionInput } from "@open-pioneer/ogc-api-client/src/api/types";
import { ETLInput, ValueType } from "./inputs/etlinput";
import { ProcessHandlerRegistry } from "./ProcessHandlerRegistry";
import { useDrawRoute } from "./mapUtils";
import { useColorModeValue } from "./ColorMode";
import { MapCoordinates, useMapInteraction } from "../context/MapInteractionContext";

import GeoJSON from "ol/format/GeoJSON";
import { Feature } from "ol";
import { Point } from "ol/geom";

interface Props {
    formId: string;
    processId: string;
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    onRequestHide?: () => void;
    onRequestShow?: () => void;
    externalValues: Record<string, unknown>;
    setExternalValues: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
    onWorkflowNext?: (nextProcessId: string[], nextProcessInputs: Record<string, unknown>) => void;
}

export const GenericProcessRenderer: React.FC<Props> = ({
    formId,
    processId,
    apiBaseUrl,
    setJobIds,
    onRequestHide,
    onRequestShow,
    externalValues,
    setExternalValues,
    onWorkflowNext
}) => {
    const [selectedNextProcess, setSelectedNextProcess] = useState<string[]>([]);
    const [executionMode, setExecutionMode] = useState<"async" | "sync">("async");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [nextProcessIds, setNextProcessIds] = useState<string[]>([]);
    const [nextProcessInputs, setNextProcessInputs] = useState<Record<string, unknown>>({});
    const { drawRoute, clearRoute } = useDrawRoute(); // Beide Funktionen verwenden

    const containerBg = useColorModeValue("#f5f5f5", "#2D3748"); // light gray / dark gray
    const containerShadow = useColorModeValue(
        "0 1px 3px rgba(0,0,0,0.1)",
        "0 1px 3px rgba(0,0,0,0.3)"
    );
    const titleColor = useColorModeValue("#1a1a1a", "#F7FAFC"); // near black / near white
    const descColor = useColorModeValue("#666", "#A0AEC0"); // gray / light gray
    const labelColor = useColorModeValue("#333", "#E2E8F0"); // dark gray / light gray
    const buttonResetBg = useColorModeValue("#fff", "#374151"); // white / gray.700
    const buttonResetBorder = useColorModeValue("#d1d5db", "#4A5568"); // gray.300 / gray.600
    const buttonResetColor = useColorModeValue("#333", "#E2E8F0"); // dark gray / light gray
    const buttonExecuteBg = useColorModeValue("#2563eb", "#3B82F6"); // blue.600 / blue.500
    const buttonExecuteBgLoading = useColorModeValue("#93c5fd", "#60A5FA"); // blue.300 / blue.400
    const messageColor = useColorModeValue("#333", "#E2E8F0"); // dark gray / light gray

    const geoJsonBoxBg = useColorModeValue("#87e08bff", "rgba(56, 161, 105, 0.3)"); // Light green vs Dark transparent green
    const geoJsonBoxBorder = useColorModeValue("#87e08bff", "#38A169");
    const geoJsonBoxText = useColorModeValue("#0c0c0cff", "#E2E8F0");

    const smallBtnBg = useColorModeValue("white", "#4A5568");
    const smallBtnBorder = useColorModeValue("#bae6fd", "#718096"); // Blueish border vs Gray border
    const smallBtnColor = useColorModeValue("#ef4444", "#FC8181"); // Red vs Light Red (for X)
    const pickerBtnBorder = useColorModeValue("#d1d5db", "#718096");

    const mapSectionBg = useColorModeValue("#f0fdf4", "rgba(72, 187, 120, 0.1)"); // Very light green vs dark transparent green
    const mapSectionBorder = useColorModeValue("#22c55e", "#48BB78"); // Green border
    const mapSectionTitle = useColorModeValue("#166534", "#9AE6B4"); // Dark green text vs Light green text
    const mapSectionText = useColorModeValue("#333", "#E2E8F0");

    const mapBtnInactiveBg = useColorModeValue("#fff", "#2D3748");
    const mapBtnInactiveColor = useColorModeValue("#166534", "#68D391");
    const mapBtnActiveBg = useColorModeValue("#16a34a", "#38A169");
    const mapBtnActiveColor = "#fff";

    const selectbgColor = useColorModeValue("#FFFFFF", "#374151");
    const selectColor = useColorModeValue("#1A202C", "#E2E8F0");
    const optionBg = useColorModeValue("#FFFFFF", "#374151");
    const optionColor = useColorModeValue("#1A202C", "#E2E8F0");

    const { markedPoints, requestPointSelection, updateFormMarker } = useMapInteraction();

    const processDef: ProcessDefinition | undefined = PROCESS_INPUT_DEFINITIONS[processId];
    const ogcClient = new OgcApiClient(apiBaseUrl);

    const [values, setValues] = useState<Record<string, unknown>>(externalValues ?? {});
    const lastProcessIdRef = useRef(processId);

    // Quand on change de processId (nouveau node), on charge les valeurs du node
    useEffect(() => {
        if (lastProcessIdRef.current !== processId) {
            lastProcessIdRef.current = processId;
            setValues(externalValues ?? {});
        }
    }, [externalValues, processId]);

    const updateValue = (key: string, value: unknown) => {
        setValues((prev) => {
            const next = { ...prev, [key]: value };
            setExternalValues(next); // ✅ pousse vers le parent (node.inputs)
            return next;
        });
    };

    // Si le parent met à jour externalValues (restore localStorage), on resync
    useEffect(() => {
        setValues(externalValues ?? {});
    }, [externalValues]);
    useEffect(() => {
        if (!processDef) return;

        // Si le node n'a jamais eu de valeurs, on initialise
        const ext = externalValues ?? {};
        if (Object.keys(ext).length === 0) {
            const defaults = Object.fromEntries(
                processDef.inputs.map((i) => [i.name, i.default ?? ""])
            );

            setValues(defaults);
            setExternalValues(defaults); // ✅ important pour sauvegarde
        }
    }, [processDef, externalValues, setExternalValues]);

    const [inputKeys, setInputKeys] = useState<Record<string, number>>({});

    const forceUpdateInput = (fieldName: string) => {
        setInputKeys((prev) => ({
            ...prev,
            [fieldName]: (prev[fieldName] || 0) + 1
        }));
    };

    const getMarkerType = (fieldName: string): "start" | "end" | "generic" => {
        const lower = fieldName.toLowerCase();
        if (lower.includes("start")) return "start";
        if (lower.includes("end")) return "end";
        return "generic";
    };

    // Hilfsfunktion: Parst "lon, lat" String zu Koordinaten-Array
    const parseCoordinate = (value: unknown): [number, number] | null => {
        if (typeof value !== "string") return null;
        const parts = value.split(",").map((s) => parseFloat(s.trim()));

        const p0 = parts[0];
        const p1 = parts[1];

        if (
            parts.length === 2 &&
            p0 !== undefined &&
            !isNaN(p0) &&
            p1 !== undefined &&
            !isNaN(p1)
        ) {
            return [p0, p1];
        }
        return null;
    };

    useEffect(() => {
        if (!processDef) return;
        processDef.inputs.forEach((field) => {
            if (field.type === "geojson") {
                const val = values[field.name];
                const coord = parseCoordinate(val);
                if (coord) {
                    updateFormMarker(field.name, coord, getMarkerType(field.name));
                } else {
                    updateFormMarker(field.name, null);
                }
            }
        });
    }, [values, processDef, updateFormMarker]);

    if (!processDef) {
        return <p>Prozessdefinition nicht gefunden: {processId}</p>;
    }

    const handleInputChange = (field: ProcessInputField, value: unknown) => {
        console.log("Input changed:", field.name, value);
        updateValue(field.name, value);
    };

    const handleClearInput = (field: ProcessInputField) => {
        updateValue(field.name, "");
        updateFormMarker(field.name, null);
    };

    const handleFileChange = async (
        field: ProcessInputField,
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            console.log("Selected file:", selectedFile);
            const base64 = await toBase64(selectedFile);
            updateValue(field.name, {
                content: base64,
                filename: selectedFile.name
            } as FileInputValue);
        } else {
            setFile(null);
            alert("Bitte wählen Sie eine gültige GeoJSON-Datei aus.");
        }
    };

    const handlePickPoint = async (field: ProcessInputField) => {
        if (onRequestHide) {
            onRequestHide();
        }

        try {
            const coords: MapCoordinates = await requestPointSelection(
                `Wähle Position für "${field.label || field.name}"`
            );

            console.log("Gewählte Koordinate:", coords);

            if (coords && coords.lon && coords.lat) {
                const valueStr = `${coords.lon}, ${coords.lat}`;
                updateValue(field.name, valueStr);
                forceUpdateInput(field.name);
            }
        } catch (error) {
            console.log("Auswahl abgebrochen");
        } finally {
            setTimeout(() => {
                if (onRequestShow) onRequestShow();
            }, 50);
        }
    };

    const handleUseMapPoints = async (field: ProcessInputField) => {
        if (markedPoints.length === 0) {
            alert("Bitte markieren Sie zuerst Punkte auf der Karte.");
            return;
        }

        try {
            const features = markedPoints.map((coord) => new Feature(new Point(coord)));
            const format = new GeoJSON();
            const geoJsonString = format.writeFeatures(features, {
                featureProjection: "EPSG:3857", // Die Karte ist meist in WebMercator
                dataProjection: "EPSG:4326" // Das GeoJSON soll GPS-Koord. haben
            });

            console.log("Generiertes GeoJSON:", geoJsonString);

            // 3. Virtuelle Datei erstellen
            const blob = new Blob([geoJsonString], { type: "application/geo+json" });
            const virtualFile = new File([blob], "map_selection.geojson", {
                type: "application/geo+json"
            });

            const base64 = await toBase64(virtualFile);

            setFile(virtualFile);
            updateValue(field.name, {
                content: base64,
                filename: "map_selection.geojson"
            } as FileInputValue);
        } catch (error) {
            console.error("Fehler beim Generieren des GeoJSON:", error);
            alert("Fehler beim Erstellen der GeoJSON-Daten.");
        }
    };

    const buildRequestInputs = (): OgcExecutionInput => {
        const inputs: OgcExecutionInput = {};
        let geoJsonValue: GeoJSONPoint;

        for (const field of processDef.inputs) {
            const value = values[field.name] ?? field.default;

            // Überspringe optionale Felder ohne Wert
            if (value === undefined || value === null || value === "") {
                if (!field.optional) {
                    throw new Error(`Pflichtfeld "${field.label}" fehlt.`);
                }
                continue;
            }

            // Behandlung basierend auf Feldtyp
            switch (field.type) {
                case "file":
                case "file-multi": {
                    const mediaType = field.fileFormatMediaType ?? "application/json";

                    const createFilePayload = (fileValue: unknown): FileInputPayload => {
                        return {
                            value: fileValue as FileInputValue,
                            format: { mediaType }
                        };
                    };

                    console.log(value);

                    inputs[field.name] = [createFilePayload(value)] as unknown as JsonValue;
                    break;
                }

                case "geojson": {
                    if (typeof value === "string") {
                        const [lng, lat] = value
                            .split(",")
                            .map((coord) => parseFloat(coord.trim()));
                        geoJsonValue = {
                            type: "Point",
                            coordinates: [lng, lat] as [number, number]
                        };
                    } else if (typeof value === "object" && value !== null) {
                        // Prüfe ob es bereits ein GeoJSONPoint ist
                        if ("type" in value && "coordinates" in value) {
                            geoJsonValue = value as GeoJSONPoint;
                        } else {
                            throw new Error(`Ungültiges GeoJSON Format für Feld "${field.label}"`);
                        }
                    } else {
                        throw new Error(`Ungültiger Wert für GeoJSON Feld "${field.label}"`);
                    }

                    inputs[field.name] = {
                        value: geoJsonValue
                    } as unknown as JsonValue;
                    break;
                }
                case "number": {
                    inputs[field.name] = Number(value as JsonValue);
                    break;
                }
                default:
                    // Fallback für unbekannte Typen
                    inputs[field.name] = value as JsonValue;
            }
        }

        return inputs;
    };

    const handleReset = () => {
        setExecutionMode("sync");
        setMessage("");
        clearRoute();
        setFile(null);
        setSelectedNextProcess([]);
        setNextProcessIds([]);
        setNextProcessInputs({});
        const defaults = Object.fromEntries(
            processDef.inputs.map((i) => [i.name, i.default ?? ""])
        );
        setValues(defaults);
        setExternalValues(defaults);
        setInputKeys({}); // Keys auch zurücksetzen
        processDef.inputs.forEach((field) => {
            if (field.type === "geojson") {
                updateFormMarker(field.name, null);
            }
        });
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
        try {
            setIsLoading(true);
            setMessage("Prozess wird ausgeführt...");

            const inputs = buildRequestInputs();
            console.log("Request Inputs:", inputs);

            const outputs = processDef.outputs;

            const result =
                executionMode === "async"
                    ? await ogcClient.executeProcessAsync(processId, inputs, outputs)
                    : await ogcClient.executeProcessSync(
                          processId,
                          inputs,
                          outputs,
                          processDef.responseType
                      );

            const handler = ProcessHandlerRegistry.getHandler(processId);

            if (handler) {
                if ("jobID" in result && result.jobID) {
                    setJobIds((prev) => {
                        const newList = [...prev, result.jobID as string];
                        console.log("📋 Vollständige Job-Liste:", newList);
                        return newList;
                    });

                    setMessage(
                        `✅ Prozess gestartet. Job-ID: ${result.jobID}\n\nSchauen Sie unten rechts in der JobBar.`
                    );
                } else {
                    // Kopie erzeugen
                    let responseClone;
                    if ("clone" in result) {
                        responseClone = result.clone();
                    } else responseClone = result;

                    setMessage(
                        await handler.handleResult(
                            result as OgcExecutionResult | Response,
                            processId,
                            drawRoute,
                            clearRoute,
                            values
                        )
                    );
                    console.log(`selected nextprozess ${selectedNextProcess}`);
                    // Wenn ein nächster Prozess ausgewählt ist, weitergeben
                    if (selectedNextProcess && onWorkflowNext) {
                        console.log("TEST1");
                        const nextProcessInputs =
                            await ProcessHandlerRegistry.createInputsForNextProcess(
                                processId,
                                responseClone
                            );

                        setNextProcessIds(selectedNextProcess);
                        setNextProcessInputs(nextProcessInputs); //todo fix this
                        console.log(`selected nextprozess ${selectedNextProcess}`);
                        // Übergabe an Parent
                        onWorkflowNext(selectedNextProcess, nextProcessInputs);
                    }
                }
            }
        } catch (err) {
            console.error(err);
            setMessage("Fehler: " + (err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            style={{
                maxWidth: "500px",
                margin: "40px auto",
                padding: "32px",
                background: containerBg,
                borderRadius: "8px",
                boxShadow: containerShadow,
                fontFamily: "system-ui, sans-serif"
            }}
        >
            <h2
                style={{
                    margin: "0 0 8px 0",
                    fontSize: "20px",
                    fontWeight: "600",
                    color: titleColor
                }}
            >
                {processDef.label}
            </h2>
            <div style={{ margin: "0 0 24px 0", fontSize: 14, color: descColor, lineHeight: 1.5 }}>
                <p>{processDef.description}</p>
            </div>
            

            {processDef.inputs.map((field) => {
                const hasMapValue =
                    (values[field.name] as FileInputValue)?.filename === "map_selection.geojson";
                const rawValue = values[field.name];
                const stringValue = typeof rawValue === "string" ? rawValue : "";
                const isGeoJson = field.type === "geojson";
                const isValueSet = isGeoJson && stringValue.trim() !== "";
                const isDisabled = Object.keys(nextProcessInputs).length > 0;
                
                const toLonLatString = (v: MapCoordinates): string => {
              

                    if (v && typeof v === "object" && "coordinates" in v) {
                        const coords = (v as MapCoordinates);
                        if (Array.isArray(coords) && coords.length >= 2) {
                            const lon = coords.lon;
                            const lat = coords.lat;
                            return `${lon}, ${lat}`; // virgule entre longitude et latitude
                        }
                    }
                    return "";
                };

               
                const fileVal = values[field.name] as FileInputValue | undefined;
                const isFile = field.type === "file" || field.type === "file-multi";

                const uiValue: ValueType =
                    isFile ? "" :
                        isGeoJson ? toLonLatString(values[field.name] as MapCoordinates) :
                            (values[field.name] as ValueType) ?? "";

// un input file ne peut pas être pré-rempli, donc on force value = "" pour ETLInput
                const etlValue: ValueType | undefined = isFile
                    ? ""
                    : (values[field.name] as ValueType | undefined);
                return (
                    <div key={field.name} style={{ marginBottom: "24px" }}>
                        {isGeoJson && isValueSet ? (
                            <div>
                                <label
                                    style={{
                                        display: "block",
                                        marginBottom: 5,
                                        fontSize: "14px",
                                        fontWeight: "bold",
                                        color: labelColor
                                    }}
                                >
                                    {field.label || field.name}
                                </label>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        padding: "10px 12px",
                                        backgroundColor: geoJsonBoxBg,
                                        border: `1px solid ${geoJsonBoxBorder}`,
                                        borderRadius: "6px",
                                        color: geoJsonBoxText
                                    }}
                                >
                                    <div style={{ display: "flex", flexDirection: "column" }}>
                                        <span
                                            style={{
                                                fontFamily: "monospace",
                                                fontSize: "14px",
                                                marginTop: "2px"
                                            }}
                                        >
                                            {stringValue}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleClearInput(field)}
                                        title="Löschen / Neu wählen"
                                        disabled={isDisabled}
                                        style={{
                                            background: smallBtnBg,
                                            border: `1px solid ${smallBtnBorder}`,
                                            borderRadius: "4px",
                                            padding: "6px 10px",
                                            cursor: isDisabled ? "not-allowed" : "pointer",
                                            color: smallBtnColor,
                                            fontWeight: "bold",
                                            fontSize: "14px"
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
                                <div style={{ flexGrow: 1 }}>
                                    <ETLInput
                                        key={`${processId}:${field.name}:${formId}`}   // ok
                                        options={field.enumValues}
                                        type={field.type}
                                        label={field.name}
                                        inputKey={field.name}
                                        value={uiValue}
                                        onChange={(val) => handleInputChange(field, val)}
                                        onFileChange={(e) => handleFileChange(field, e)}
                                        disabled={isDisabled}
                                    />

                                    {/* Pour les fichiers: on affiche juste le nom du fichier sauvegardé */}
                                    {isFile && fileVal?.filename && (
                                        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.85 }}>
                                            Fichier sauvegardé: <b>{fileVal.filename}</b>
                                            <button
                                                type="button"
                                                onClick={() => updateValue(field.name, "")}
                                                style={{
                                                    marginLeft: 10,
                                                    background: "transparent",
                                                    border: "none",
                                                    cursor: "pointer",
                                                    textDecoration: "underline",
                                                    fontSize: 12
                                                }}
                                            >
                                                supprimer
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {field.type === "geojson" && (
                                    <button
                                        type="button"
                                        onClick={() => handlePickPoint(field)}
                                        title="Punkt auf Karte wählen"
                                        disabled={isDisabled}
                                        style={{
                                            height: "42px",
                                            padding: "0 12px",
                                            marginBottom: "1px",
                                            backgroundColor: smallBtnBg,
                                            border: `1px solid ${pickerBtnBorder}`,
                                            borderRadius: "6px",
                                            cursor: isDisabled ? "not-allowed" : "pointer",
                                            fontSize: "18px"
                                        }}
                                    >
                                        📍
                                    </button>
                                )}
                            </div>
                        )}
                        {(field.type === "file" || field.type === "file-multi") && (
                            <div
                                style={{
                                    marginTop: "8px",
                                    padding: "10px",
                                    background: mapSectionBg,
                                    border: `1px dashed ${mapSectionBorder}`,
                                    borderRadius: "6px"
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: "0.85rem",
                                        marginBottom: "6px",
                                        color: mapSectionTitle,
                                        fontWeight: "bold"
                                    }}
                                >
                                    Punkte von Karte nutzen
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "10px"
                                    }}
                                >
                                    <span style={{ fontSize: "0.8rem", color: mapSectionText }}>
                                        Markierte Punkte: <b>{markedPoints.length}</b>
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => handleUseMapPoints(field)}
                                        disabled={isDisabled}
                                        style={{
                                            padding: "6px 12px",
                                            fontSize: "0.8rem",
                                            background: hasMapValue
                                                ? mapBtnActiveBg
                                                : mapBtnInactiveBg,
                                            color: hasMapValue
                                                ? mapBtnActiveColor
                                                : mapBtnInactiveColor,
                                            border: `1px solid ${mapSectionBorder}`,
                                            borderRadius: "4px",
                                            cursor: isDisabled ? "not-allowed" : "pointer",
                                            transition: "all 0.2s"
                                        }}
                                    >
                                        {hasMapValue ? "✓ Übernommen" : "Als GeoJSON übernehmen"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            <div style={{ marginBottom: "20px" }}>
                <label
                    style={{
                        display: "block",
                        marginBottom: "8px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: labelColor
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
                            color: labelColor,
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
                            color: labelColor,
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
                        border: `1px solid ${buttonResetBorder}`,
                        borderRadius: "6px",
                        background: buttonResetBg,
                        color: buttonResetColor,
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
                        background: isLoading ? buttonExecuteBgLoading : buttonExecuteBg,
                        color: "#fff",
                        cursor: isLoading ? "not-allowed" : "pointer",
                        opacity: isLoading ? "0.6" : "1"
                    }}
                >
                    {isLoading ? "Wird ausgeführt " : "↓ Prozess ausführen"}
                </button>
            </div>

            {message && (
                <p
                    style={{
                        marginTop: "16px",
                        fontSize: "14px",
                        color: messageColor,
                        whiteSpace: "pre-line"
                    }}
                >
                    {message}
                </p>
            )}
        </div>
    );
};
