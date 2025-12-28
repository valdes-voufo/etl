// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useMap } from "react-use";
import { MAP_ID } from "../../services";
import { useColorModeValue } from "./ColorMode";
import { WorkflowBuilderDrawer } from "./WorkflowBuilder";

export function MapBound({ children }: { children: React.ReactNode }) {
    const map = useMap({ mapId: MAP_ID });
    if (!map) return null;
    return <>{children}</>;
}

export function SideRailMenu({
    children,
    apiBaseUrl,
    setJobIds
}: {
    children?: React.ReactNode;
    apiBaseUrl: string;
    setJobIds: React.Dispatch<React.SetStateAction<string[]>>;
}) {
    const [open, setOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const location = useLocation();
    const [isWorkflowBuilderOpen, setIsWorkflowBuilderOpen] = useState(false);

    const tabBg = useColorModeValue("#FFFFFF", "#2D3748");
    const tabBorder = useColorModeValue("#E2E8F0", "#4A5568");
    const tabIconColor = useColorModeValue("#38A169", "#9AE6B4");
    const overlayBg = useColorModeValue("rgba(0,0,0,.15)", "rgba(0,0,0,.4)");
    const panelBg = useColorModeValue("#FFFFFF", "#18181B");
    const panelBorder = useColorModeValue("#E2E8F0", "#4A5568");
    const titleColor = useColorModeValue("#1A202C", "#F7FAFC");
    const workflowButtonBg = useColorModeValue("#F7FAFC", "#4A5568");
    const workflowButtonColor = useColorModeValue("#2D3748", "#E2E8F0");

    useEffect(() => {
        if (location.pathname.endsWith("/processes")) setOpen(true);
    }, [location.pathname]);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        function onDocClick(e: MouseEvent) {
            if (!open) return;
            const t = e.target as Node;
            if (panelRef.current?.contains(t)) return;
        }
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onDocClick);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onDocClick);
        };
    }, [open]);

    return (
        <>
            {/* Edge Tab */}
            <button
                aria-label={open ? "Menü schließen" : "Menü öffnen"}
                onClick={() => setOpen((v) => !v)}
                style={{
                    position: "fixed",
                    left: 0,
                    top: 96,
                    zIndex: 1100,
                    width: 32,
                    height: 56,
                    display: "grid",
                    placeItems: "center",
                    border: `1px solid ${tabBorder}`,
                    borderLeft: "none",
                    borderTopRightRadius: 10,
                    borderBottomRightRadius: 10,
                    background: tabBg,
                    boxShadow: "0 6px 20px rgba(0,0,0,.12)",
                    cursor: "pointer"
                }}
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    style={{
                        transform: open ? "rotate(180deg)" : "none",
                        transition: "transform .2s"
                    }}
                >
                    <path
                        d="M9 6l6 6-6 6"
                        fill="none"
                        stroke={tabIconColor}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>

            {/* Overlay */}
            <div
                onClick={() => setOpen(false)}
                style={{
                    position: "fixed",
                    top: 0,
                    bottom: 0,
                    left: open ? 280 : 0,
                    right: 0,
                    background: open ? overlayBg : "transparent",
                    pointerEvents: open ? "auto" : "none",
                    transition: "background .2s",
                    zIndex: 1090
                }}
            />

            {/* Panel */}
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="menu-heading"
                style={{
                    position: "fixed",
                    top: 64,
                    bottom: 0,
                    left: 0,
                    width: 280,
                    maxWidth: "80vw",
                    transform: open ? "translateX(0)" : "translateX(-100%)",
                    transition: "transform .25s ease",
                    background: panelBg,
                    borderRight: `1px solid ${panelBorder}`,
                    boxShadow: open ? "0 8px 28px rgba(0,0,0,.18)" : "none",
                    zIndex: 1110,
                    display: "flex",
                    flexDirection: "column",
                    padding: 12,
                    gap: 8,
                    overflowY: "auto",
                    borderTopRightRadius: 12
                }}
            >
                <h2 id="menu-heading">Menu</h2>
                <h3
                    style={{
                        margin: "4px 8px 8px",
                        fontSize: 18,
                        fontWeight: 700,
                        color: titleColor
                    }}
                >
                    Menü
                </h3>

                {/* Navigation */}
                <NavItem to="" label="Start" onSelect={() => setOpen(false)} />

                <Divider />

                <button
                    onClick={() => setIsWorkflowBuilderOpen(true)}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "10px 12px",
                        borderRadius: 8,
                        background: workflowButtonBg,
                        color: workflowButtonColor,
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 500,
                        width: "100%",
                        transition: "background 0.15s"
                    }}
                >
                    Workflow Builder
                </button>

                {children}
            </div>

            <WorkflowBuilderDrawer
                apiBaseUrl={apiBaseUrl}
                setJobIds={setJobIds}
                isOpen={isWorkflowBuilderOpen}
                onClose={() => setIsWorkflowBuilderOpen(false)}
            />
        </>
    );
}

function NavItem({ to, label, onSelect }: { to: string; label: string; onSelect: () => void }) {
    const textColor = useColorModeValue("#2D3748", "#E2E8F0"); // gray.800 / gray.200
    const activeBg = useColorModeValue("#F7FAFC", "#4A5568"); // gray.100 / gray.600
    const hoverBg = useColorModeValue("#F9FAFB", "#2D3748");
    return (
        <NavLink
            to={to}
            onClick={onSelect}
            style={({ isActive }) => ({
                display: "block",
                padding: "10px 12px",
                borderRadius: 8,
                textDecoration: "none",
                color: textColor,
                fontWeight: 500,
                background: isActive ? activeBg : "transparent",
                transition: "background 0.15s"
            })}
        >
            {label}
        </NavLink>
    );
}

function Divider() {
    const dividerColor = useColorModeValue("#E2E8F0", "#4A5568"); // gray.200 / gray.600
    return <div style={{ borderTop: `1px solid ${dividerColor}`, margin: "6px 4px" }} />;
}
