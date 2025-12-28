// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import * as React from "react";
import { NativeSelect as ChakraNativeSelect } from "@chakra-ui/react";
import { useColorModeValue } from "../ColorMode";

type FieldProp = "name" | "value" | "onChange" | "defaultValue";

export interface EnumSelectProps
    extends Omit<ChakraNativeSelect.RootProps, FieldProp>,
        Pick<ChakraNativeSelect.FieldProps, FieldProp> {
    items: Array<{ label: string; value: string; disabled?: boolean }>;
}

export const EnumSelect = React.forwardRef<HTMLSelectElement, EnumSelectProps>(
    function EnumSelect(props, ref) {
        const { items, name, value, defaultValue, onChange, children, ...rest } = props;

        const selectStyles = {
            backgroundColor: useColorModeValue("#FFFFFF", "#374151"),
            color: useColorModeValue("#1A202C", "#E2E8F0")
        };
        const optionBg = useColorModeValue("#FFFFFF", "#374151");
        const optionColor = useColorModeValue("#1A202C", "#E2E8F0");

        return (
            <ChakraNativeSelect.Root {...rest}>
                <ChakraNativeSelect.Field
                    ref={ref}
                    name={name}
                    value={value}
                    defaultValue={defaultValue}
                    onChange={onChange}
                    style={selectStyles}
                >
                    {children}
                    {items.map((item) => (
                        <option
                            key={item.value}
                            value={item.value}
                            disabled={item.disabled}
                            style={{
                                backgroundColor: optionBg,
                                color: optionColor
                            }}
                        >
                            {item.label}
                        </option>
                    ))}
                </ChakraNativeSelect.Field>

                {/* Chevron icon etc. */}
                <ChakraNativeSelect.Indicator />
            </ChakraNativeSelect.Root>
        );
    }
);
