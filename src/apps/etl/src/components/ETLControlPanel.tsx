// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import {
    Box,
    Button,
    Card,
    Heading,
    VStack,
    Text,
    Separator,
    Flex,
    HStack,
    Badge,
    Input
} from "@chakra-ui/react";
import { useState } from "react";

export function ETLControlPanel() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [processes, setProcesses] = useState<ProcessResult[]>([]);

    return (
        <Box h="100%" p={4} bg="bg.subtle" borderLeft="1px solid" borderColor="border.default">
            <VStack gap={4} align="stretch">
                {/* Header */}
                <Box>
                    <Heading size="lg" mb={2}>
                        ETL Control Panel
                    </Heading>
                    <Text color="fg.muted" fontSize="sm">
                        Configure and execute data processing operations
                    </Text>
                </Box>

                <Separator />

                {/* Data Input Section */}
                <Card.Root>
                    <Card.Header>
                        <Heading size="md">Data Input</Heading>
                    </Card.Header>
                    <Card.Body>
                        <VStack gap={3} align="stretch">
                            <Box>
                                <Text fontSize="sm" fontWeight="medium" mb={1}>
                                    Data Source
                                </Text>
                                <select
                                    defaultValue="geojson"
                                    style={{
                                        width: "100%",
                                        padding: "8px",
                                        borderRadius: "6px",
                                        border: "1px solid #e5e5e5"
                                    }}
                                >
                                    <option value="geojson">GeoJSON File</option>
                                    <option value="shapefile">Shapefile</option>
                                    <option value="csv">CSV File</option>
                                    <option value="database">Database</option>
                                </select>
                            </Box>
                            <Box>
                                <Text fontSize="sm" fontWeight="medium" mb={1}>
                                    File Path
                                </Text>
                                <Input placeholder="Enter file path or URL" />
                            </Box>
                        </VStack>
                    </Card.Body>
                </Card.Root>

                {/* Processing Actions */}
                <Card.Root>
                    <Card.Header>
                        <Heading size="md">Processing Actions</Heading>
                    </Card.Header>
                    <Card.Body>
                        <VStack gap={2} align="stretch">
                            <Button loading={isProcessing} variant="solid" size="sm">
                                Extract Data
                            </Button>
                            <Button loading={isProcessing} variant="outline" size="sm">
                                Transform Data
                            </Button>
                            <Button loading={isProcessing} variant="outline" size="sm">
                                Load to Map
                            </Button>
                        </VStack>
                    </Card.Body>
                </Card.Root>

                {/* Process History */}
                <Card.Root flex="1" minH="0">
                    <Card.Header>
                        <Flex justify="space-between" align="center">
                            <Heading size="md">Process History</Heading>
                            <Badge colorPalette="primary">{processes.length} processes</Badge>
                        </Flex>
                    </Card.Header>
                    <Card.Body overflow="auto">
                        <VStack gap={2} align="stretch">
                            {processes.length === 0 ? (
                                <Text color="fg.muted" fontSize="sm" textAlign="center" py={4}>
                                    No processes executed yet
                                </Text>
                            ) : (
                                processes.map((process) => (
                                    <Box
                                        key={process.id}
                                        p={3}
                                        bg="bg.canvas"
                                        borderRadius="md"
                                        border="1px solid"
                                        borderColor="border.subtle"
                                    >
                                        <HStack justify="space-between" mb={1}>
                                            <Text fontWeight="medium" fontSize="sm">
                                                {process.type}
                                            </Text>
                                            <Badge
                                                colorPalette={
                                                    process.status === "completed"
                                                        ? "success"
                                                        : "warning"
                                                }
                                                size="sm"
                                            >
                                                {process.status}
                                            </Badge>
                                        </HStack>
                                        <Text fontSize="xs" color="fg.muted" mb={1}>
                                            {process.description}
                                        </Text>
                                        <Text fontSize="xs" color="fg.subtle">
                                            {process.timestamp.toLocaleTimeString()}
                                        </Text>
                                    </Box>
                                ))
                            )}
                        </VStack>
                    </Card.Body>
                </Card.Root>
            </VStack>
        </Box>
    );
}

interface ProcessResult {
    id: number;
    type: string;
    status: "completed" | "processing" | "error";
    timestamp: Date;
    description: string;
}
