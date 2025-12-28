// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
import { defineBuildConfig } from "@open-pioneer/build-support";

export default defineBuildConfig({
    // Für reine TypeScript/JavaScript Bibliotheken ohne UI-Komponenten
    // können entryPoints leer bleiben
    entryPoints: [],

    // Keine Services, da reine API-Client Bibliothek
    services: {},

    publishConfig: {
        strict: false
    }
});
