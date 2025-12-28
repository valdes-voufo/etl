// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { ProcessResultHandler } from "./ProcessResultHandler";
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";

export class RoutingHandler implements ProcessResultHandler {
    async handleResult(
        result: Response | OgcExecutionResult,
        processId: string,
        drawRoute?: (geojson: unknown, mode?: string) => void,
        clearRoute?: () => void,
        inputs?: Record<string, unknown>
    ): Promise<string> {
        console.log("test: Routing Sync Result:", result);
        const mode = inputs?.MODE;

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

        console.log(geojson);
        // Route auf der Karte zeichnen
        clearRoute?.();
        if (drawRoute) {
            drawRoute(geojson, mode as string);
            return "✅ Route erfolgreich auf der Karte angezeigt";
        } else {
            return "DrawRoute Funktion nicht verfügbar";
        }
    }
}
