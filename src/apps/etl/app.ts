// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0

import { createCustomElement } from "@open-pioneer/runtime"; // (1)
import * as appMetadata from "open-pioneer:app"; // (2)
//import { AppUI } from "./src/pages/start"; // (3)
import "./src/styles/app.scss";
import { config } from "./src/theme/styling";
import App from "./src/App";

// (4)
const Element = createCustomElement({
    component: App,
    chakraSystemConfig: config,
    appMetadata,
    config: {
        locale: "en"
    }
});

// (5)
customElements.define("etl-element", Element);
