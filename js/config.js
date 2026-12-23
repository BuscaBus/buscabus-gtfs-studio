
/*
==========================================================
BUSCABUS GTFS STUDIO
CONFIGURAÇÕES GERAIS DO SISTEMA
==========================================================
*/

"use strict";


/*
==========================================================
OBJETO CENTRAL DE CONFIGURAÇÕES
==========================================================
*/

const CONFIG = {


    /*
    ======================================================
    IDENTIFICAÇÃO DO SISTEMA
    ======================================================
    */

    APP: {

        NAME: "BuscaBus GTFS Studio",

        DESCRIPTION: "Editor de transporte público",

        VERSION: "0.1.0",

        LANGUAGE: "pt-BR",

        TIMEZONE: "America/Sao_Paulo",

        ENVIRONMENT: "development",

        DEBUG: true

    },


    /*
    ======================================================
    REPOSITÓRIO E HOSPEDAGEM
    ======================================================
    */

    GITHUB: {

        OWNER: "BuscaBus",

        REPOSITORY: "buscabus-gtfs-studio",

        BRANCH: "main",

        REPOSITORY_URL:
            "https://github.com/BuscaBus/buscabus-gtfs-studio",

        PAGES_URL:
            "https://buscabus.github.io/buscabus-gtfs-studio/"

    },


    /*
    ======================================================
    AUTENTICAÇÃO GOOGLE
    ======================================================
    */

    AUTH: {

        ENABLED: false,

        CLIENT_ID: "",

        SCOPES: [],

        SESSION_STORAGE_KEY:
            "buscabus_gtfs_session",

        TOKEN_EXPIRATION_MARGIN: 60

    },


    /*
    ======================================================
    GOOGLE APPS SCRIPT - API
    ======================================================
    */

    API: {

        ENABLED: false,

        SCRIPT_ID: "",

        BASE_URL:
            "https://script.googleapis.com/v1/scripts",

        TIMEOUT: 60000,

        MAX_RETRIES: 2,

        RETRY_DELAY: 1500

    },


    /*
    ======================================================
    BANCO DE DADOS
    ======================================================
    */

    DATABASE: {

        PROVIDER: "Google Sheets",

        NAME: "BuscaBus GTFS Studio - Database",

        SPREADSHEET_ID: "",

        DRIVE_FOLDER_ID: ""

    },


    /*
    ======================================================
    CONFIGURAÇÕES DO MAPA
    ======================================================
    */

    MAP: {

        PROVIDER: "OpenStreetMap",

        DEFAULT_CENTER: [
            -27.5954,
            -48.5480
        ],

        DEFAULT_ZOOM: 12,

        MIN_ZOOM: 3,

        MAX_ZOOM: 19,

        TILE_URL:
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

        ATTRIBUTION:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',

        ZOOM_CONTROL: true,

        SCALE_CONTROL: true,

        PREFER_CANVAS: true,

        FIT_BOUNDS_PADDING: [30, 30],

        FIT_BOUNDS_MAX_ZOOM: 17,

        RESIZE_DELAY: 300,


        /*
        --------------------------------------------------
        ESTILOS DOS TRAÇADOS
        --------------------------------------------------
        */

        ROUTE: {

            OUTBOUND_COLOR: "#2563eb",

            INBOUND_COLOR: "#dc2626",

            SELECTED_COLOR: "#d97706",

            DEFAULT_COLOR: "#203b56",

            WEIGHT: 5,

            SELECTED_WEIGHT: 7,

            OPACITY: 0.90

        },


        /*
        --------------------------------------------------
        ESTILOS DAS PARADAS
        --------------------------------------------------
        */

        STOP: {

            COLOR: "#142b45",

            FILL_COLOR: "#ffffff",

            START_COLOR: "#16a34a",

            END_COLOR: "#dc2626",

            SELECTED_COLOR: "#d97706",

            RADIUS: 5,

            SELECTED_RADIUS: 8,

            WEIGHT: 2,

            FILL_OPACITY: 1

        },


        /*
        --------------------------------------------------
        CARREGAMENTO GEOGRÁFICO
        --------------------------------------------------
        */

        PERFORMANCE: {

            LOAD_SHAPES_ON_DEMAND: true,

            LOAD_STOPS_BY_BOUNDS: true,

            ENABLE_SHAPE_CACHE: true,

            MAX_CACHED_SHAPES: 30,

            STOP_MIN_ZOOM: 14,

            ENABLE_SIMPLIFICATION: true

        }

    },


    /*
    ======================================================
    CONFIGURAÇÕES DAS TABELAS
    ======================================================
    */

    TABLE: {

        DEFAULT_PAGE_SIZE: 15,

        PAGE_SIZE_OPTIONS: [
            10,
            15,
            25,
            50,
            100
        ],

        MAX_PAGE_BUTTONS: 5,

        SEARCH_DEBOUNCE: 300,

        EMPTY_MESSAGE:
            "Nenhum registro encontrado."

    },


    /*
    ======================================================
    CONFIGURAÇÕES DA INTERFACE
    ======================================================
    */

    UI: {

        DEFAULT_PAGE: "dashboard",

        SIDEBAR_STORAGE_KEY:
            "buscabus_gtfs_sidebar",

        SIDEBAR_BREAKPOINT: 768,

        SIDEBAR_TRANSITION: 250,

        NOTIFICATION_DURATION: 4000,

        ERROR_NOTIFICATION_DURATION: 7000,

        CONFIRM_BEFORE_DELETE: true,

        CONFIRM_UNSAVED_CHANGES: true

    },


    /*
    ======================================================
    CONFIGURAÇÕES DE CACHE
    ======================================================
    */

    CACHE: {

        ENABLED: true,

        DEFAULT_TTL: 300000,

        MAX_ITEMS: 100

    },


    /*
    ======================================================
    PROCESSAMENTO DE DADOS GTFS
    ======================================================
    */

    PROCESSING: {

        IMPORT_BATCH_SIZE: 2000,

        EXPORT_BATCH_SIZE: 5000,

        READ_BATCH_SIZE: 2000,

        WRITE_BATCH_SIZE: 1000,

        VALIDATION_BATCH_SIZE: 2000,

        PROGRESS_UPDATE_INTERVAL: 250,

        BATCH_DELAY: 100,

        MAX_EXECUTION_TIME: 240000,

        ENABLE_PROGRESS: true

    },


    /*
    ======================================================
    CONFIGURAÇÕES DO PADRÃO GTFS
    ======================================================
    */

    GTFS: {

        ENCODING: "UTF-8",

        DELIMITER: ",",

        DEFAULT_AGENCY_LANGUAGE: "pt-BR",

        DEFAULT_AGENCY_TIMEZONE:
            "America/Sao_Paulo",

        DEFAULT_ROUTE_TYPE: 3,

        DEFAULT_TIMEPOINT: 1,

        ALLOW_HOURS_ABOVE_24: true,


        /*
        --------------------------------------------------
        ARQUIVOS GTFS SEMPRE OBRIGATÓRIOS
        --------------------------------------------------
        */

        REQUIRED_FILES: [

            "agency.txt",
            "routes.txt",
            "stops.txt",
            "trips.txt",
            "stop_times.txt"

        ],


        /*
        --------------------------------------------------
        ARQUIVOS DE CALENDÁRIO
        --------------------------------------------------
        */

        CALENDAR_FILES: [

            "calendar.txt",
            "calendar_dates.txt"

        ],


        /*
        --------------------------------------------------
        ARQUIVOS ADICIONAIS
        --------------------------------------------------
        */

        ADDITIONAL_FILES: [

            "shapes.txt",
            "frequencies.txt",
            "transfers.txt",
            "feed_info.txt",
            "fare_attributes.txt",
            "fare_rules.txt",
            "fare_media.txt",
            "fare_products.txt",
            "fare_leg_rules.txt",
            "fare_transfer_rules.txt",
            "areas.txt",
            "stop_areas.txt",
            "networks.txt",
            "route_networks.txt",
            "timeframes.txt",
            "pathways.txt",
            "levels.txt",
            "attributions.txt",
            "translations.txt"

        ],


        /*
        --------------------------------------------------
        TABELAS INTERNAS DO SISTEMA
        --------------------------------------------------
        */

        INTERNAL_TABLES: [

            "trip_patterns",
            "pattern_stops",
            "trip_departures"

        ],


        /*
        --------------------------------------------------
        TIPOS BÁSICOS DE TRANSPORTE
        --------------------------------------------------
        */

        ROUTE_TYPES: {

            0: "Bonde / VLT",

            1: "Metrô",

            2: "Trem",

            3: "Ônibus",

            4: "Transporte aquaviário",

            5: "Transporte sobre trilhos por cabo",

            6: "Teleférico",

            7: "Funicular",

            11: "Trólebus",

            12: "Monotrilho"

        },


        /*
        --------------------------------------------------
        TIPOS DE LOCALIZAÇÃO
        --------------------------------------------------
        */

        LOCATION_TYPES: {

            0: "Parada / Plataforma",

            1: "Estação",

            2: "Entrada / Saída",

            3: "Nó genérico",

            4: "Área de embarque"

        },


        /*
        --------------------------------------------------
        SENTIDOS GTFS
        --------------------------------------------------
        */

        DIRECTION_TYPES: {

            0: "Sentido 0",

            1: "Sentido 1"

        },


        /*
        --------------------------------------------------
        DIAS DA SEMANA
        --------------------------------------------------
        */

        WEEKDAYS: [

            {
                FIELD: "monday",
                LABEL: "Segunda-feira"
            },

            {
                FIELD: "tuesday",
                LABEL: "Terça-feira"
            },

            {
                FIELD: "wednesday",
                LABEL: "Quarta-feira"
            },

            {
                FIELD: "thursday",
                LABEL: "Quinta-feira"
            },

            {
                FIELD: "friday",
                LABEL: "Sexta-feira"
            },

            {
                FIELD: "saturday",
                LABEL: "Sábado"
            },

            {
                FIELD: "sunday",
                LABEL: "Domingo"
            }

        ]

    },


    /*
    ======================================================
    MÓDULOS E PÁGINAS DO SISTEMA
    ======================================================
    */

    PAGES: {

        dashboard: {

            TITLE: "Visão geral",

            DESCRIPTION:
                "Gerenciamento da base de dados GTFS.",

            ICON: "layout-dashboard",

            FILE: null

        },


        agency: {

            TITLE: "Agências",

            DESCRIPTION:
                "Cadastro das operadoras de transporte público.",

            ICON: "building-2",

            FILE: "pages/agency.html"

        },


        routes: {

            TITLE: "Linhas",

            DESCRIPTION:
                "Cadastro e gerenciamento das linhas de transporte.",

            ICON: "bus-front",

            FILE: "pages/routes.html"

        },


        stops: {

            TITLE: "Paradas",

            DESCRIPTION:
                "Cadastro e localização dos pontos de parada.",

            ICON: "map-pin",

            FILE: "pages/stops.html"

        },


        shapes: {

            TITLE: "Traçados",

            DESCRIPTION:
                "Criação, visualização e edição dos itinerários.",

            ICON: "route",

            FILE: "pages/shapes.html"

        },


        trips: {

            TITLE: "Viagens",

            DESCRIPTION:
                "Gerenciamento das viagens e padrões operacionais.",

            ICON: "arrow-left-right",

            FILE: "pages/trips.html"

        },


        calendar: {

            TITLE: "Calendários",

            DESCRIPTION:
                "Gerenciamento dos dias de operação dos serviços.",

            ICON: "calendar-days",

            FILE: "pages/calendar.html"

        },


        stop_times: {

            TITLE: "Horários",

            DESCRIPTION:
                "Gerenciamento dos horários e sequências das paradas.",

            ICON: "clock",

            FILE: "pages/stop_times.html"

        },


        fares: {

            TITLE: "Tarifas",

            DESCRIPTION:
                "Cadastro e gerenciamento das tarifas de transporte.",

            ICON: "ticket",

            FILE: "pages/fares.html"

        },


        import: {

            TITLE: "Importar GTFS",

            DESCRIPTION:
                "Importação e processamento de arquivos GTFS.",

            ICON: "file-up",

            FILE: "pages/import.html"

        },


        export: {

            TITLE: "Exportar GTFS",

            DESCRIPTION:
                "Geração e exportação dos arquivos GTFS.",

            ICON: "file-down",

            FILE: "pages/export.html"

        },


        validation: {

            TITLE: "Validação GTFS",

            DESCRIPTION:
                "Verificação da integridade e consistência dos dados.",

            ICON: "shield-check",

            FILE: "pages/validation.html"

        },


        settings: {

            TITLE: "Configurações",

            DESCRIPTION:
                "Configurações gerais do BuscaBus GTFS Studio.",

            ICON: "settings",

            FILE: "pages/settings.html"

        }

    }

};


/*
==========================================================
PROTEÇÃO CONTRA ALTERAÇÕES ACIDENTAIS
==========================================================
*/

function deepFreezeConfig(object) {

    Object.values(object).forEach(value => {

        if (

            value !== null &&

            typeof value === "object" &&

            !Object.isFrozen(value)

        ) {

            deepFreezeConfig(value);

        }

    });

    return Object.freeze(object);

}


deepFreezeConfig(CONFIG);


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL DAS CONFIGURAÇÕES
==========================================================
*/

window.CONFIG = CONFIG;
