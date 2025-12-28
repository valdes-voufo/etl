// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { ProcessResultHandler } from "./ProcessResultHandler";
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";

export class DownloadGenericHandler implements ProcessResultHandler {
    async handleResult(
        result: OgcExecutionResult | Response,
        processId: string,
        drawRoute?: (geojson: unknown) => void,
        clearRoute?: () => void
    ): Promise<string> {
        console.log("Download Generic Sync Result:", result);

        // Hier spezifische Logik für Download
        if ("processResult" in result && result.processResult) {
            const processResult = result.processResult as {
                href?: string;
                title?: string;
                transmissionMode?: string;
            };

            if (processResult.href) {
                // Download-Link automatisch öffnen
                this.startDownload(processResult.href, processResult.title);
                return `✅ Download gestartet: ${processResult.title || processResult.href}`;
            } else {
                return "⚠️ Download-Link nicht in der Antwort gefunden";
            }
        }

        return "⚠️ Ungültiges Ergebnisformat für Download-Prozess";
    }

    private startDownload(downloadUrl: string, title?: string): void {
        try {
            // Download in neuem Tab öffnen
            const downloadWindow = window.open(downloadUrl, "_blank");

            if (!downloadWindow) {
                // Fallback: Download über hidden link
                this.fallbackDownload(downloadUrl, title);
            }
        } catch (error) {
            console.error("Fehler beim Öffnen des Download-Links:", error);
            this.fallbackDownload(downloadUrl, title);
        }
    }

    private fallbackDownload(downloadUrl: string, title?: string): void {
        // Alternative Download-Methode
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.target = "_blank";
        link.download = title || "download";

        // Temporär zum DOM hinzufügen, klicken und entfernen
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
