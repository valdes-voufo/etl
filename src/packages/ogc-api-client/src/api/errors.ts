// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
/**
 * Custom error class for OGC API errors
 */
export class OgcApiError extends Error {
    constructor(
        message: string,
        public status?: number,
        public statusText?: string,
        public url?: string
    ) {
        super(message);
        this.name = "OgcApiError";

        // Maintains proper stack trace for where our error was thrown
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, OgcApiError);
        }
    }
}

/**
 * Error for network-related issues
 */
export class OgcNetworkError extends Error {
    constructor(
        message: string,
        public originalError?: unknown
    ) {
        super(message);
        this.name = "OgcNetworkError";
    }
}
