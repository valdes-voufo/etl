// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { useColorModeValue } from "./ColorMode";
import { PROCESS_INPUT_DEFINITIONS } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { WorkflowCanvas } from "./WorkflowCanvas";
import { ReactFlowProvider } from "reactflow";
import React from "react";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export function WorkflowBuilderDrawer({ isOpen, onClose, apiBaseUrl, setJobIds }: Props) {
    const drawerBg = useColorModeValue("#FFFFFF", "#1A202C");
    const sidebarBg = useColorModeValue("#F7FAFC", "#2A2D3A");
    const headerBg = useColorModeValue("#FFFFFF", "#2D3748");
    const borderColor = useColorModeValue("#E2E8F0", "#4A5568");
    const titleColor = useColorModeValue("#718096", "#E2E8F0");
    const closeButtonColor = useColorModeValue("#718096", "#E2E8F0");
    const closeButtonHoverBg = useColorModeValue("#F7FAFC", "#4A5568");
    const cardBg = useColorModeValue("#FFFFFF", "#2D3748");
    const cardBorder = useColorModeValue("#E2E8F0", "#4A5568");
    const cardText = useColorModeValue("#1A202C", "#E2E8F0");
    const cardDescText = useColorModeValue("#718096", "#A0AEC0");

    const processes = Object.values(PROCESS_INPUT_DEFINITIONS);

    if (!isOpen) return null;

    return (
        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: drawerBg,
                zIndex: 9999,
                display: "flex",
                flexDirection: "column"
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px",
                    borderBottom: `1px solid ${borderColor}`,
                    background: headerBg
                }}
            >
                <h2 style={{ color: titleColor, fontSize: "18px", fontWeight: "600" }}>
                    Workflow Builder
                </h2>

                <button
                    onClick={onClose}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = closeButtonHoverBg;
                        e.currentTarget.style.borderRadius = "4px";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                    }}
                    style={{
                        background: "transparent",
                        border: "none",
                        fontSize: "24px",
                        cursor: "pointer",
                        padding: "8px",
                        color: closeButtonColor,
                        transition: "all 0.2s"
                    }}
                    aria-label="Schließen"
                >
                    ×
                </button>
            </div>

            <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
                <div
                    style={{
                        width: "300px",
                        background: sidebarBg,
                        borderRight: `1px solid ${borderColor}`,
                        padding: "16px",
                        overflowY: "auto"
                    }}
                >
                    <h3
                        style={{
                            color: titleColor,
                            fontSize: "16px",
                            fontWeight: "600",
                            marginBottom: "16px"
                        }}
                    >
                        Prozesse
                    </h3>

                    {processes.map((process) => (
                        <div
                            key={process.id}
                            draggable
                            onDragStart={(event) => {
                                event.dataTransfer.setData("application/reactflow", process.id);
                                event.dataTransfer.effectAllowed = "move";
                            }}
                            style={{
                                padding: "14px",
                                background: cardBg,
                                border: `2px solid ${cardBorder}`,
                                borderRadius: "8px",
                                marginBottom: "12px",
                                cursor: "grab",
                                transition: "all 0.2s"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "scale(1.02)";
                                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "scale(1)";
                                e.currentTarget.style.boxShadow = "none";
                            }}
                        >
                            <div
                                style={{
                                    fontWeight: "600",
                                    fontSize: "15px",
                                    color: cardText,
                                    marginBottom: "8px"
                                }}
                            >
                                {process.label}
                            </div>
                            <div
                                style={{
                                    fontSize: "13px",
                                    color: cardDescText,
                                    lineHeight: "1.5"
                                }}
                            >
                                {process.description?.substring(0, 120)}
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ flex: 1, position: "relative" }}>
                    <ReactFlowProvider>
                        <WorkflowCanvas apiBaseUrl={apiBaseUrl} setJobIds={setJobIds} />
                    </ReactFlowProvider>
                </div>
            </div>
        </div>
    );
}
