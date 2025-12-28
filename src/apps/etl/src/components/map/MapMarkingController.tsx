// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Button, Icon, Portal, Tooltip } from "@chakra-ui/react";
import { useMapInteraction } from "../../context/MapInteractionContext";

export function MapMarkingController() {
    const { mode, startMarkingMode, stopInteraction, clearMarkedPoints } = useMapInteraction();

    const isMarking = mode.type === "MARKING";

    const handleToggle = () => {
        if (isMarking) {
            stopInteraction();
        } else {
            startMarkingMode();
        }
    };
    const toggleLabel = isMarking ? "Markiermodus beenden" : "Punkte markieren";
    const deleteLabel = "Alle Punkte löschen";

    const commonButtonProps = {
        width: "40px",
        height: "40px",
        borderRadius: "0",
        bg: "white",
        color: "gray.600",
        boxShadow: "none",
        textShadow: "none",
        border: "none",
        borderTop: "1px solid",
        borderColor: "gray.200",
        // outline: "none",
        p: 0,
        minWidth: "40px",
        _focus: {
            boxShadow: "none",
            //outline: "none",
            bg: "gray.50"
        },
        _focusVisible: {
            boxShadow: "none"
            // outline: "none"
        },
        _hover: {
            bg: "gray.50",
            color: "gray.900",
            boxShadow: "none"
        },
        _active: {
            bg: "gray.100",
            boxShadow: "0 0 0 3px #1a73e8"
        }
    };

    return (
        <>
            {/* 1. Der Haupt-Button */}
            <Tooltip.Root openDelay={0} closeDelay={0} positioning={{ placement: "bottom" }}>
                <Tooltip.Trigger asChild>
                    <Button
                        {...commonButtonProps}
                        onClick={handleToggle}
                        aria-label={toggleLabel}
                        bg={isMarking ? "green.50" : "white"}
                        color={isMarking ? "green.600" : "gray.600"}
                        _hover={{
                            bg: isMarking ? "green.100" : "gray.50"
                        }}
                    >
                        <span aria-hidden="true">{isMarking ? <CheckIcon /> : <PenIcon />}</span>
                    </Button>
                </Tooltip.Trigger>

                <Portal>
                    <Tooltip.Positioner>
                        <Tooltip.Content zIndex={99999}>{toggleLabel}</Tooltip.Content>
                    </Tooltip.Positioner>
                </Portal>
            </Tooltip.Root>

            {/* Der Löschen-Button */}
            {isMarking && (
                <Tooltip.Root openDelay={0} closeDelay={0} positioning={{ placement: "bottom" }}>
                    <Tooltip.Trigger asChild>
                        <Button
                            {...commonButtonProps}
                            onClick={clearMarkedPoints}
                            aria-label={deleteLabel}
                            color="red.500"
                            _hover={{
                                bg: "red.50",
                                color: "red.600"
                            }}
                        >
                            <span aria-hidden="true">
                                <TrashIcon />
                            </span>
                        </Button>
                    </Tooltip.Trigger>

                    <Portal>
                        <Tooltip.Positioner>
                            <Tooltip.Content zIndex={99999}>{deleteLabel}</Tooltip.Content>
                        </Tooltip.Positioner>
                    </Portal>
                </Tooltip.Root>
            )}
        </>
    );
}

function PenIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ display: "block" }}
        >
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ display: "block" }}
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
}

function TrashIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ display: "block" }}
        >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
    );
}
