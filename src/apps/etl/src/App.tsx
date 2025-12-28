// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { useState } from "react";
import { Box, Flex, Heading } from "@chakra-ui/react";
import { AppUI } from "./pages/start";
import { LocationSearch } from "./components/LocationSearch";
import { SideRailMenu } from "./components/SideRailMenu";
import { JobBar } from "./components/JobBar";
import { ProcessControls } from "./components/ProcessControls";
import { RightSheet } from "./components/RightSheet";
import { ProcessRenderer } from "./components/ProcessRenderer";

import { DefaultMapProvider } from "@open-pioneer/map";
import { MAP_ID } from "../services";
import { ColorModeProvider, ColorModeButton, useColorModeValue } from "./components/ColorMode";
import { PROCESS_INPUT_DEFINITIONS } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { MapInteractionProvider } from "./context/MapInteractionContext";

const handleSearch = (query: string) => {
    return;
};

function Layout() {
    const [jobIds, setJobIds] = useState<string[]>([]);
    const [formValues, setFormValues] = useState<Record<string, unknown>>({});

    const apiBaseUrl = "/ogc";
    const [selectedProcess, setSelectedProcess] = useState<string>("");
    const [sheetOpen, setSheetOpen] = useState(false);

    const handleProcessSelect = (processId: string) => {
        setSelectedProcess(processId);
        setFormValues({});
        if (processId) setSheetOpen(true);
    };

    const handleHideSheet = () => setSheetOpen(false);
    const handleShowSheet = () => setSheetOpen(true);

    return (
        <Box
            minH="100vh"
            display="flex"
            flexDirection="column"
            bg={useColorModeValue("gray.50", "gray.900")}
        >
            {/* Header */}
            <Box
                as="header"
                position="fixed"
                top={0}
                left={0}
                right={0}
                zIndex={1000}
                borderBottom="1px solid"
                borderColor={useColorModeValue("gray.200", "gray.600")}
                px={5}
                py={3}
                bg={useColorModeValue("gray.100", "gray.700")} // klappt
                color={useColorModeValue("gray.800", "white")}
                //bg="bg.canvas"
                boxShadow="sm"
            >
                <Flex align="center" justify="space-between">
                    <Heading size="2xl" color={useColorModeValue("gray.900", "white")}>
                        ETL
                    </Heading>
                    <Flex align="center" gap={4}>
                        <Box width="300px">
                            <LocationSearch onSearch={handleSearch} />
                        </Box>
                        <ColorModeButton />
                    </Flex>
                </Flex>
            </Box>

            {/* Spacer */}
            <Box height="64px" />

            {/* Map Provider */}
            <DefaultMapProvider mapId={MAP_ID}>
                <SideRailMenu apiBaseUrl={apiBaseUrl} setJobIds={setJobIds}>
                    <Box p={2} display="flex" flexDirection="column" gap={4}>
                        <Box as="section">
                            <Heading
                                size="sm"
                                mb={2}
                                color={useColorModeValue("gray.800", "gray.100")}
                            >
                                Prozesse
                            </Heading>
                            <ProcessControls
                                apiBaseUrl={apiBaseUrl}
                                setJobIds={setJobIds}
                                onSelectProcess={handleProcessSelect}
                            />
                        </Box>
                    </Box>
                </SideRailMenu>

                <Box as="main" flex={1} display="flex" flexDirection="column" overflow="hidden">
                    <Outlet context={{ jobIds, setJobIds, apiBaseUrl }} />
                </Box>

                <RightSheet
                    open={sheetOpen}
                    onClose={() => setSheetOpen(false)}
                    title={PROCESS_INPUT_DEFINITIONS[selectedProcess]?.label ?? "Prozesse"}
                    width={640}
                >
                    {selectedProcess && (
                        <ProcessRenderer
                            formId={Date.now().toString()}
                            process={selectedProcess}
                            apiBaseUrl={apiBaseUrl}
                            setJobIds={setJobIds}
                            onRequestHide={() => setSheetOpen(false)}
                            onRequestShow={() => setSheetOpen(true)}
                            formValues={formValues}
                            setFormValues={setFormValues}
                            onWorkflowNext={(id, inputs) => {}}
                        />
                    )}
                </RightSheet>
            </DefaultMapProvider>

            {/* Footer */}
            <Box
                as="footer"
                borderTop="1px solid"
                borderColor={useColorModeValue("gray.200", "gray.600")}
                bg={useColorModeValue("white", "gray.800")}
                p={4}
                fontSize="sm"
                color={useColorModeValue("gray.600", "gray.300")}
                position="fixed"
                bottom={0}
                left={0}
                right={0}
            >
                <Flex justify="space-between" align="center">
                    <Box color={useColorModeValue("gray.600", "gray.300")}>© 2025 OPT.ETL</Box>
                    <JobBar apiBaseUrl={apiBaseUrl} jobIds={jobIds} pollingInterval={5000} />
                </Flex>
            </Box>
        </Box>
    );
}

export default function App() {
    return (
        <ColorModeProvider>
            <MapInteractionProvider>
                <BrowserRouter basename="/sites/etl">
                    <Routes>
                        <Route element={<Layout />}>
                            <Route index element={<AppUI />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </MapInteractionProvider>
        </ColorModeProvider>
    );
}
