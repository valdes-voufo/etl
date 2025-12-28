// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React from "react";
import { GenericProcessRenderer } from "./GenericProcessRenderer";
import { PROCESS_INPUT_DEFINITIONS } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";

export function ProcessRenderer({
    formId,
    process,
    apiBaseUrl,
    setJobIds,
    onRequestHide,
    onRequestShow,
    formValues,
    setFormValues,
    onWorkflowNext
}: {
    formId: string;
    process: string;
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
    onRequestHide?: () => void;
    onRequestShow?: () => void;
    formValues: Record<string, unknown>;
    setFormValues: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
    onWorkflowNext: (nextProcessId: string[], nextProcessInputs: Record<string, unknown>) => void;
}) {
    const realProcessId = PROCESS_INPUT_DEFINITIONS[process]?.id ?? process;

    return (
        <GenericProcessRenderer
            processId={realProcessId}
            apiBaseUrl={apiBaseUrl}
            setJobIds={setJobIds}
            onRequestHide={onRequestHide}
            onRequestShow={onRequestShow}
            externalValues={formValues}
            setExternalValues={setFormValues}
            onWorkflowNext={onWorkflowNext}
            formId={formId}
        />
    );
}
