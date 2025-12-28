// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { OgcApiClient } from "./api/OgcApiClient";
import { OgcApiError, OgcNetworkError } from "./api/errors";
import { JobStatus, OgcExecutionResult, OgcJob } from "./api/types";

/**
 * Small helper to delay between async job polls
 */
function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
    const username = "semesteraufgabe";
    const password = "optetl";
    const token = Buffer.from(`${username}:${password}`).toString("base64");
    const baseUrl = "https://semesteraufgabe.conterra.de";
    const client = new OgcApiClient(baseUrl, {
        Authorization: `Basic ${token}`
    });

    console.log("✅ Connecting to:", baseUrl);

    try {
        // --- 1 Get available processes ---
        console.log("\n📡 Fetching available processes...");
        const list = await client.getProcesses();
        console.log(`Found ${list.processes.length} processes:`);

        for (const p of list.processes) {
            console.log(` - ${p.id}: ${p.title}`);
        }
        const processId =
            list.processes.find((p) => p.id === "fme-etl-geojson_buffer")?.id ??
            list.processes.at(0)?.id;

        if (!processId) {
            throw new Error("Kein passender Prozess gefunden (Liste leer?).");
        }

        console.log(`\n⚙️  Testing process: ${processId}`);

        // --- 2 Get process metadata ---
        const process = await client.getProcess(processId);
        console.log(`Process "${process.id}" loaded.`);
        if (process.description) console.log(`Description: ${process.description}`);

        // --- 3 Execute process synchronously ---
        console.log("\nExecuting process synchronously...");
        const syncResult = await client.executeProcessSync(
            processId,
            {
                BUFFER_DISTANCE: 10,
                INPUT_GEOJSON: "string"
            },
            {
                processResult: { transmissionMode: "value" }
            },
            "raw"
        );

        console.log("Sync execution result:");
        console.dir(syncResult, { depth: 4 });
        // --- 4 Execute process asynchronously ---
        console.log("\nExecuting process asynchronously...");

        const asyncResponse = await client.executeProcessAsync(
            processId,
            {
                BUFFER_DISTANCE: 10,
                INPUT_GEOJSON: "string"
            },
            {
                processResult: { transmissionMode: "value" }
            }
        );

        const isOgcJob = (obj: unknown): obj is OgcJob =>
            typeof obj === "object" && obj !== null && "jobID" in obj && "status" in obj;

        if (isOgcJob(asyncResponse)) {
            const asyncJob = asyncResponse;
            console.log(`Job created: ${asyncJob.jobID}, status: ${asyncJob.status}`);

            // Poll until job finishes or timeout
            let jobStatus = asyncJob.status;
            let elapsed = 0;
            while (jobStatus !== JobStatus.SUCCESSFUL && elapsed < 30000) {
                await delay(3000);
                elapsed += 3000;
                const status = await client.getJobStatus(asyncJob.jobID);
                jobStatus = status.status;
                console.log(`Job status after ${elapsed / 1000}s: ${jobStatus}`);
                if (jobStatus === JobStatus.FAILED) {
                    throw new Error("Job failed on server");
                }
            }

            if (jobStatus === JobStatus.SUCCESSFUL) {
                console.log("Job completed successfully, fetching results...");
                const results = await client.getJobResults(asyncJob.jobID);
                console.dir(results, { depth: 4 });
            } else {
                console.warn("Job did not complete within timeout.");
            }

            // --- 5 Clean up the job ---
            try {
                await client.deleteJob(asyncJob.jobID);
                console.log("Job deleted successfully.");
            } catch {
                console.warn("Could not delete job.");
            }

            // --- Fertig ---
            console.log("\nAll tests completed successfully!");
        }
    } catch (error) {
        if (error instanceof OgcApiError) {
            console.error(`OGC API Error [${error.status}]: ${error.message}`);
        } else if (error instanceof OgcNetworkError) {
            console.error(`Network Error: ${error.message}`);
        } else {
            console.error("Unexpected error:", error);
        }
    }
}

main().catch((err) => {
    console.error("Unhandled error:", err);
    process.exit(1);
});
