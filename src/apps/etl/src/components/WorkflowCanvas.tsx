// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React, { useState, useRef, MouseEvent, DragEvent, useEffect } from "react";
import { PROCESS_INPUT_DEFINITIONS } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { useColorModeValue } from "./ColorMode";

import { ProcessRenderer } from "./ProcessRenderer";

type NodeStatus = "idle" | "ready" | "running" | "executed";

interface WorkflowNode {
    id: string;
    x: number;
    y: number;
    label: string;
    processId: string;
    nexProcesses: string[];

    // Execution
    status: NodeStatus;
    // Inputs for ProcessRenderer
    inputs: Record<string, unknown>;
}

interface Connection {
    from: string;
    to: string;
}

interface WorkflowCanvasProps {
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export function WorkflowCanvas({ apiBaseUrl, setJobIds }: WorkflowCanvasProps) {
    const WORKFLOW_NODES_STORAGE_KEY = "workflow:nodes";
    const WORKFLOW_CONNECTIONS_STORAGE_KEY = "workflow:connections";

    const [nodes, setNodes] = useState<WorkflowNode[]>(() => {
        const saved = localStorage.getItem(WORKFLOW_NODES_STORAGE_KEY);
        if (!saved) return [];
        try {
            return JSON.parse(saved) as WorkflowNode[];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        console.log("nodes", nodes);
    }, [nodes]);

    useEffect(() => {
        localStorage.setItem(WORKFLOW_NODES_STORAGE_KEY, JSON.stringify(nodes));
    }, [nodes]);
    const [connections, setConnections] = useState<Connection[]>(() => {
        const saved = localStorage.getItem(WORKFLOW_CONNECTIONS_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem(WORKFLOW_CONNECTIONS_STORAGE_KEY, JSON.stringify(connections));
    }, [connections]);

    const [draggingNode, setDraggingNode] = useState<string | null>(null);
    const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
    const activeNode = nodes.find((n) => n.id === activeNodeId) ?? null;

    const ignoreNextNodeOpenRef = useRef(false);

    const mouseDownRef = useRef<{ x: number; y: number; nodeId: string | null } | null>(null);
    const DRAG_THRESHOLD_PX = 4;

    const canvasBg = useColorModeValue("#F7FAFC", "#1A202C");
    const gridColor = useColorModeValue("#E2E8F0", "#2D3748");
    const nodeBg = useColorModeValue("#FFFFFF", "#2D3748");
    const nodeBorder = useColorModeValue("#CBD5E0", "#4A5568");
    const nodeText = useColorModeValue("#2D3748", "#E2E8F0");
    const handleBg = useColorModeValue("#3182CE", "#63B3ED");
    const handleConnecting = useColorModeValue("#48BB78", "#68D391");
    const connectionStroke = useColorModeValue("#3182CE", "#63B3ED");
    const emptyTextColor = useColorModeValue("#718096", "#A0AEC0");
    const counterBg = useColorModeValue("#FFFFFF", "#2D3748");
    const counterText = useColorModeValue("#2D3748", "#E2E8F0");
    const counterShadow = useColorModeValue(
        "0 2px 8px rgba(0,0,0,0.1)",
        "0 2px 8px rgba(0,0,0,0.3)"
    );
    const resetBtnBg = useColorModeValue("#E53E3E", "#FC8181");
    const resetBtnHoverBg = useColorModeValue("#C53030", "#F56565");

    const handleReset = () => {
        setNodes([]);
        setConnections([]);
        setConnectingFrom(null);
        localStorage.removeItem(WORKFLOW_NODES_STORAGE_KEY);
        localStorage.removeItem(WORKFLOW_CONNECTIONS_STORAGE_KEY);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const processId = e.dataTransfer.getData("application/reactflow");
        if (!processId || !canvasRef.current) return;

        const processDef = PROCESS_INPUT_DEFINITIONS[processId];
        if (!processDef) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const newNode: WorkflowNode = {
            id: `node-${Date.now()}`,
            x: e.clientX - rect.left - 90,
            y: e.clientY - rect.top - 30,
            label: processDef.label || processDef.id || "Process",
            processId: processDef.id,
            nexProcesses: [],
            status: "idle",
            inputs: {}
        };
        setNodes([...nodes, newNode]);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleNodeMouseDown = (nodeId: string, e: MouseEvent) => {
        e.stopPropagation();
        mouseDownRef.current = { x: e.clientX, y: e.clientY, nodeId };
        setDraggingNode(nodeId);
    };

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        if (draggingNode && canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            setNodes(
                nodes.map((node) =>
                    node.id === draggingNode
                        ? { ...node, x: e.clientX - rect.left - 90, y: e.clientY - rect.top - 30 }
                        : node
                )
            );
        }
    };

    const handleMouseUp = (e: MouseEvent<HTMLDivElement>) => {
        if (ignoreNextNodeOpenRef.current) {
            ignoreNextNodeOpenRef.current = false;
            mouseDownRef.current = null;
            setDraggingNode(null);
            return;
        }

        if (mouseDownRef.current?.nodeId) {
            const dx = Math.abs(e.clientX - mouseDownRef.current.x);
            const dy = Math.abs(e.clientY - mouseDownRef.current.y);
            const wasClick = dx <= DRAG_THRESHOLD_PX && dy <= DRAG_THRESHOLD_PX;

            if (wasClick) {
                setActiveNodeId(mouseDownRef.current.nodeId);
            }
        }

        mouseDownRef.current = null;
        setDraggingNode(null);
    };

    const handleConnectClick = (nodeId: string, e: MouseEvent) => {
        e.stopPropagation();
        if (!connectingFrom) {
            setConnectingFrom(nodeId);
        } else if (connectingFrom !== nodeId) {
            const exists = connections.some((c) => c.from === connectingFrom && c.to === nodeId);
            if (!exists) {
                setConnections([...connections, { from: connectingFrom, to: nodeId }]);
            }
            setNodes((prev) =>
                prev.map((n) =>
                    n.id === connectingFrom
                        ? { ...n, nexProcesses: [...n.nexProcesses, nodeId] }
                        : n
                )
            );
            setConnectingFrom(null);
        }
    };

    const renderConnections = () => {
        return connections.map((conn, i) => {
            const fromNode = nodes.find((n) => n.id === conn.from);
            const toNode = nodes.find((n) => n.id === conn.to);
            if (!fromNode || !toNode) return null;

            const x1 = fromNode.x + 180;
            const y1 = fromNode.y + 30;
            const x2 = toNode.x;
            const y2 = toNode.y + 30;

            const midX = (x1 + x2) / 2;
            const path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;

            return (
                <g key={i}>
                    <path d={path} stroke={connectionStroke} strokeWidth="2" fill="none" />
                    <polygon
                        points={`${x2 - 8},${y2 - 5} ${x2},${y2} ${x2 - 8},${y2 + 5}`}
                        fill={connectionStroke}
                    />
                </g>
            );
        });
    };

    const updateActiveNodeLabel = (label: string) => {
        if (!activeNode) return;
        setNodes((prev) => prev.map((n) => (n.id === activeNode.id ? { ...n, label } : n)));
    };

    const setActiveNodeFormValues = (
        values:
            | Record<string, unknown>
            | ((prev: Record<string, unknown>) => Record<string, unknown>)
    ) => {
        if (!activeNodeId) return;

        setNodes((prev) =>
            prev.map((n) => {
                if (n.id !== activeNodeId) return n;
                const nextInputs = typeof values === "function" ? values(n.inputs) : values;
                return { ...n, inputs: nextInputs };
            })
        );
    };

    return (
        <div
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                background: canvasBg,
                backgroundImage: `radial-gradient(circle, ${gridColor} 1px, transparent 1px)`,
                backgroundSize: "20px 20px"
            }}
            onMouseDown={() => setActiveNodeId(null)}
        >
            <svg
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none"
                }}
            >
                {renderConnections()}
            </svg>

