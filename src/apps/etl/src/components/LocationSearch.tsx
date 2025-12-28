// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import { Box, Input } from "@chakra-ui/react";
import { useColorModeValue } from "./ColorMode";

export function LocationSearch({
    placeholder = "Ortssuche",
    onSearch
}: {
    placeholder?: string;
    onSearch: (query: string) => void;
}) {
    const [value, setValue] = useState("");

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") onSearch(value.trim());
    };

    return (
        <Box position="relative" w="100%" maxW="400px">
            <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                bg={useColorModeValue("white", "gray.700")}
                color={useColorModeValue("gray.800", "white")}
                borderColor={useColorModeValue("gray.300", "gray.600")}
                _placeholder={{
                    color: useColorModeValue("gray.400", "gray.500")
                }}
                _hover={{
                    borderColor: useColorModeValue("gray.400", "gray.500")
                }}
                _focus={{
                    borderColor: useColorModeValue("green.500", "green.300"),
                    boxShadow: useColorModeValue(
                        "0 0 0 1px var(--chakra-colors-green-500)",
                        "0 0 0 1px var(--chakra-colors-green-300)"
                    )
                }}
                pr="2.5rem"
            />

            {/* Lupe rechts im Input */}
            <Box
                position="absolute"
                right="10px"
                top="50%"
                transform="translateY(-50%)"
                cursor="pointer"
                onClick={() => onSearch(value.trim())}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={useColorModeValue("#16a34a", "#86efac")}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="16.65" y1="16.65" x2="21" y2="21" />
                </svg>
            </Box>
        </Box>
    );
}
