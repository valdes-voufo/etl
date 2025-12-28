// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OgcApiClient } from "./api/OgcApiClient";
import { OgcApiError, OgcNetworkError } from "./api/errors";
import { JobStatus } from "./api/types";

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("OgcApiClient", () => {
    const baseUrl = "https://api.example.org/ogc-api";
    let client: OgcApiClient;

    beforeEach(() => {
        client = new OgcApiClient(baseUrl);
        mockFetch.mockClear();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    describe("constructor", () => {
        it("should create client with normalized base URL", () => {
            const clientWithSlash = new OgcApiClient(`${baseUrl}/`);
            expect(clientWithSlash).toBeInstanceOf(OgcApiClient);
        });

        it("should accept custom headers", () => {
            const clientWithAuth = new OgcApiClient(baseUrl, {
                Authorization: "Bearer token123"
            });
            expect(clientWithAuth).toBeInstanceOf(OgcApiClient);
        });
    });

    describe("getProcesses", () => {
        it("should fetch processes successfully", async () => {
            const mockProcesses = {
                processes: [
                    { id: "process-1", title: "Buffer Process" },
                    { id: "process-2", title: "Intersection Process" }
                ]
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(200, mockProcesses));

            const result = await client.getProcesses();

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/processes`,
                expect.objectContaining({
                    method: "GET",
                    headers: expect.objectContaining({
                        "Content-Type": "application/json"
                    })
                })
            );
            expect(result).toEqual(mockProcesses);
        });

        it("should throw OgcApiError on API error", async () => {
            mockFetch.mockResolvedValueOnce(
                createMockResponse(500, { title: "Internal Server Error" })
            );

            await expect(client.getProcesses()).rejects.toThrow(OgcApiError);
        });
    });

    describe("getProcess", () => {
        it("should fetch process details", async () => {
            const mockProcess = {
                id: "buffer",
                title: "Buffer Process",
                description: "Creates a buffer around geometries"
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(200, mockProcess));

            const result = await client.getProcess("buffer");

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/processes/buffer`,
                expect.any(Object)
            );
            expect(result).toEqual(mockProcess);
        });

        it("should URL encode process ID", async () => {
            const processId = "process/with/slashes";
            mockFetch.mockResolvedValueOnce(createMockResponse(200, {}));

            await client.getProcess(processId);

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/processes/process%2Fwith%2Fslashes`,
                expect.any(Object)
            );
        });
    });

    describe("executeProcessSync", () => {
        it("should execute process with document response", async () => {
            const mockResult = {
                outputs: {
                    result: { value: "success" }
                }
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(200, mockResult));

            const inputs = { param1: "value1" };
            const result = await client.executeProcessSync("test-process", inputs);

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/processes/test-process/execution`,
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({
                        inputs,
                        outputs: {
                            processResult: { transmissionMode: "value" }
                        } as Record<string, { transmissionMode: string }>,
                        response: "document"
                    })
                })
            );
            expect(result).toEqual(mockResult);
        });

        it("should execute process with raw response", async () => {
            const mockResponse = createMockResponse(200, "raw data");
            mockFetch.mockResolvedValueOnce(mockResponse);

            const inputs = { param1: "value1" };
            const result = await client.executeProcessSync(
                "test-process",
                inputs,
                undefined,
                "raw"
            );

            expect(result).toBe(mockResponse);
        });
    });

    describe("executeProcessAsync", () => {
        it("should start async job", async () => {
            const mockJob = {
                jobID: "job-123",
                status: JobStatus.ACCEPTED
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(201, mockJob));

            const inputs = { largeData: "data" };
            const result = await client.executeProcessAsync("long-process", inputs);

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/processes/long-process/execution`,
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({
                        inputs,
                        response: "document"
                    })
                })
            );
            expect(result).toEqual(mockJob);
        });
    });

    describe("job management", () => {
        const jobId = "job-123";

        it("should get job status", async () => {
            const mockJob = {
                jobID: jobId,
                status: JobStatus.RUNNING,
                progress: 50
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(200, mockJob));

            const result = await client.getJobStatus(jobId);

            expect(mockFetch).toHaveBeenCalledWith(`${baseUrl}/jobs/${jobId}`, expect.any(Object));
            expect(result).toEqual(mockJob);
        });

        it("should get job results", async () => {
            const mockResults = {
                outputs: {
                    result: { value: "final result" }
                }
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(200, mockResults));

            const result = await client.getJobResults(jobId);

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/jobs/${jobId}/results`,
                expect.any(Object)
            );
            expect(result).toEqual(mockResults);
        });

        it("should delete job", async () => {
            mockFetch.mockResolvedValueOnce(createMockResponse(204));

            await client.deleteJob(jobId);

            expect(mockFetch).toHaveBeenCalledWith(
                `${baseUrl}/jobs/${jobId}`,
                expect.objectContaining({
                    method: "DELETE"
                })
            );
        });
    });

    describe("error handling", () => {
        it("should handle network errors", async () => {
            mockFetch.mockRejectedValueOnce(new Error("Network failure"));

            await expect(client.getProcesses()).rejects.toThrow(OgcNetworkError);
        });

        it("should extract error details from response", async () => {
            const errorResponse = {
                title: "Invalid input",
                detail: "The provided parameter 'radius' is invalid",
                status: 400
            };

            mockFetch.mockResolvedValueOnce(createMockResponse(400, errorResponse));

            try {
                await client.getProcesses();
                expect.fail("Should have thrown an error");
            } catch (error) {
                expect(error).toBeInstanceOf(OgcApiError);
                expect((error as OgcApiError).message).toBe("Invalid input");
                expect((error as OgcApiError).status).toBe(400);
            }
        });
    });
});

// Helper function to create mock responses
function createMockResponse(status: number, body?: any): Response {
    return {
        status,
        statusText: getStatusText(status),
        ok: status >= 200 && status < 300,
        headers: new Headers(),
        json: vi.fn().mockResolvedValue(body),
        text: vi.fn().mockResolvedValue(typeof body === "string" ? body : JSON.stringify(body)),
        blob: vi.fn().mockResolvedValue(new Blob([JSON.stringify(body)]))
    } as any;
}

function getStatusText(status: number): string {
    const statusTexts: Record<number, string> = {
        200: "OK",
        201: "Created",
        204: "No Content",
        400: "Bad Request",
        404: "Not Found",
        500: "Internal Server Error"
    };
    return statusTexts[status] || "Unknown";
}
