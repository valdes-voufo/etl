// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import type {
    ProcessList,
    OgcProcess,
    OgcExecutionInput,
    OgcExecutionResult,
    OgcJob,
    JsonValue
} from "./types";

export interface IOgcApi {
    getProcesses(): Promise<ProcessList>;
    getProcess(id: string): Promise<OgcProcess>;
    executeProcessSync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>,
        responseType?: "document" | "raw"
    ): Promise<OgcExecutionResult | Response>;
    executeProcessAsync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>
    ): Promise<OgcJob>;
    getJobStatus(jobId: string): Promise<OgcJob>;
    getJobResults(jobId: string): Promise<OgcExecutionResult>;
    deleteJob(jobId: string): Promise<void>;
}
