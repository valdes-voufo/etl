// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { OgcExecutionResult } from "@open-pioneer/ogc-api-client/src";

export interface ProcessResultHandler {
    handleResult(
        result: OgcExecutionResult | Response,
        processId: string,
        drawRoute?: (geojson: unknown) => void,
        clearRoute?: () => void,
        inputs?: Record<string, unknown>
    ): Promise<string>;
}
