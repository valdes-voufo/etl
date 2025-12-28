// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { Container, Flex } from "@chakra-ui/react";
import { MapApp } from "../components/map";
import { ETLControlPanel } from "../components/ETLControlPanel";

export function AppUI() {
    return (
        <Container className="container" maxW="100vw" p={0} m={0} h="100vh" overflow="hidden">
            <Flex h="100%">
                {/* Map Section - Left Side */}
                <MapApp />
            </Flex>
        </Container>
    );
}
