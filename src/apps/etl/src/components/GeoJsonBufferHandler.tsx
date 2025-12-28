// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { ProcessResultHandler } from "./ProcessResultHandler";
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";

export class GeoJsonBufferHandler implements ProcessResultHandler {
    async handleResult(
        result: OgcExecutionResult | Response,
        processId: string,
        drawRoute?: (geojson: unknown) => void,
        clearRoute?: () => void
    ): Promise<string> {
        console.log("GeoJSON Buffer Sync Result:", result);

        let geojson: unknown;
        if (result instanceof Response) {
            const blob = await result.blob();

            if (blob.size === 0) {
                return "Keine Daten zurückgegeben.";
            }
            const text = await blob.text();
            geojson = JSON.parse(text);
        } else if ("processResult" in result && result.processResult) {
            const ogcResult = result as OgcExecutionResult;

            if (
                ogcResult.processResult?.value &&
                typeof ogcResult.processResult.value === "object"
            ) {
                geojson = ogcResult.processResult.value as Record<string, unknown>;
            } else {
                return "Unbekanntes Ergebnisformat.";
            }
        }
        // Gepufferte Geometrien auf der Karte anzeigen
        clearRoute?.();
        if (drawRoute) {
            drawRoute(geojson);
            return "✅ Gepufferte Geometrien erfolgreich auf der Karte angezeigt";
        } else {
            return "⚠️ DrawRoute Funktion nicht verfügbar";
        }
        return "⚠️ Ungültiges Ergebnisformat für Buffer-Prozess";
    }
}
