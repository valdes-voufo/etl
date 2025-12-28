// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { useState, useEffect, useCallback, useRef } from "react";
import {
    Box,
    Text,
    Badge,
    VStack,
    HStack,
    Button,
    Heading,
    Flex,
    Separator,
    Spinner
} from "@chakra-ui/react";
import { OgcApiClient } from "@open-pioneer/ogc-api-client/src/api/OgcApiClient";

import { useColorModeValue } from "./ColorMode";

import { OgcJob, JobStatus, OgcExecutionResult } from "@open-pioneer/ogc-api-client/src/api/types";
import { IOgcApi } from "@open-pioneer/ogc-api-client/src/api/IOgcApi";
import { ProcessHandlerRegistry } from "./ProcessHandlerRegistry";
import { useDrawRoute } from "./mapUtils";

const formatProcessName = (processID?: string) => {
    if (!processID) return "Unbekannter Prozess";
    return processID
        .replace(/^fme-etl-/i, "")
        .replace(/_/g, " ")
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

interface JobBarProps {
    apiBaseUrl: string;
    jobIds?: string[];
    pollingInterval?: number;
}

export function JobBar({ apiBaseUrl, jobIds = [], pollingInterval = 3000 }: JobBarProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [jobs, setJobs] = useState<OgcJob[]>([]);
    const [completedJobs, setCompletedJobs] = useState<OgcJob[]>([]);
    const [hideJobIds, setHideJobIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const drawerBg = useColorModeValue("#FFFFFF", "#2A2D3A");
    const drawerBorder = useColorModeValue("#E5E7EB", "#4A5568"); // gray.200 / gray.600
    const headingColor = useColorModeValue("#1A202C", "#E2E8F0"); // gray.900 / gray.200
    const textColor = useColorModeValue("#475569", "#CBD5E0"); // gray.600 / gray.300
    const textMuted = useColorModeValue("#64748B", "#94A3B8"); // gray.500 / gray.400
    const jobCardBg = useColorModeValue("#F8FAFC", "#3D4451"); // gray.50 / gris-violet clair
    const jobCardBorder = useColorModeValue("#E2E8F0", "#4A5568"); // gray.200 / gray.600
    const progressBg = useColorModeValue("#E2E8F0", "#4A5568"); // gray.200 / gray.600
    const progressBar = useColorModeValue("#3B82F6", "#60A5FA"); // blue.500 / blue.400
    const overlayBg = useColorModeValue("rgba(0,0,0,.4)", "rgba(0,0,0,.6)");

    const successButtonBg = useColorModeValue("#F0FDF4", "#166534"); // green.50 / green.800
    const successButtonColor = useColorModeValue("#166534", "#86EFAC"); // green.800 / green.300
    const successButtonHover = useColorModeValue("#DCFCE7", "#14532D"); // green.100 / green.900

    const dangerButtonBg = useColorModeValue("#FEF2F2", "#7F1D1D"); // red.50 / red.900
    const dangerButtonColor = useColorModeValue("#991B1B", "#FCA5A5"); // red.800 / red.300
    const dangerButtonHover = useColorModeValue("#FEE2E2", "#991B1B");

    const completedJobsRef = useRef<OgcJob[]>([]);
    const fetchingRef = useRef(false);
    const { drawRoute, clearRoute } = useDrawRoute();

    useEffect(() => {
        completedJobsRef.current = completedJobs;
    }, [completedJobs]);

    const fetchJobs = useCallback(async () => {
        if (jobIds.length === 0 || fetchingRef.current) return;

        fetchingRef.current = true;
        setIsLoading(true);

        try {
            const client: IOgcApi = new OgcApiClient(apiBaseUrl);

            const finishedById = new Map(completedJobsRef.current.map((j) => [j.jobID, j]));
            const fetchedJobs: OgcJob[] = [];

            for (const jobId of jobIds) {
                let job = finishedById.get(jobId);
                if (!job) {
                    job = await client.getJobStatus(jobId);
                    if (job.status === JobStatus.SUCCESSFUL) {
                        finishedById.set(job.jobID, job);
                    }
                }
                if (job) fetchedJobs.push(job);
            }

            const nextCompleted = Array.from(finishedById.values());
            setJobs(fetchedJobs);
            setCompletedJobs(nextCompleted);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
            fetchingRef.current = false;
        }
    }, [jobIds, apiBaseUrl]);

    useEffect(() => {
        if (jobIds.length === 0) return;

        fetchJobs();
        const id = setInterval(fetchJobs, pollingInterval);
        return () => clearInterval(id);
    }, [fetchJobs, pollingInterval, jobIds.length]);

    const getStatus = (ogcStatus: JobStatus): "running" | "completed" | "failed" => {
        switch (ogcStatus) {
            case JobStatus.RUNNING:
            case JobStatus.ACCEPTED:
                return "running";
            case JobStatus.SUCCESSFUL:
                return "completed";
            case JobStatus.FAILED:
            case JobStatus.DISMISSED:
                return "failed";
            default:
                return "running";
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case "running":
                return "Läuft";
            case "completed":
                return "Abgeschlossen";
            case "failed":
                return "Fehlgeschlagen";
            default:
                return status;
        }
    };

    const getStatusColorPalette = (status: string) => {
        switch (status) {
            case "running":
                return "yellow";
            case "completed":
                return "green";
            case "failed":
                return "red";
            default:
                return "gray";
        }
    };

    const running = jobs
        .filter((j) => !hideJobIds.includes(j.jobID))
        .filter((j) => getStatus(j.status) === "running").length;
    const completed = jobs
        .filter((j) => !hideJobIds.includes(j.jobID))
        .filter((j) => getStatus(j.status) === "completed").length;
    const failed = jobs
        .filter((j) => !hideJobIds.includes(j.jobID))
        .filter((j) => getStatus(j.status) === "failed").length;

    const handleDeleteJob = async (jobId: string) => {
        try {
            console.log("Deleting job:", jobId);
            const client = new OgcApiClient(apiBaseUrl);
            setHideJobIds((prev) => [...prev, jobId]);

            await client.deleteJob(jobId);
        } catch (error) {
            console.error("Fehler beim Löschen des Jobs:", error);
        }
    };

    const handleCompletedJob = async (jobId: string, processID: string | undefined) => {
        try {
            if (!processID) return "Unbekannter Prozess";

            console.log("getting job-results :", jobId);
            const client = new OgcApiClient(apiBaseUrl);
            const handler = ProcessHandlerRegistry.getHandler(processID);
            const results = await client.getJobResults(jobId);
            console.log(results);
            if (handler) {
                const message = await handler.handleResult(
                    results as OgcExecutionResult | Response,
                    processID,
                    drawRoute,
                    clearRoute
                );
                console.log(message);
            }
        } catch (error) {
            console.error("Fehler beim Abrufen der Job-Results:", error);
        }
    };

    const formatTime = (dateString?: string) => {
        if (!dateString) return undefined;
        return new Date(dateString).toLocaleTimeString("de-DE");
    };

    return (
        <>
            <HStack
                gap={3}
                cursor={jobIds.length > 0 ? "pointer" : "default"}
                onClick={() => jobIds.length > 0 && setIsOpen(true)}
                _hover={jobIds.length > 0 ? { opacity: 0.8 } : {}}
                transition="opacity 0.2s"
            >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                    Jobs:
                </Text>
                {isLoading && <Spinner size="xs" />}

                {jobIds.length === 0 ? (
                    <Badge colorPalette="gray" size="sm">
                        0 aktiv
                    </Badge>
                ) : (
                    <>
                        {running > 0 && (
                            <Badge colorPalette="yellow" size="sm">
                                {running} läuft
                            </Badge>
                        )}
                        {completed > 0 && (
                            <Badge colorPalette="green" size="sm">
                                {completed} abgeschlossen
                            </Badge>
                        )}
                        {failed > 0 && (
                            <Badge colorPalette="red" size="sm">
                                {failed} fehlgeschlagen
                            </Badge>
                        )}
                        {running === 0 && completed === 0 && failed === 0 && (
                            <Badge colorPalette="gray" size="sm">
                                0 aktiv
                            </Badge>
                        )}
                    </>
                )}
            </HStack>

            {/* Overlay */}
            {isOpen && (
                <Box
                    position="fixed"
                    top={0}
                    left={0}
                    right={0}
                    bottom={0}
                    bg={overlayBg}
                    zIndex={999}
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Drawer */}
            <Box
                position="fixed"
                bottom={0}
                left="50%"
                transform={isOpen ? "translate(-50%, 0)" : "translate(-50%, 100%)"}
                transition="transform 0.3s ease-out"
                bg={drawerBg}
                borderTopRadius="xl"
                boxShadow="0 -4px 12px rgba(0, 0, 0, 0.15)"
                zIndex={1000}
                maxW="900px"
                w="full"
            >
                <Flex
                    justify="space-between"
                    align="center"
                    p={4}
                    borderBottom="1px solid"
                    borderColor={drawerBorder}
                >
                    <Heading size="md" color={headingColor}>
                        ETL Prozessübersicht
                    </Heading>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsOpen(false)}
                        fontSize="xl"
                        color={textColor}
                    >
                        ✕
                    </Button>
                </Flex>

                <Box p={4} maxH="400px" overflow="auto">
                    {isLoading && jobs.length === 0 ? (
                        <Flex justify="center" align="center" py={8}>
                            <Spinner size="lg" />
                            <Text ml={3}>Jobs werden geladen...</Text>
                        </Flex>
                    ) : jobs.length === 0 ? (
                        <Flex direction="column" align="center" py={8} gap={2}>
                            <Text fontSize="sm" color={textColor}>
                                Keine aktiven Jobs gefunden.
                            </Text>
                            <Text fontSize="xs" color={textMuted}>
                                Jobs erscheinen hier, sobald ein Prozess gestartet wird.
                            </Text>
                        </Flex>
                    ) : (
                        <VStack gap={3} align="stretch">
                            {jobs
                                .filter((job) => !hideJobIds.includes(job.jobID))
                                .map((job) => {
                                    const status = getStatus(job.status);
                                    return (
                                        <Box
                                            key={job.jobID}
                                            p={3}
                                            bg={jobCardBg}
                                            borderRadius="md"
                                            border="1px solid"
                                            borderColor={jobCardBorder}
                                            _hover={{ boxShadow: "md" }}
                                            transition="box-shadow 0.2s"
                                        >
                                            <Flex justify="space-between" align="start">
                                                <Box flex="1">
                                                    <HStack justify="space-between" mb={2}>
                                                        <Text
                                                            fontWeight="medium"
                                                            fontSize="sm"
                                                            color={headingColor}
                                                        >
                                                            {formatProcessName(job.processID)}
                                                        </Text>
                                                        <Badge
                                                            colorPalette={getStatusColorPalette(
                                                                status
                                                            )}
                                                            size="sm"
                                                        >
                                                            {getStatusLabel(status)}
                                                        </Badge>
                                                    </HStack>

                                                    {job.message && (
                                                        <Text
                                                            fontSize="xs"
                                                            color={textMuted}
                                                            mb={2}
                                                        >
                                                            {job.message}
                                                        </Text>
                                                    )}

                                                    {job.progress !== undefined &&
                                                        status === "running" && (
                                                            <Box mb={2}>
                                                                <Flex
                                                                    justify="space-between"
                                                                    fontSize="xs"
                                                                    mb={1}
                                                                    color={textColor}
                                                                >
                                                                    <Text>Fortschritt</Text>
                                                                    <Text fontWeight="medium">
                                                                        {job.progress}%
                                                                    </Text>
                                                                </Flex>
                                                                <Box
                                                                    h="4px"
                                                                    bg={progressBg}
                                                                    borderRadius="full"
                                                                    overflow="hidden"
                                                                >
                                                                    <Box
                                                                        h="full"
                                                                        bg={progressBar}
                                                                        w={`${job.progress}%`}
                                                                        transition="width 0.3s"
                                                                    />
                                                                </Box>
                                                            </Box>
                                                        )}

                                                    <HStack gap={4} fontSize="xs" color={textMuted}>
                                                        {job.created && (
                                                            <Text>
                                                                Start: {formatTime(job.created)}
                                                            </Text>
                                                        )}
                                                        {job.finished && (
                                                            <Text>
                                                                Ende: {formatTime(job.finished)}
                                                            </Text>
                                                        )}
                                                        <Text
                                                            ml="auto"
                                                            fontFamily="mono"
                                                            fontSize="2xs"
                                                        >
                                                            {job.jobID}
                                                        </Text>
                                                    </HStack>
                                                </Box>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        gap: "8px",
                                                        marginLeft: "16px"
                                                    }}
                                                >
                                                    {status === "completed" && (
                                                        <Button
                                                            size="xs"
                                                            variant="ghost"
                                                            colorPalette="green"
                                                            onClick={() =>
                                                                handleCompletedJob(
                                                                    job.jobID,
                                                                    job.processID
                                                                )
                                                            }
                                                            bg={successButtonBg}
                                                            color={successButtonColor}
                                                            _hover={{
                                                                bg: successButtonHover,
                                                                transform: "translateY(-1px)"
                                                            }}
                                                            transition="all 0.2s"
                                                            fontWeight="500"
                                                        >
                                                            Ergebnisse abrufen
                                                        </Button>
                                                    )}

                                                    {status !== "running" && (
                                                        <Button
                                                            size="xs"
                                                            variant="ghost"
                                                            colorPalette="red"
                                                            onClick={() =>
                                                                handleDeleteJob(job.jobID)
                                                            }
                                                            bg={dangerButtonBg}
                                                            color={dangerButtonColor}
                                                            _hover={{ bg: dangerButtonHover }}
                                                        >
                                                            Job entfernen
                                                        </Button>
                                                    )}
                                                </div>
                                            </Flex>
                                        </Box>
                                    );
                                })}
                        </VStack>
                    )}
                </Box>

                <Separator />

                <Flex justify="space-between" align="center" p={3}>
                    <Text fontSize="xs" color={textMuted}>
                        Aktualisiert alle {pollingInterval / 1000}s
                    </Text>
                    <Button colorPalette="blue" size="sm" onClick={() => setIsOpen(false)}>
                        Schließen
                    </Button>
                </Flex>
            </Box>
        </>
    );
}
