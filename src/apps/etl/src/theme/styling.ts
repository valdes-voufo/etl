// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { createSystem, defaultConfig, mergeConfigs } from "@chakra-ui/react";
import { config as defaultTrailsConfig } from "@open-pioneer/base-theme";
import { defineConfig } from "@chakra-ui/react";

// Modern minimalistic theme configuration
export const config = defineConfig({
    globalCss: {
        html: {
            colorPalette: "neutral",
            fontFamily: "Inter, system-ui, sans-serif"
        }
    },
    theme: {
        tokens: {
            fonts: {
                heading: { value: "Inter, system-ui, sans-serif" },
                body: { value: "Inter, system-ui, sans-serif" },
                mono: { value: "JetBrains Mono, Consolas, monospace" }
            },
            fontSizes: {
                xs: { value: "0.75rem" },
                sm: { value: "0.875rem" },
                md: { value: "1rem" },
                lg: { value: "1.125rem" },
                xl: { value: "1.25rem" },
                "2xl": { value: "1.5rem" },
                "3xl": { value: "1.875rem" },
                "4xl": { value: "2.25rem" }
            },
            fontWeights: {
                normal: { value: "400" },
                medium: { value: "500" },
                semibold: { value: "600" },
                bold: { value: "700" }
            },
            lineHeights: {
                tight: { value: "1.25" },
                normal: { value: "1.5" },
                relaxed: { value: "1.75" }
            },
            letterSpacings: {
                tight: { value: "-0.025em" },
                normal: { value: "0" },
                wide: { value: "0.025em" }
            },
            radii: {
                sm: { value: "0.375rem" },
                md: { value: "0.5rem" },
                lg: { value: "0.75rem" },
                xl: { value: "1rem" }
            },
            spacing: {
                0.5: { value: "0.125rem" },
                1: { value: "0.25rem" },
                2: { value: "0.5rem" },
                3: { value: "0.75rem" },
                4: { value: "1rem" },
                5: { value: "1.25rem" },
                6: { value: "1.5rem" },
                8: { value: "2rem" },
                10: { value: "2.5rem" },
                12: { value: "3rem" },
                16: { value: "4rem" },
                20: { value: "5rem" }
            },
            colors: {
                // Neutral grayscale palette
                neutral: {
                    50: { value: "#fafafa" },
                    100: { value: "#f5f5f5" },
                    200: { value: "#e5e5e5" },
                    300: { value: "#d4d4d4" },
                    400: { value: "#a3a3a3" },
                    500: { value: "#737373" },
                    600: { value: "#525252" },
                    700: { value: "#404040" },
                    800: { value: "#262626" },
                    900: { value: "#171717" },
                    950: { value: "#0a0a0a" }
                },
                // Primary accent color - modern blue
                primary: {
                    50: { value: "#eff6ff" },
                    100: { value: "#dbeafe" },
                    200: { value: "#bfdbfe" },
                    300: { value: "#93c5fd" },
                    400: { value: "#60a5fa" },
                    500: { value: "#3b82f6" },
                    600: { value: "#2563eb" },
                    700: { value: "#1d4ed8" },
                    800: { value: "#1e40af" },
                    900: { value: "#1e3a8a" },
                    950: { value: "#172554" }
                },
                // Success green
                success: {
                    50: { value: "#f0fdf4" },
                    500: { value: "#22c55e" },
                    600: { value: "#16a34a" }
                },
                // Warning amber
                warning: {
                    50: { value: "#fffbeb" },
                    500: { value: "#f59e0b" },
                    600: { value: "#d97706" }
                },
                // Error red
                error: {
                    50: { value: "#fef2f2" },
                    500: { value: "#ef4444" },
                    600: { value: "#dc2626" }
                }
            }
        },
        semanticTokens: {
            colors: {
                bg: {
                    canvas: {
                        value: { base: "white", _dark: "neutral.950" }
                    },
                    default: {
                        value: { base: "neutral.50", _dark: "neutral.900" }
                    },
                    subtle: {
                        value: { base: "neutral.100", _dark: "neutral.800" }
                    },
                    muted: {
                        value: { base: "neutral.200", _dark: "neutral.700" }
                    }
                },

                fg: {
                    default: {
                        value: { base: "neutral.900", _dark: "white" }
                    },
                    muted: {
                        value: { base: "neutral.600", _dark: "neutral.400" }
                    },
                    subtle: {
                        value: { base: "neutral.500", _dark: "neutral.500" }
                    },
                    inverted: {
                        value: { base: "white", _dark: "neutral.900" }
                    }
                },

                border: {
                    default: {
                        value: { base: "neutral.200", _dark: "neutral.700" }
                    },
                    subtle: {
                        value: { base: "neutral.100", _dark: "neutral.800" }
                    },
                    emphasized: {
                        value: { base: "neutral.300", _dark: "neutral.600" }
                    }
                },

                primary: {
                    solid: {
                        value: { base: "primary.600", _dark: "primary.500" }
                    },
                    contrast: {
                        value: "white"
                    },
                    fg: {
                        value: { base: "primary.600", _dark: "primary.400" }
                    },
                    muted: {
                        value: { base: "primary.100", _dark: "primary.900" }
                    },
                    subtle: {
                        value: { base: "primary.50", _dark: "primary.950" }
                    },
                    emphasized: {
                        value: { base: "primary.700", _dark: "primary.600" }
                    },
                    focusRing: {
                        value: { base: "primary.500", _dark: "primary.400" }
                    }
                }
            }
        },

        recipes: {
            button: {
                base: {
                    fontWeight: "medium",
                    borderRadius: "md",
                    transition: "all 0.2s ease-in-out",
                    _focusVisible: {
                        outline: "2px solid",
                        outlineColor: "primary.focusRing",
                        outlineOffset: "2px"
                    }
                },
                variants: {
                    variant: {
                        solid: {
                            bg: "primary.solid",
                            color: "primary.contrast",
                            _hover: {
                                bg: "primary.emphasized",
                                transform: "translateY(-1px)",
                                shadow: "sm"
                            },
                            _active: {
                                transform: "translateY(0)",
                                shadow: "none"
                            }
                        },
                        outline: {
                            border: "1px solid",
                            borderColor: "border.default",
                            bg: "transparent",
                            color: "fg.default",
                            _hover: {
                                bg: "bg.subtle",
                                borderColor: "border.emphasized"
                            }
                        },
                        ghost: {
                            bg: "transparent",
                            color: "fg.default",
                            _hover: {
                                bg: "bg.subtle"
                            }
                        }
                    },
                    size: {
                        sm: {
                            h: "8",
                            px: "3",
                            fontSize: "sm"
                        },
                        md: {
                            h: "10",
                            px: "4",
                            fontSize: "md"
                        },
                        lg: {
                            h: "12",
                            px: "6",
                            fontSize: "lg"
                        }
                    }
                }
            },
            input: {
                base: {
                    borderRadius: "md",
                    border: "1px solid",
                    borderColor: "border.default",
                    bg: "bg.canvas",
                    px: "3",
                    py: "2",
                    fontSize: "md",
                    transition: "all 0.2s ease-in-out",
                    _focus: {
                        borderColor: "primary.solid",
                        shadow: "0 0 0 1px {colors.primary.solid}"
                    },
                    _hover: {
                        borderColor: "border.emphasized"
                    }
                }
            }
        },
        slotRecipes: {}
    }
});
export default createSystem(defaultConfig, config);
