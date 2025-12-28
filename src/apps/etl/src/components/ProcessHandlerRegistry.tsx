// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { ProcessResultHandler } from "./ProcessResultHandler";
import { UploadToGeoJsonHandler } from "./UploadToGeoJsonHandler";
import { RoutingHandler } from "./RoutingHandler";
import { GeoJsonBufferHandler } from "./GeoJsonBufferHandler";
import { DownloadGenericHandler } from "./DownloadGenericHandler";
import { FileInputValue } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src/api/types";

export class ProcessHandlerRegistry {
    private static handlers: Map<string, ProcessResultHandler> = new Map([
        ["fme-etl-download_generic", new DownloadGenericHandler()],
        ["fme-etl-geojson_buffer", new GeoJsonBufferHandler()],
        ["fme-etl-routing_nrw", new RoutingHandler()],
        ["fme-etl-upload_to_geojson", new UploadToGeoJsonHandler()]
    ]);

    static getHandler(processId: string): ProcessResultHandler | undefined {
        return this.handlers.get(processId);
    }

    static registerHandler(processId: string, handler: ProcessResultHandler): void {
        this.handlers.set(processId, handler);
    }

    static async extractGeoJsonFromResult(result: OgcExecutionResult | Response): Promise<unknown> {
        if (result instanceof Response) {
            const blob = await result.blob();
            if (blob.size === 0) {
                return null;
            }
            const text = await blob.text();
            return JSON.parse(text);
        } else if ("processResult" in result && result.processResult) {
            const ogcResult = result as OgcExecutionResult;
            if (
                ogcResult.processResult?.value &&
                typeof ogcResult.processResult.value === "object"
            ) {
                return ogcResult.processResult.value;
            }
        }
        return null;
    }

    static async createFileInputFromGeoJson(
        geoJson: unknown,
        sourceProcessId: string
    ): Promise<FileInputValue> {
        const filename = `${sourceProcessId}_result.geojson`;
        const geoJsonString = JSON.stringify(geoJson, null, 2);
        const base64 = btoa(encodeURIComponent(geoJsonString));

        return {
            filename,
            content: base64
        };
    }

    static async createInputsForNextProcess(
        currentProcessId: string,
        result: OgcExecutionResult | Response
    ): Promise<Record<string, unknown>> {
        const geoJson = await this.extractGeoJsonFromResult(result);
        if (!geoJson) {
            return {}; // Keine Daten
        }

        const fileInput = await this.createFileInputFromGeoJson(geoJson, currentProcessId);

        return {
            INPUT_GEOJSON: fileInput
        };
    }
}
