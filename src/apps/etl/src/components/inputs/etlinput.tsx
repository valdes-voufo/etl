// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import React, { ChangeEvent, useEffect, useRef } from "react";
import "./input.scss";
import classNames from "classnames";
import { Validator } from "./validators/validator";
import { createListCollection, Input, Portal, Select, Textarea } from "@chakra-ui/react";
import { InputType } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import { EnumSelect } from "./enum-select";
import { useColorModeValue } from "../ColorMode";
import { InputHandlerContext } from "./InputHandlers";
import { HandlerFactory } from "./HandlerFactory";
export interface DateValue {
    day: number;
    month: number;
    year: number;
}

export type ValueType = string | number | boolean | DateValue;

type InputProps = {
    inputKey: string;
    type?: InputType;
    onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onChange?: (value: ValueType, key: string) => void;
    label?: string;
    options?: { label: string; value: string }[];
    description?: string;
    placeholder?: string;
    min?: number;
    max?: number;
    value?: ValueType;
    disabled?: boolean;
    regex?: RegExp;
    errorText?: string;
    validateOnBlur?: boolean;
    className?: string;
    validators?: Validator[];
    subtext?: string;
    setData?: (key: string, value: string) => void;
    defaultValue?: ValueType;
};

export const ETLInput: React.FC<InputProps> = ({
    type = InputType.Text,
    value: externalValue,
    onChange,
    onFileChange,
    options,
    label,
    placeholder,
    min,
    max,
    description,
    disabled,
    errorText = "Ungültige Eingabe",
    inputKey,
    validateOnBlur = true,
    validators,
    className,
    subtext,
    setData
}) => {
    const labelColor = useColorModeValue("#1a1a1a", "#e2e8f0");
    const subtextColor = useColorModeValue("#666", "#a0aec0");

    const inputStyles = {
        backgroundColor: useColorModeValue("#FFFFFF", "#374151"),
        color: useColorModeValue("#1A202C", "#E2E8F0"),
        borderColor: useColorModeValue("#cccccc8c", "#4a5568")
    };

    const checkboxStyles = {
        backgroundColor: useColorModeValue("#FFFFFF", "#374151"),
        borderColor: useColorModeValue("#cccccc8c", "#4a5568"),
        cursor: disabled ? "not-allowed" : "auto"
    };

    const [isValid, setIsValid] = React.useState(true);
    const [value, setValue] = React.useState<ValueType | undefined>(externalValue);

    useEffect(() => {
        setValue(externalValue);
    }, [externalValue]);

    const [errorMessage, setErrorMessage] = React.useState<string | undefined>(
        errorText || undefined
    );
    const [shake, setShake] = React.useState(false);

    const valueRef = useRef(value);
    useEffect(() => {
        valueRef.current = value;
    }, [value]);

    const saveValue = (value: string) => {
        if (setData) {
            setData(inputKey, value);
        } else {
            //storage.setData(inputKey, value);
        }
    };

    const num = (v: unknown) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
    };

    const onUpdate = (newValue: ValueType) => {
        setIsValid(true);
        setValue(newValue);
        onChange && onChange(newValue, inputKey);

        // Convert complex types to string for storage/setData if necessary,
        const valToSave =
            typeof newValue === "object" ? JSON.stringify(newValue) : String(newValue);
        saveValue(valToSave);
    };

    const onBlur = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        let valid = true;

        if (!validateOnBlur && validators?.length === 0) {
            setIsValid(true);
            return;
        }

        if (type === InputType.Date) {
            handleDateFormat(e as ChangeEvent<HTMLInputElement>);
            return;
        }

        const invalidValidator = validators?.find(
            (v) => !v.isValid(value?.toString() || "", inputKey).valid
        );

        if (invalidValidator) {
            const validationResult = invalidValidator.isValid(value?.toString() || "", inputKey);
            setErrorMessage(validationResult.message || errorText);
            valid = false;
        }

        setIsValid(valid);
    };

    const handleDateFormat = (e: ChangeEvent<HTMLInputElement>) => {
        let valid = true;

        const dateValue = value as DateValue;

        if (dateValue && (dateValue.day || dateValue.month || dateValue.year)) {
            if (
                (dateValue.day && (dateValue.day <= 0 || dateValue.day > 31)) ||
                (dateValue.month && (dateValue.month <= 0 || dateValue.month > 12)) ||
                (dateValue.year && (dateValue.year < 1800 || dateValue.year > 5000))
            ) {
                valid = false;
            }
        }

        if (valid && dateValue && dateValue.day && dateValue.month && dateValue.year) {
            const constructedDate = new Date(dateValue.year, dateValue.month - 1, dateValue.day);
            if (
                constructedDate.getFullYear() !== dateValue.year ||
                constructedDate.getMonth() !== dateValue.month - 1 ||
                constructedDate.getDate() !== dateValue.day
            ) {
                valid = false;
            }
        }

        setIsValid(valid);
    };

    const isValidInput = () => {
        if (!validateOnBlur) return true;

        const checkingValue = valueRef.current || "";

        if (type === InputType.Email) {
            const dateValue = checkingValue as string;

            if (dateValue) {
                const EMAIL_REGEX =
                    /^(?!.*\.\.)(?!.*\.$)(?!^\.)[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

                if (!EMAIL_REGEX.test(dateValue)) {
                    setIsValid(false);
                    return false;
                }
            }
        }

        if (type === InputType.Date) {
            const dateValue = checkingValue as DateValue;
            if (dateValue) {
                if (dateValue.day || dateValue.month || dateValue.year) {
                    if (
                        !dateValue.day ||
                        dateValue.day <= 0 ||
                        dateValue.day > 31 ||
                        !dateValue.month ||
                        dateValue.month <= 0 ||
                        dateValue.month > 12 ||
                        !dateValue.year ||
                        dateValue.year < 1800 ||
                        dateValue.year > 5000
                    ) {
                        setIsValid(false);
                        return false;
                    }
                }
            }
        }

        setIsValid(true);
        return true;
    };

    useEffect(() => {
        if (shake) {
            const timer = setTimeout(() => {
                setShake(false);
            }, 500); // Dauer der Animation in ms
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [shake]);

    useEffect(() => {
        if (!isValid) setShake(true);
    }, [isValid]);

    const renderInput = () => {
        const handler = HandlerFactory.getHandler(type);

        const context: InputHandlerContext = {
            value: value,
            onUpdate: onUpdate,
            onBlur: onBlur,
            onFileChange: onFileChange,
            placeholder: placeholder,
            min: min,
            max: max,
            options: options,
            disabled: disabled,
            styles: {
                input: inputStyles,
                checkbox: checkboxStyles
            }
        };

        return handler.render(context);
    };

    return (
        <div
            className={classNames("input-component", { disabled: disabled }, className, type)}
            id={`input-${inputKey}`}
            key={inputKey}
        >
            <div className="label-area">
                {label && (
                    <label
                        className={classNames("label", { disabled: disabled })}
                        style={{ color: labelColor }}
                    >
                        {label}
                    </label>
                )}
                {subtext && (
                    <span className="subtext" style={{ color: subtextColor }}>
                        {subtext}
                    </span>
                )}
            </div>
            {description && <p className="description">{description}</p>}

            <div
                className={classNames("input-wrapper", {
                    disabled: disabled,
                    error: !isValid,
                    shake: shake
                })}
            >
                {renderInput()}
            </div>

            {!isValid && <span className="error">{errorMessage}</span>}
        </div>
    );
};
