// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { useState, useEffect } from "react";
import { useColorModeValue } from "./ColorMode";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa"; // You can use any other icon

export function RightSheet({
    open,
    onClose,
    title,
    width = 520,
    children
}: {
    open: boolean;
    onClose: () => void;
    title?: string;
    width?: number;
    children: React.ReactNode;
}) {
    const sheetBg = useColorModeValue("#FFFFFF", "#2A2D3A");
    const sheetBorder = useColorModeValue("#E5E7EB", "#4A5568");
    const headerBg = useColorModeValue("#FFFFFF", "#2A2D3A");
    const headerBorder = useColorModeValue("#E5E7EB", "#4A5568");
    const titleColor = useColorModeValue("#1A202C", "#E2E8F0");
    const arrowBg = useColorModeValue("rgba(255, 255, 255, 0.8)", "rgba(0, 0, 0, 0.8)");
    const arrowColor = useColorModeValue("#000", "#fff");

    const [isOpen, setIsOpen] = useState(open);

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        if (open) document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    const toggleSheet = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: "fixed",
                    inset: 0,
                    background: open ? "rgba(0,0,0,.35)" : "transparent",
                    transition: "background .2s",
                    pointerEvents: open ? "auto" : "none",
                    zIndex: 2000
                }}
            />
            {/* Sheet */}
            <aside
                role="dialog"
                aria-modal="true"
                style={{
                    position: "fixed",
                    top: 64, // Header height
                    right: 0,
                    bottom: 0,
                    width,
                    maxWidth: "95vw",
                    background: sheetBg,
                    borderLeft: `1px solid ${sheetBorder}`,
                    borderTopLeftRadius: 12,
                    boxShadow: "0 20px 60px rgba(0,0,0,.25)",
                    transform: isOpen ? "translateX(0)" : "translateX(100%)",
                    transition: "transform .25s ease",
                    zIndex: 2010,
                    display: "flex",
                    flexDirection: "column"
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        borderBottom: `1px solid ${headerBorder}`,
                        position: "sticky",
                        top: 0,
                        background: headerBg,
                        zIndex: 1
                    }}
                >
                    <div style={{ fontWeight: 700, color: titleColor }}>{title}</div>
                </div>

                <div style={{ padding: 14, overflow: "auto" }}>{children}</div>
            </aside>

            {/* Arrow Button */}
            <div
                onClick={toggleSheet}
                style={{
                    position: "fixed",
                    right: 10,
                    top: "40%",
                    transform: "translateY(-50%)",
                    zIndex: 2020,
                    cursor: "pointer",
                    backgroundColor: arrowBg,
                    padding: "8px",
                    borderRadius: "50%",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
                }}
            >
                {isOpen ? (
                    <FaArrowLeft size={24} color={arrowColor} /> // Dynamic color for the arrow
                ) : (
                    <FaArrowRight size={24} color={arrowColor} /> // Dynamic color for the arrow
                )}
            </div>
        </>
    );
}
