// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Input, Textarea } from "@chakra-ui/react";
import { InputType } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { EnumSelect } from "./enum-select";
import { DateValue, ValueType } from "./etlinput";

export interface InputHandlerContext {
    value: ValueType | undefined;
    onUpdate: (newValue: ValueType) => void;
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    min?: number;
    max?: number;
    options?: { label: string; value: string }[];
    disabled?: boolean;
    styles: {
        input: React.CSSProperties;
        checkbox: React.CSSProperties;
    };
}

export interface InputHandler {
    render(context: InputHandlerContext): React.ReactNode;
}

export class TextHandler implements InputHandler {
    constructor(private type: InputType.Text | InputType.Email = InputType.Text) {}

    render({ value, onUpdate, onBlur, placeholder, styles }: InputHandlerContext) {
        return (
            <Input
                onBlur={onBlur}
                type={this.type === InputType.Email ? "email" : "text"}
                value={(value as string) || ""}
                onChange={(e) => onUpdate(e.target.value)}
                placeholder={placeholder}
                style={styles.input}
            />
        );
    }
}

export class NumberHandler implements InputHandler {
    render({ value, onUpdate, onBlur, min, max, placeholder, styles }: InputHandlerContext) {
        return (
            <Input
                onBlur={onBlur}
                type="number"
                value={value as number}
                onChange={(e) => onUpdate(e.target.value)}
                min={min}
                max={max}
                placeholder={placeholder}
                style={styles.input}
            />
        );
    }
}

export class DateHandler implements InputHandler {
    render({ value, onUpdate, onBlur, styles }: InputHandlerContext) {
        const dateValue = (value as DateValue) || {};

        const updateDate = (part: keyof DateValue, val: string) => {
            const numVal = parseInt(val, 10);
            const newValue = {
                ...dateValue,
                [part]: isNaN(numVal) ? undefined : numVal
            } as DateValue;
            onUpdate(newValue);
        };

        return (
            <div className="date-input">
                <Input
                    max={31}
                    min={1}
                    id="day"
                    onBlur={onBlur}
                    type="number"
                    value={dateValue.day || ""}
                    onChange={(e) => updateDate("day", e.target.value)}
                    placeholder={"TT"}
                    style={styles.input}
                />
                <Input
                    max={12}
                    min={1}
                    id="month"
                    onBlur={onBlur}
                    type="number"
                    value={dateValue.month || ""}
                    onChange={(e) => updateDate("month", e.target.value)}
                    placeholder={"MM"}
                    // Using Input from Chakra for consistency, applying styles if needed or default
                />
                <Input
                    max={5000}
                    min={1800}
                    id="year"
                    onBlur={onBlur}
                    type="number"
                    value={dateValue.year || ""}
                    onChange={(e) => updateDate("year", e.target.value)}
                    placeholder={"JJJJ"}
                />
            </div>
        );
    }
}

export class GeoJsonHandler implements InputHandler {
    render({ value, onUpdate, onBlur, placeholder, styles }: InputHandlerContext) {
        return (
            <Textarea
                onBlur={onBlur}
                value={(value as string) || ""}
                onChange={(e) => onUpdate(e.target.value)}
                placeholder={placeholder}
                style={styles.input}
            />
        );
    }
}

export class FileHandler implements InputHandler {
    constructor(private multi: boolean) {}

    render({ onBlur, onFileChange, placeholder, styles }: InputHandlerContext) {
        return (
            <Input
                onBlur={onBlur}
                type="file"
                multiple={this.multi}
                onChange={(e) => {
                    onFileChange && onFileChange(e);
                }}
                placeholder={placeholder}
                style={styles.input}
            />
        );
    }
}

export class EnumHandler implements InputHandler {
    render({ value, onUpdate, options }: InputHandlerContext) {
        return (
            <EnumSelect
                value={value as string}
                onChange={(e) => {
                    const selectedValue = (e.target as HTMLSelectElement).value;
                    onUpdate(selectedValue);
                }}
                items={options || []}
            />
        );
    }
}

export class CheckboxHandler implements InputHandler {
    render({ value, onUpdate, onBlur, styles }: InputHandlerContext) {
        // Check if value is boolean true or string "1"
        const isChecked = value === true || value === "1";
        return (
            <div className="checkbox-container">
                <Input
                    className="checkbox"
                    onBlur={onBlur}
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => onUpdate(e.target.checked ? "1" : "0")}
                    style={styles.checkbox}
                />
            </div>
        );
    }
}

export class MultiLineTextHandler implements InputHandler {
    render({ value, onUpdate, onBlur, placeholder, styles }: InputHandlerContext) {
        return (
            <Textarea
                onBlur={onBlur}
                value={(value as string) || ""}
                onChange={(e) => onUpdate(e.target.value)}
                placeholder={placeholder}
                style={styles.input}
            />
        );
    }
}
