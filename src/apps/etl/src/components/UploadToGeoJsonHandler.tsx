// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { ProcessResultHandler } from "./ProcessResultHandler";
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";

export class UploadToGeoJsonHandler implements ProcessResultHandler {
    async handleResult(
        result: OgcExecutionResult | Response,
        processId: string,
        drawRoute?: (geojson: unknown) => void,
        clearRoute?: () => void
    ): Promise<string> {
        console.log("Upload to GeoJSON Sync Result:", result);

        if ("processResult" in result && result.processResult) {
            const processResult = result.processResult as {
                href?: string;
                title?: string;
            };

            if (processResult.href) {
                // ZIP-Datei direkt herunterladen
                this.downloadFromUrl(processResult.href, "converted_data.zip");
                return "Konvertierte Daten als ZIP-Datei heruntergeladen\n\nDie ZIP-Datei enthält die konvertierten GeoJSON-Dateien.";
            }
        }

        return "Download-Link für konvertierte Daten nicht gefunden";
    }

    private downloadFromUrl(url: string, filename: string): void {
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.target = "_blank";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
