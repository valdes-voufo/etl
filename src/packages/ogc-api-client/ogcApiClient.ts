// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
// Prozessbeschreibung (Metadaten)

import {
    JsonValue,
    OgcExecutionInput,
    OgcExecutionRequest,
    OgcExecutionResult,
    OgcJob,
    OgcProcess
} from "./src";

export class OgcApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        // Entfernt abschließenden Slash
        this.baseUrl = baseUrl.replace(/\/$/, "");
    }

    /** Liste aller Prozesse */
    async getProcesses(): Promise<OgcProcess[]> {
        const res = await fetch(`${this.baseUrl}/processes`);
        if (!res.ok) throw new Error(`GET /processes failed: ${res.statusText}`);
        const data = await res.json();
        return data.processes;
    }

    /** Detailinfos zu einem Prozess */
    async getProcess(id: string): Promise<OgcProcess> {
        const res = await fetch(`${this.baseUrl}/processes/${id}`);
        if (!res.ok) throw new Error(`GET /processes/${id} failed: ${res.statusText}`);
        return res.json();
    }

    /**
     * Führt einen Prozess synchron aus.
     * - mode: "sync"
     * - response: "document" → JSON mit Outputs
     * - response: "raw" → direkter Datensatz (z. B. GeoJSON, Text, PNG)
     */
    async executeProcessSync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>,
        responseType: "document" | "raw" = "document"
    ): Promise<OgcExecutionResult | unknown> {
        const body: OgcExecutionRequest = {
            inputs,
            outputs,
            mode: "sync",
            response: responseType
        };

        const res = await fetch(`${this.baseUrl}/processes/${id}/execution`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error(`POST /processes/${id}/execution failed: ${res.statusText}`);

        // Bei "raw" kann das Ergebnis beliebiger Datentyp sein (GeoJSON, Text, etc.)
        return res.json();
    }

    /**
     * Startet einen Prozess asynchron (Job)
     * - mode: "async"
     * - response: "document"
     */
    async executeProcessAsync(
        id: string,
        inputs: OgcExecutionInput,
        outputs?: Record<string, JsonValue>
    ): Promise<OgcJob> {
        const body: OgcExecutionRequest = {
            inputs,
            outputs,
            mode: "async",
            response: "document"
        };

        const res = await fetch(`${this.baseUrl}/processes/${id}/jobs`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error(`POST /processes/${id}/jobs failed: ${res.statusText}`);

        return res.json();
    }

    /**  Fragt Status eines Jobs ab */
    async getJobStatus(jobId: string): Promise<OgcJob> {
        const res = await fetch(`${this.baseUrl}/jobs/${jobId}`);
        if (!res.ok) throw new Error(`GET /jobs/${jobId} failed`);
        return res.json();
    }

    /**  Fragt Ergebnisse eines Jobs ab */
    async getJobResults(jobId: string): Promise<OgcExecutionResult> {
        const res = await fetch(`${this.baseUrl}/jobs/${jobId}/results`);
        if (!res.ok) throw new Error(`GET /jobs/${jobId}/results failed`);
        return res.json();
    }
}