            {nodes.map((node) => (
                <div
                    key={node.id}
                    onMouseDown={(e) => handleNodeMouseDown(node.id, e)}
                    style={{
                        position: "absolute",
                        left: node.x,
                        top: node.y,
                        width: "180px",
                        padding: "12px 16px",
                        background: nodeBg,
                        border: `2px solid ${nodeBorder}`,
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        cursor: draggingNode === node.id ? "grabbing" : "grab",
                        userSelect: "none",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: nodeText,
                        textAlign: "center",
                        transition: "box-shadow 0.2s"
                    }}
                >
                    <div
                        onMouseDown={(e) => {
                            e.stopPropagation();
                            ignoreNextNodeOpenRef.current = true;
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleConnectClick(node.id, e);
                        }}
                        style={{
                            position: "absolute",
                            left: "-8px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: "16px",
                            height: "16px",
                            borderRadius: "50%",
                            background: connectingFrom === node.id ? handleConnecting : handleBg,
                            border: "3px solid white",
                            cursor: "crosshair",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                            transition: "all 0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-50%) scale(1.3)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(-50%) scale(1)";
                        }}
                    />

                    {node.label}

                    <div
                        onMouseDown={(e) => {
                            e.stopPropagation();
                            ignoreNextNodeOpenRef.current = true;
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleConnectClick(node.id, e);
                        }}
                        style={{
                            position: "absolute",
                            right: "-8px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: "16px",
                            height: "16px",
                            borderRadius: "50%",
                            background: connectingFrom === node.id ? handleConnecting : handleBg,
                            border: "3px solid white",
                            cursor: "crosshair",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                            transition: "all 0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-50%) scale(1.3)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(-50%) scale(1)";
                        }}
                    />
                </div>
            ))}

