// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { useState, useId } from "react"; // 1. useId importiert
import { useColorModeValue } from "./ColorMode";
import { PROCESS_INPUT_DEFINITIONS } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { GenericProcessRenderer } from "./GenericProcessRenderer";

type Props = {
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    onSelectProcess?: (processId: string) => void;
};

export function ProcessControls({ apiBaseUrl, setJobIds, onSelectProcess }: Props) {
    const [selectedProcess, setSelectedProcess] = useState("");
    const selectId = useId();

    const labelColor = useColorModeValue("#475569", "#CBD5E0"); // gray.600 / gray.300
    const selectBg = useColorModeValue("#FFFFFF", "#2D3748"); // white / gray.700
    const selectColor = useColorModeValue("#1E293B", "#E2E8F0"); // gray.900 / gray.200
    const selectBorder = useColorModeValue("#CBD5E1", "#4A5568"); // gray.300 / gray.600

    const [localFormValues, setLocalFormValues] = useState<Record<string, unknown>>({});

    const handleChange = (value: string) => {
        setSelectedProcess(value);
        setLocalFormValues({});
        onSelectProcess?.(value); // Wenn RightSheet genutzt wird, nur melden
    };

    const shouldRenderInline = !onSelectProcess;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <label
                style={{
                    fontSize: 13,
                    color: labelColor,
                    fontWeight: 500
                }}
            >
                Prozess auswählen
            </label>
            <select
                id={selectId}
                value={selectedProcess}
                onChange={(e) => handleChange(e.target.value)}
                style={{
                    width: "100%",
                    padding: 8,
                    borderRadius: 8,
                    border: `1px solid ${selectBorder}`,
                    fontSize: 14,
                    outline: "none",
                    backgroundColor: selectBg,
                    color: selectColor,
                    cursor: "pointer"
                }}
            >
                <option value="">— Bitte wählen —</option>
                {Object.values(PROCESS_INPUT_DEFINITIONS).map((proc) => (
                    <option key={proc.id} value={proc.id}>
                        {proc.label ?? proc.id}
                    </option>
                ))}
            </select>

            {/* Nur falls Inline (nicht RightSheet) – Renderer direkt anzeigen */}
            {shouldRenderInline && selectedProcess && (
                <GenericProcessRenderer
                    formId={Date.now().toString(36)}
                    processId={selectedProcess}
                    apiBaseUrl={apiBaseUrl}
                    setJobIds={setJobIds}
                    externalValues={localFormValues}
                    setExternalValues={setLocalFormValues}
                />
            )}
        </div>
    );
}
