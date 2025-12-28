// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { OgcApiError, OgcNetworkError } from "./errors";
import type { IOgcApi } from "./IOgcApi";

import type {
    OgcProcess,
    OgcJob,
    OgcExecutionInput,
    OgcExecutionResult,
    OgcExecutionRequest,
    ProcessList,
    JsonValue
} from "./types";

/**
 * Client for interacting with OGC API Processes service
 *
 * @example
 * ```typescript
 * const client = new OgcApiClient("https://api.example.org/ogc-api");
 * const processes = await client.getProcesses();
 * const result = await client.executeProcessSync("buffer", {
 *     geometry: { type: "Point", coordinates: [10, 50] },
 *     distance: 100
 * });
 * ```
 */
export class OgcApiClient implements IOgcApi {
    private readonly baseUrl: string;
    private readonly defaultHeaders: HeadersInit;

    /**
     * Creates a new OGC API Client
     *
     * @param baseUrl - The base URL of the OGC API Processes service
     * @param headers - Optional default headers (e.g., for authentication)
     */
    constructor(baseUrl: string, headers: HeadersInit = {}) {
        // Remove trailing slash
        this.baseUrl = baseUrl.replace(/\/$/, "");
        this.defaultHeaders = {
            "Content-Type": "application/json",
            ...headers
        };
    }

    /**
     * Fetches all available processes
     *
     * @returns List of processes with metadata
     * @throws {OgcApiError} When the API request fails
     * @throws {OgcNetworkError} When network issues occur
     */
    async getProcesses(): Promise<ProcessList> {
        const response = await this.fetchRaw(`${this.baseUrl}/processes`, {
            method: "GET"
        });
        return (await response.json()) as Promise<ProcessList>;
    }

    /**
     * Fetches detailed information about a specific process
     *
     * @param id - The process ID
     * @returns Process metadata
     * @throws {OgcApiError} When the process is not found or request fails
     */
    async getProcess(id: string): Promise<OgcProcess> {
        const response = await this.fetchRaw(
            `${this.baseUrl}/processes/${encodeURIComponent(id)}`,
            {
                method: "GET"
            }
        );
        return (await response.json()) as Promise<OgcProcess>;
    }

    /**
     * Executes a process synchronously
     *
     * @param id - The process ID
     * @param inputs - Input parameters for the process
     * @param outputs - Optional output configuration
     * @param responseType - "document" for JSON response, "raw" for direct data
     * @returns Execution result or Response object for raw data
     * @throws {OgcApiError} When execution fails
     */
    async executeProcessSync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>,
        responseType: "document" | "raw" = "document"
    ): Promise<OgcExecutionResult | Response> {
        const body: OgcExecutionRequest = {
            inputs,
            outputs:
                outputs ??
                ({
                    processResult: { transmissionMode: "value" }
                } as Record<string, { transmissionMode: string }>),
            response: responseType
        };
        console.log("➡️ Sending Request body:", JSON.stringify(body, null, 2));
        const response = await this.fetchRaw(
            `${this.baseUrl}/processes/${encodeURIComponent(id)}/execution`,
            {
                method: "POST",
                headers: {
                    Prefer: "sync-execute"
                },
                body: JSON.stringify(body)
            }
        );

        if (responseType === "raw") {
            return response;
        }

        return (await response.json()) as OgcExecutionResult;
    }

    /**
     * Starts an asynchronous process execution (Job)
     *
     * @param id - The process ID
     * @param inputs - Input parameters for the process
     * @param outputs - Optional output configuration
     * @param subscriber - Optional callback URLs for async job notifications
     * @returns Job information with jobID
     * @throws {OgcApiError} When job creation fails
     */
    async executeProcessAsync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>,
        subscriber?: {
            successUri?: string;
            inProgressUri?: string;
            failedUri?: string;
        }
    ): Promise<OgcJob> {
        const body: OgcExecutionRequest = {
            inputs,
            outputs,
            response: "document",
            subscriber
        };
        console.log("➡️ Sending Request body:", JSON.stringify(body, null, 2));
        const response = await this.fetchRaw(
            `${this.baseUrl}/processes/${encodeURIComponent(id)}/execution`,
            {
                method: "POST",
                headers: {
                    Prefer: "async-execute"
                },
                body: JSON.stringify(body)
            }
        );
        return (await response.json()) as Promise<OgcJob>;
    }

    /**
     * Fetches the status of a job
     *
     * @param jobId - The job ID
     * @returns Current job status and metadata
     * @throws {OgcApiError} When job is not found
     */
    async getJobStatus(jobId: string): Promise<OgcJob> {
        const response = await this.fetchRaw(`${this.baseUrl}/jobs/${encodeURIComponent(jobId)}`, {
            method: "GET"
        });
        return (await response.json()) as OgcJob;
    }

    /**
     * Fetches the results of a completed job
     *
     * @param jobId - The job ID
     * @returns Job execution results
     * @throws {OgcApiError} When job is not found or not completed
     */
    async getJobResults(jobId: string): Promise<OgcExecutionResult> {
        const response = await this.fetchRaw(
            `${this.baseUrl}/jobs/${encodeURIComponent(jobId)}/results`,
            {
                method: "GET"
            }
        );
        return (await response.json()) as Promise<OgcExecutionResult>;
    }

    /**
     * Deletes a job (dismisses it from the server)
     *
     * @param jobId - The job ID
     * @throws {OgcApiError} When deletion fails
     */
    async deleteJob(jobId: string): Promise<void> {
        await this.fetchRaw(`${this.baseUrl}/jobs/${encodeURIComponent(jobId)}`, {
            method: "DELETE"
        });
        // No content expected for successful deletion
    }

    /**
     * Internal fetch method for raw responses
     */
    private async fetchRaw(url: string, options: RequestInit = {}): Promise<Response> {
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...this.defaultHeaders,
                    ...options.headers
                }
            });

            if (!response.ok) {
                let errorMessage = `Request failed: ${response.statusText}`;

                try {
                    // Try to extract error details from response body
                    const errorData = (await response.json()) as
                        | { title?: string; detail?: string }
                        | undefined;
                    if (errorData?.title || errorData?.detail) {
                        errorMessage = errorData.title || errorData.detail || errorMessage;
                    }
                } catch {
                    // Ignore JSON parsing errors, use default message
                }
                // noinspection JSThrownExceptions
                throw new OgcApiError(errorMessage, response.status, response.statusText, url);
            }

            return response;
        } catch (error) {
            if (error instanceof OgcApiError) {
                throw error;
            }

            // Handle network errors
            throw new OgcNetworkError(
                `Network error: ${error instanceof Error ? error.message : String(error)}`,
                error
            );
        }
    }
}
