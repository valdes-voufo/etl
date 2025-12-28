// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";

interface CustomNodeData {
    label: string;
    processId: string;
}

export const CustomProcessNode = memo(({ data, selected }: NodeProps<CustomNodeData>) => {
    return (
        <div
            style={{
                padding: "12px 16px",
                background: "white",
                minWidth: "180px",
                textAlign: "center",
                boxShadow: selected
                    ? "0 4px 12px rgba(49, 130, 206, 0.3)"
                    : "0 2px 8px rgba(0,0,0,0.1)",
                transition: "all 0.2s ease",
                cursor: "move",
                fontSize: "14px",
                fontWeight: "500",
                color: "#2D3748"
            }}
        >
            <Handle
                type="target"
                position={Position.Left}
                style={{
                    width: "12px",
                    height: "12px",
                    background: "#3182CE",
                    border: "2px solid white",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                }}
            />

            {data.label}

            <Handle
                type="source"
                position={Position.Right}
                style={{
                    width: "12px",
                    height: "12px",
                    background: "#3182CE",
                    border: "2px solid white",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                }}
            />
        </div>
    );
});

CustomProcessNode.displayName = "CustomProcessNode";