            {/*  node form modal */}
            {activeNode && (
                <div
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "500px",
                        background: nodeBg,
                        border: `1px solid ${nodeBorder}`,
                        borderRadius: "10px",
                        padding: "14px",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                        zIndex: 1000
                    }}
                >
                    <ProcessRenderer
                        formId={activeNode.id}
                        process={activeNode.processId}
                        apiBaseUrl={apiBaseUrl}
                        setJobIds={setJobIds}
                        formValues={activeNode.inputs}
                        setFormValues={setActiveNodeFormValues}
                        onWorkflowNext={(id, inputs) => {}}
                    />

                    {/* Actions */}
                    <div
                        style={{
                            marginTop: "12px",
                            textAlign: "right"
                        }}
                    >
                        <button
                            onClick={() => setActiveNodeId(null)}
                            style={{
                                background: "transparent",
                                border: "none",
                                fontSize: "12px",
                                cursor: "pointer",
                                opacity: 0.7
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {nodes.length === 0 && (
                <div
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center",
                        color: emptyTextColor,
                        fontSize: "16px"
                    }}
                >
                    <div>Ziehen Sie einen Prozess aus der Seitenleiste hierher</div>
                </div>
            )}

            {nodes.length > 0 && (
                <div
                    style={{
                        position: "absolute",
                        top: "16px",
                        right: "16px",
                        display: "flex",
                        gap: "12px",
                        alignItems: "center"
                    }}
                >
                    <div
                        style={{
                            background: counterBg,
                            padding: "8px 16px",
                            borderRadius: "8px",
                            boxShadow: counterShadow,
                            fontSize: "14px",
                            color: counterText
                        }}
                    >
                        {nodes.length} Knoten · {connections.length} Verbindung
                        {connections.length !== 1 ? "en" : ""}
                    </div>

                    <button
                        onClick={handleReset}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = resetBtnHoverBg;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = resetBtnBg;
                        }}
                        style={{
                            background: resetBtnBg,
                            color: "white",
                            border: "none",
                            padding: "8px 16px",
                            borderRadius: "8px",
                            fontSize: "14px",
                            fontWeight: "500",
                            cursor: "pointer",
                            boxShadow: counterShadow,
                            transition: "all 0.2s"
                        }}
                    >
                        Zurücksetzen
                    </button>
                </div>
            )}
        </div>
    );
}
