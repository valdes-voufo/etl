// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { InputType } from "@open-pioneer/ogc-api-client/src/api/ProcessInputDefinitions";
import {
    InputHandler,
    TextHandler,
    NumberHandler,
    DateHandler,
    GeoJsonHandler,
    FileHandler,
    EnumHandler,
    CheckboxHandler,
    MultiLineTextHandler
} from "./InputHandlers";

export class HandlerFactory {
    static getHandler(type: InputType): InputHandler {
        switch (type) {
            case InputType.Text:
            case InputType.Email:
                return new TextHandler(type);
            case InputType.Number:
                return new NumberHandler();
            case InputType.Date:
                return new DateHandler();
            case InputType.GeoJSON:
                return new GeoJsonHandler();
            case InputType.FileMulti:
                return new FileHandler(true);
            case InputType.File:
                return new FileHandler(false);
            case InputType.Enum:
                return new EnumHandler();
            case InputType.Checkbox:
                return new CheckboxHandler();
            case InputType.MultiLineText:
                return new MultiLineTextHandler();
            default:
                return { render: () => null };
        }
    }
}
