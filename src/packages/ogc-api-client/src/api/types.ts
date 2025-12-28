// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
/**
 * Job status according to OGC API Processes specification
 */
export enum JobStatus {
    ACCEPTED = "accepted",
    RUNNING = "running",
    SUCCESSFUL = "successful",
    FAILED = "failed",
    DISMISSED = "dismissed"
}

/**
 * Process description (metadata)
 */
export interface OgcProcess {
    id: string;
    title: string;
    description?: string;
    version?: string;
    keywords?: string[];
    metadata?: Array<{
        title?: string;
        role?: string;
        href: string;
    }>;
    inputs?: Record<string, JsonValue>;
    outputs?: Record<string, JsonValue>;
    outputTransmission?: string[];
    jobControlOptions?: string[];
    links?: Array<{
        href: string;
        rel: string;
        type?: string;
        title?: string;
    }>;
}

/**
 * Status of an asynchronous job
 */
export interface OgcJob {
    jobID: string;
    status: JobStatus;
    message?: string;
    progress?: number;
    created?: string;
    started?: string;
    finished?: string;
    updated?: string;
    processTitle?: string;
    processID?: string;
    links?: Array<{
        href: string;
        rel: string;
        type?: string;
        title?: string;
    }>;
}

/**
 * Input: arbitrary structure allowed (strings, objects, arrays, etc.)
 */
export interface OgcExecutionInput {
    [key: string]: JsonValue;
}

/**
 * Output: can contain multiple named outputs
 */
export interface OgcExecutionResult {
    processResult?: {
        mediaType: string;
        value: unknown;
    };
    jobID?: string;
    links?: Array<{
        href: string;
        rel: string;
        type?: string;
        title?: string;
    }>;
}

/**
 * Request body for process execution
 */
export interface OgcExecutionRequest {
    inputs: OgcExecutionInput;
    outputs?: Record<string, JsonValue>;
    response?: "document" | "raw";
    mode?: "sync" | "async";
    subscriber?: {
        successUri?: string;
        inProgressUri?: string;
        failedUri?: string;
    };
}

/**
 * Response for process list with pagination support
 */
export interface ProcessList {
    processes: OgcProcess[];
    links?: Array<{
        href: string;
        rel: string;
        type?: string;
        title?: string;
    }>;
}

/**
 * JSON-compatible value types
 */
export type JsonValue = string | number | boolean | null | JsonObject | JsonArray;

/**
 * JSON-compatible object
 */
export type JsonObject = { [key: string]: JsonValue };

/**
 * JSON-compatible array
 */
export type JsonArray = JsonValue[];
