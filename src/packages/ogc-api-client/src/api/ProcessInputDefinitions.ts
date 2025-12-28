// SPDX-FileCopyrightText: 2023-2025 Open Pioneer project (https://github.com/open-pioneer)
// SPDX-License-Identifier: Apache-2.0
export enum InputType {
    Text = "text",
    Number = "number",
    Date = "date",
    Email = "email",
    Checkbox = "checkbox",
    MultiLineText = "multiline-text",
    Enum = "enum",
    EnumMulti = "enum-multi",
    File = "file",
    FileMulti = "file-multi",
    GeoJSON = "geojson",
    DateTime = "datetime",
    Color = "color"
}

export interface ProcessInputField {
    name: string;
    label: string;
    type: InputType;
    optional: boolean;
    enumValues?: { label: string; value: string }[];
    default?: unknown;

    // Für File Inputs
    fileSupportsPath?: boolean;
    fileSupportsUpload?: boolean;
    fileFormatMediaType?: string;
}

export interface FileInputValue {
    filename: string;
    content: string;
}

export interface FileInputPayload {
    value: FileInputValue;
    format: {
        mediaType: string;
    };
}
export interface GeoJSONPoint {
    type: "Point";
    coordinates: [number, number];
}

export interface ProcessDefinition {
    id: string;
    label?: string;
    description?: string;
    inputs: ProcessInputField[];
    outputs: {
        [key: string]: {
            transmissionMode: "value" | "reference";
        };
    };
    responseType: "document" | "raw";
    nextProcesses?: string[];
}

export const FME_ETL_DOWNLOAD_GENERIC: ProcessDefinition = {
    id: "fme-etl-download_generic",
    label: "ETL Download Generic",
    description: "Stellt der Eingabedatei in verschiedenen Ausgabeformaten bereit.",
    inputs: [
        {
            name: "INPUT_GEOJSON",
            label: "Input GeoJson Datei",
            type: InputType.FileMulti,
            optional: false,
            fileSupportsPath: true,
            fileSupportsUpload: true,
            fileFormatMediaType: "application/json"
        },
        {
            name: "OUTPUT_FORMAT",
            label: "Ausgabeformat",
            type: InputType.Enum,
            optional: false,
            default: "GEOJSON",
            enumValues: [
                { label: "GeoJSON", value: "GEOJSON" },
                { label: "GeoParquet", value: "GEOPARQUET" },
                { label: "OGC GeoPackage", value: "OGCGEOPACKAGE" },
                { label: "OGC KML", value: "OGCKML" },
                { label: "Shapefile", value: "SHAPEFILE" }
            ]
        }
    ],
    outputs: {
        "processResult": {
            transmissionMode: "reference"
        }
    },
    responseType: "document",
    nextProcesses: []
};

export const FME_ETL_GEOJSON_BUFFER: ProcessDefinition = {
    id: "fme-etl-geojson_buffer",
    label: "FME GeoJSON Buffer",
    description:
        "Liest eine GeoJSON-Datei, puffert die Geometrien und gibt eine GeoJSON-Datei zurück.",
    inputs: [
        {
            name: "BUFFER_DISTANCE",
            label: "Pufferdistanz in Metern",
            type: InputType.Number,
            default: 10,
            optional: false
        },
        {
            name: "INPUT_GEOJSON",
            label: "Input GeoJson Datei",
            type: InputType.File,
            optional: false,
            fileSupportsPath: true,
            fileSupportsUpload: true,
            fileFormatMediaType: "application/json"
        }
    ],
    outputs: {
        "processResult": {
            transmissionMode: "value"
        }
    },
    responseType: "raw",
    nextProcesses: ["fme-etl-download_generic"]
};

export const FME_ETL_ROUTING_NRW: ProcessDefinition = {
    id: "fme-etl-routing_nrw",
    label: "Routing NRW",
    description:
        "Ermöglicht eine grundlegende Routenführung zwischen zwei Punktkoordinaten in NRW.",
    inputs: [
        {
            name: "START_POINT_GEOJSON",
            label: "Startpunkt",
            type: InputType.GeoJSON,
            optional: false,
            default: {
                type: "Point",
                coordinates: [7.614019, 51.970285]
            }
        },
        {
            name: "END_POINT_GEOJSON",
            label: "Endpunkt",
            type: InputType.GeoJSON,
            optional: false,
            default: {
                type: "Point",
                coordinates: [7.639597, 51.967853]
            }
        },
        {
            name: "MODE",
            label: "Reisemodus",
            type: InputType.Enum,
            optional: false,
            default: "foot",
            enumValues: [
                { label: "Zu Fuß", value: "foot" },
                { label: "Mit dem Auto", value: "car" }
            ]
        }
    ],
    outputs: {
        "processResult": {
            transmissionMode: "value"
        }
    },
    responseType: "raw",
    nextProcesses: ["fme-etl-geojson_buffer", "fme-etl-download_generic"]
};

export const FME_ETL_UPLOAD_TO_GEOJSON: ProcessDefinition = {
    id: "fme-etl-upload_to_geojson",
    label: "Upload → GeoJSON",
    description: "Ermöglicht das Hochladen mehrerer Formate und konvertiert diese in GeoJSON.",
    inputs: [
        {
            name: "DESTINATION_EPSG_CODE",
            label: "Ziel-EPSG",
            type: InputType.Text,
            optional: true,
            default: "4326"
        },
        {
            name: "INPUT_FILES",
            label: "Eingabedateien",
            type: InputType.FileMulti,
            optional: true,
            fileSupportsPath: true,
            fileSupportsUpload: true,
            fileFormatMediaType: "application/json"
        }
    ],
    outputs: {
        "processResult": {
            transmissionMode: "reference"
        }
    },
    responseType: "document",
    nextProcesses: ["fme-etl-routing_nrw", "fme-etl-geojson_buffer"]
};

export const PROCESS_INPUT_DEFINITIONS: Record<string, ProcessDefinition> = {
    "fme-etl-download_generic": FME_ETL_DOWNLOAD_GENERIC,
    "fme-etl-geojson_buffer": FME_ETL_GEOJSON_BUFFER,
    "fme-etl-routing_nrw": FME_ETL_ROUTING_NRW,
    "fme-etl-upload_to_geojson": FME_ETL_UPLOAD_TO_GEOJSON
};

//function getProcessInputs(id: string): ProcessInputField[] {
//  return PROCESS_INPUT_DEFINITIONS[id]?.inputs ?? [];
//}
