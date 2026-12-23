
/*
==========================================================
BUSCABUS GTFS STUDIO
COMUNICAÇÃO COM GOOGLE APPS SCRIPT
==========================================================
*/

"use strict";


/*
==========================================================
CLASSE DE ERROS DA API
==========================================================
*/

class APIError extends Error {

    constructor(message, code = "API_ERROR", status = 0) {

        super(message);

        this.name = "APIError";

        this.code = code;

        this.status = status;

    }

}


/*
==========================================================
GERENCIADOR DA API
==========================================================
*/

const API = {


    /*
    ======================================================
    ESTADO DA API
    ======================================================
    */

    initialized: false,

    connected: false,

    pendingRequests: new Map(),

    requestSequence: 0,

    sessionVersion: 0,

    lastConnection: null,

    lastError: null,

    connectionPromise: null,


    /*
    ======================================================
    TABELAS PERMITIDAS
    ======================================================
    */

    allowedTables: Object.freeze([

        "agency",
        "routes",
        "stops",
        "shapes",
        "trips",
        "stop_times",
        "calendar",
        "calendar_dates",
        "fare_attributes",
        "fare_rules",
        "fare_products",
        "fare_media",
        "fare_leg_rules",
        "fare_transfer_rules",
        "frequencies",
        "transfers",
        "pathways",
        "levels",
        "feed_info",
        "attributions",

        // Tabelas internas

        "trip_patterns",
        "pattern_stops",
        "trip_departures"

    ]),


    /*
    ======================================================
    INICIALIZAR API
    ======================================================
    */

    init() {

        if (API.initialized) {

            return true;

        }

        API.bindEvents();

        API.initialized = true;

        Utils.log(

            "Estrutura da API inicializada."

        );

        if (!API.isConfigured()) {

            Utils.log(

                "API aguardando configuração."

            );

        }

        return true;

    },


    /*
    ======================================================
    VERIFICAR CONFIGURAÇÃO
    ======================================================
    */

    isConfigured() {

        return (

            CONFIG.API.ENABLED === true &&

            typeof CONFIG.API.SCRIPT_ID === "string" &&

            CONFIG.API.SCRIPT_ID.trim().length > 0 &&

            typeof CONFIG.API.BASE_URL === "string" &&

            CONFIG.API.BASE_URL.startsWith(

                "https://script.googleapis.com/"

            )

        );

    },


    /*
    ======================================================
    VERIFICAR DISPONIBILIDADE
    ======================================================
    */

    isAvailable() {

        return (

            API.isConfigured() &&

            Auth.isAuthenticated()

        );

    },


    /*
    ======================================================
    OBTER ENDEREÇO DA API
    ======================================================
    */

    getEndpoint() {

        if (!API.isConfigured()) {

            return null;

        }

        const baseUrl =

            CONFIG.API.BASE_URL.replace(/\/+$/, "");

        const scriptId = encodeURIComponent(

            CONFIG.API.SCRIPT_ID.trim()

        );

        return `${baseUrl}/${scriptId}:run`;

    },


    /*
    ======================================================
    CONFIGURAR EVENTOS
    ======================================================
    */

    bindEvents() {

        document.addEventListener(

            "auth:change",

            event => {

                API.sessionVersion++;

                API.cancelAllRequests();

                API.connected = false;

                API.connectionPromise = null;

                API.lastConnection = null;

                API.lastError = null;

                if (!event.detail.authenticated) {

                    API.updateConnectionStatus(false);

                }

            }

        );

    },


    /*
    ======================================================
    VALIDAR NOME DA TABELA
    ======================================================
    */

    isValidTable(table) {

        return API.allowedTables.includes(table);

    },


    validateTable(table) {

        if (!API.isValidTable(table)) {

            throw new APIError(

                "Tabela não permitida.",

                "INVALID_TABLE"

            );

        }

        return true;

    },


    /*
    ======================================================
    VALIDAR IDENTIFICADOR
    ======================================================
    */

    validateId(id) {

        if (

            id === null ||

            id === undefined ||

            !["string", "number"].includes(typeof id) ||

            String(id).trim() === ""

        ) {

            throw new APIError(

                "Identificador do registro inválido.",

                "INVALID_ID"

            );

        }

        return true;

    },


    /*
    ======================================================
    VALIDAR DADOS
    ======================================================
    */

    validateData(data) {

        if (

            !data ||

            typeof data !== "object" ||

            Array.isArray(data)

        ) {

            throw new APIError(

                "Dados do registro inválidos.",

                "INVALID_DATA"

            );

        }

        return true;

    },


    /*
    ======================================================
    AGUARDAR INTERVALO
    ======================================================
    */

    delay(milliseconds) {

        return new Promise(resolve => {

            setTimeout(resolve, milliseconds);

        });

    },


    /*
    ======================================================
    VERIFICAR ALTERAÇÃO DA SESSÃO
    ======================================================
    */

    assertSession(version) {

        if (version !== API.sessionVersion) {

            throw new APIError(

                "A sessão foi alterada.",

                "CANCELLED"

            );

        }

    },


    /*
    ======================================================
    EXECUTAR FUNÇÃO DO APPS SCRIPT
    ======================================================
    */

    async execute(

        functionName,

        parameters = [],

        options = {}

    ) {

        /*
        --------------------------------------------------
        VALIDAR CONFIGURAÇÕES
        --------------------------------------------------
        */

        if (!API.isConfigured()) {

            throw new APIError(

                "API ainda não configurada.",

                "API_NOT_CONFIGURED"

            );

        }

        if (!Auth.isAuthenticated()) {

            throw new APIError(

                "Autenticação necessária.",

                "AUTH_REQUIRED",

                401

            );

        }

        if (

            typeof functionName !== "string" ||

            !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(functionName)

        ) {

            throw new APIError(

                "Nome de função inválido.",

                "INVALID_FUNCTION"

            );

        }

        if (!Array.isArray(parameters)) {

            throw new APIError(

                "Parâmetros inválidos.",

                "INVALID_PARAMETERS"

            );

        }


        /*
        --------------------------------------------------
        DEFINIR POLÍTICA DE NOVAS TENTATIVAS
        --------------------------------------------------
        */

        const maxRetries = options.readOnly === true

            ? CONFIG.API.MAX_RETRIES

            : 0;

        const version = API.sessionVersion;


        /*
        --------------------------------------------------
        EXECUTAR REQUISIÇÃO
        --------------------------------------------------
        */

        for (

            let attempt = 0;

            attempt <= maxRetries;

            attempt++

        ) {

            API.assertSession(version);

            try {

                const result = await API.sendRequest(

                    functionName,

                    parameters,

                    options,

                    version

                );

                API.assertSession(version);

                API.lastError = null;

                return result;

            } catch (error) {

                API.assertSession(version);

                if (error.code === "CANCELLED") {

                    throw error;

                }

                API.lastError = {

                    code: error.code || "UNKNOWN_ERROR",

                    status: error.status || 0,

                    message: error.message,

                    date: new Date().toISOString()

                };


                /*
                ------------------------------------------
                VERIFICAR POSSIBILIDADE DE NOVA TENTATIVA
                ------------------------------------------
                */

                const retryable =

                    API.isRetryableError(error);

                if (

                    !retryable ||

                    attempt >= maxRetries

                ) {

                    throw error;

                }

                const wait =

                    CONFIG.API.RETRY_DELAY *

                    Math.pow(2, attempt);

                Utils.log(

                    "Nova tentativa de consulta:",

                    functionName,

                    attempt + 1

                );

                await API.delay(wait);

            }

        }

    },


    /*
    ======================================================
    ENVIAR REQUISIÇÃO HTTP
    ======================================================
    */

    async sendRequest(

        functionName,

        parameters,

        options,

        version

    ) {

        const token = Auth.getAccessToken();

        if (!token) {

            throw new APIError(

                "Token de acesso indisponível.",

                "AUTH_REQUIRED",

                401

            );

        }

        const requestId =

            ++API.requestSequence;

        const controller =

            new AbortController();

        const request = {

            controller,

            functionName,

            cancelled: false,

            timedOut: false

        };

        API.pendingRequests.set(

            requestId,

            request

        );

        const timeout = setTimeout(() => {

            request.timedOut = true;

            controller.abort();

        }, options.timeout ?? CONFIG.API.TIMEOUT);


        /*
        --------------------------------------------------
        COMUNICAR COM GOOGLE APPS SCRIPT
        --------------------------------------------------
        */

        try {

            const response = await fetch(

                API.getEndpoint(),

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json",

                        "Authorization": `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        function: functionName,

                        parameters,

                        devMode: false

                    }),

                    signal: controller.signal,

                    cache: "no-store",

                    credentials: "omit"

                }

            );

            API.assertSession(version);

            if (request.cancelled) {

                throw new APIError(

                    "Requisição cancelada.",

                    "CANCELLED"

                );

            }


            /*
            ----------------------------------------------
            PROCESSAR RESPOSTA
            ----------------------------------------------
            */

            const result = await API.parseResponse(

                response,

                version

            );

            API.assertSession(version);

            if (request.cancelled) {

                throw new APIError(

                    "Requisição cancelada.",

                    "CANCELLED"

                );

            }

            return result;

        } catch (error) {

            if (

                request.cancelled ||

                version !== API.sessionVersion

            ) {

                throw new APIError(

                    "Requisição cancelada.",

                    "CANCELLED"

                );

            }

            if (request.timedOut) {

                throw new APIError(

                    "Tempo limite da requisição excedido.",

                    "TIMEOUT"

                );

            }

            if (error instanceof APIError) {

                throw error;

            }

            if (error.name === "AbortError") {

                throw new APIError(

                    "Requisição cancelada.",

                    "CANCELLED"

                );

            }

            throw new APIError(

                "Falha na comunicação com a API.",

                "NETWORK_ERROR"

            );

        } finally {

            clearTimeout(timeout);

            API.pendingRequests.delete(requestId);

        }

    },


    /*
    ======================================================
    PROCESSAR RESPOSTA DO GOOGLE
    ======================================================
    */

    async parseResponse(response, version) {

        let payload = null;

        try {

            payload = await response.json();

        } catch (error) {

            // A resposta pode não conter JSON.

        }

        API.assertSession(version);


        /*
        --------------------------------------------------
        TOKEN INVÁLIDO OU EXPIRADO
        --------------------------------------------------
        */

        if (response.status === 401) {

            Auth.handleUnauthorized();

            throw new APIError(

                "Sessão inválida ou expirada.",

                "UNAUTHORIZED",

                401

            );

        }


        /*
        --------------------------------------------------
        ACESSO NÃO PERMITIDO
        --------------------------------------------------
        */

        if (response.status === 403) {

            throw new APIError(

                "Usuário sem permissão para esta operação.",

                "FORBIDDEN",

                403

            );

        }


        /*
        --------------------------------------------------
        LIMITE DE REQUISIÇÕES
        --------------------------------------------------
        */

        if (response.status === 429) {

            throw new APIError(

                "Limite de requisições atingido.",

                "RATE_LIMIT",

                429

            );

        }


        /*
        --------------------------------------------------
        DEMAIS ERROS HTTP
        --------------------------------------------------
        */

        if (!response.ok) {

            throw new APIError(

                `Falha HTTP ${response.status}.`,

                "HTTP_ERROR",

                response.status

            );

        }

        if (!payload || typeof payload !== "object") {

            throw new APIError(

                "Resposta inválida da API.",

                "INVALID_RESPONSE"

            );

        }


        /*
        --------------------------------------------------
        ERROS DE EXECUÇÃO DO APPS SCRIPT
        --------------------------------------------------
        */

        if (payload.error) {

            throw new APIError(

                "Erro durante a execução do Apps Script.",

                "SCRIPT_ERROR"

            );

        }


        /*
        --------------------------------------------------
        VERIFICAR RESULTADO DA EXECUÇÃO
        --------------------------------------------------
        */

        if (

            payload.done !== true ||

            !payload.response ||

            !Object.hasOwn(

                payload.response,

                "result"

            )

        ) {

            throw new APIError(

                "Resultado da execução indisponível.",

                "INVALID_RESPONSE"

            );

        }

        const result = payload.response.result;


        /*
        --------------------------------------------------
        VALIDAR PADRÃO DE RESPOSTA DO SISTEMA
        --------------------------------------------------
        */

        if (

            !result ||

            typeof result !== "object" ||

            typeof result.success !== "boolean"

        ) {

            throw new APIError(

                "Formato de resposta não reconhecido.",

                "INVALID_RESPONSE"

            );

        }

        if (!result.success) {

            throw new APIError(

                result.message || "Operação não concluída.",

                result.code || "OPERATION_ERROR"

            );

        }

        return result;

    },


    /*
    ======================================================
    VERIFICAR ERROS TEMPORÁRIOS
    ======================================================
    */

    isRetryableError(error) {

        return (

            [

                "NETWORK_ERROR",

                "TIMEOUT",

                "RATE_LIMIT"

            ].includes(error.code) ||

            [

                500,

                502,

                503,

                504

            ].includes(error.status)

        );

    },


    /*
    ======================================================
    CANCELAR REQUISIÇÕES PENDENTES
    ======================================================
    */

    cancelAllRequests() {

        API.pendingRequests.forEach(request => {

            request.cancelled = true;

            request.controller.abort();

        });

    },


    /*
    ======================================================
    VERIFICAR CONEXÃO COM O BANCO DE DADOS
    ======================================================
    */

    async checkConnection() {

        if (API.connectionPromise) {

            return API.connectionPromise;

        }

        if (!API.isAvailable()) {

            API.updateConnectionStatus(false);

            return false;

        }

        const version = API.sessionVersion;

        const task = API.performConnectionCheck(version);

        API.connectionPromise = task;

        try {

            return await task;

        } finally {

            if (API.connectionPromise === task) {

                API.connectionPromise = null;

            }

        }

    },


    async performConnectionCheck(version) {

        Auth.setConnectionStatus(

            "connecting",

            "Conectando..."

        );

        try {

            const result = await API.execute(

                "ping",

                [],

                {

                    readOnly: true

                }

            );

            API.assertSession(version);

            if (result.data?.databaseConnected !== true) {

                throw new APIError(

                    "Banco de dados indisponível.",

                    "DATABASE_UNAVAILABLE"

                );

            }

            API.lastConnection =

                new Date().toISOString();

            API.updateConnectionStatus(true);

            return true;

        } catch (error) {

            if (version !== API.sessionVersion) {

                return false;

            }

            API.updateConnectionStatus(false);

            Utils.logError(

                "Falha ao verificar conexão:",

                error.code || "UNKNOWN_ERROR"

            );

            return false;

        }

    },


    /*
    ======================================================
    ATUALIZAR STATUS DA CONEXÃO
    ======================================================
    */

    updateConnectionStatus(connected) {

        API.connected = Boolean(connected);

        const databaseStatus =

            Utils.getElement("databaseStatus");

        if (API.connected) {

            Auth.setConnectionStatus(

                "connected",

                "Conectado"

            );

            if (databaseStatus) {

                databaseStatus.textContent =

                    "Conectado";

            }

        } else {

            Auth.setConnectionStatus(

                "disconnected",

                Auth.isAuthenticated()

                    ? "API indisponível"

                    : "Desconectado"

            );

            if (databaseStatus) {

                databaseStatus.textContent =

                    "Não conectado";

            }

        }

        document.dispatchEvent(

            new CustomEvent(

                "api:connectionchange",

                {

                    detail: {

                        connected: API.connected,

                        lastConnection:

                            API.lastConnection

                    }

                }

            )

        );

    },


    /*
    ======================================================
    LISTAR REGISTROS COM PAGINAÇÃO
    ======================================================
    */

    async list(table, options = {}) {

        API.validateTable(table);

        const page = Number(options.page ?? 1);

        const pageSize = Number(

            options.pageSize ??

            CONFIG.TABLE.DEFAULT_PAGE_SIZE

        );

        if (

            !Number.isInteger(page) ||

            page < 1 ||

            !Number.isInteger(pageSize) ||

            pageSize < 1 ||

            pageSize > 2000

        ) {

            throw new APIError(

                "Parâmetros de paginação inválidos.",

                "INVALID_PAGINATION"

            );

        }

        return API.execute(

            "listRecords",

            [

                table,

                {

                    page,

                    pageSize,

                    search: options.search ?? "",

                    filters: options.filters ?? {},

                    sortBy: options.sortBy ?? "",

                    sortDirection:

                        options.sortDirection === "desc"

                            ? "desc"

                            : "asc"

                }

            ],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    BUSCAR REGISTRO
    ======================================================
    */

    async get(table, id) {

        API.validateTable(table);

        API.validateId(id);

        return API.execute(

            "getRecord",

            [table, id],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    CADASTRAR REGISTRO
    ======================================================
    */

    async create(table, data) {

        API.validateTable(table);

        API.validateData(data);

        return API.execute(

            "createRecord",

            [table, data]

        );

    },


    /*
    ======================================================
    EDITAR REGISTRO
    ======================================================
    */

    async update(table, id, data) {

        API.validateTable(table);

        API.validateId(id);

        API.validateData(data);

        return API.execute(

            "updateRecord",

            [table, id, data]

        );

    },


    /*
    ======================================================
    EXCLUIR REGISTRO
    ======================================================
    */

    async remove(table, id) {

        API.validateTable(table);

        API.validateId(id);

        return API.execute(

            "deleteRecord",

            [table, id]

        );

    },


    /*
    ======================================================
    CONTAR REGISTROS
    ======================================================
    */

    async count(table, filters = {}) {

        API.validateTable(table);

        return API.execute(

            "countRecords",

            [table, filters],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    OBTER INFORMAÇÕES DO DASHBOARD
    ======================================================
    */

    async getDashboard() {

        return API.execute(

            "getDashboard",

            [],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    CONSULTAR TRAÇADO PELO SHAPE_ID
    ======================================================
    */

    async getShape(shapeId) {

        API.validateId(shapeId);

        return API.execute(

            "getShape",

            [shapeId],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    CONSULTAR PARADAS POR ÁREA GEOGRÁFICA
    ======================================================
    */

    async getStopsByBounds(bounds) {

        API.validateData(bounds);

        const values = [

            bounds.north,

            bounds.south,

            bounds.east,

            bounds.west

        ];

        if (

            !values.every(Number.isFinite) ||

            Math.abs(bounds.north) > 90 ||

            Math.abs(bounds.south) > 90 ||

            Math.abs(bounds.east) > 180 ||

            Math.abs(bounds.west) > 180 ||

            bounds.north < bounds.south

        ) {

            throw new APIError(

                "Limites geográficos inválidos.",

                "INVALID_BOUNDS"

            );

        }

        return API.execute(

            "getStopsByBounds",

            [bounds],

            {

                readOnly: true

            }

        );

    },


    /*
    ======================================================
    DIVIDIR REGISTROS EM LOTES
    ======================================================
    */

    splitIntoBatches(records, batchSize = 1000) {

        if (

            !Array.isArray(records) ||

            !Number.isInteger(batchSize) ||

            batchSize < 1

        ) {

            throw new APIError(

                "Parâmetros de lote inválidos.",

                "INVALID_BATCH"

            );

        }

        const batches = [];

        for (

            let index = 0;

            index < records.length;

            index += batchSize

        ) {

            batches.push(

                records.slice(

                    index,

                    index + batchSize

                )

            );

        }

        return batches;

    },


    /*
    ======================================================
    CADASTRAR REGISTROS EM LOTES
    ======================================================
    */

    async createBatch(

        table,

        records,

        options = {}

    ) {

        API.validateTable(table);

        if (!Array.isArray(records)) {

            throw new APIError(

                "Lista de registros inválida.",

                "INVALID_BATCH"

            );

        }

        records.forEach(record => {

            API.validateData(record);

        });

        const batchSize =

            options.batchSize ?? 1000;

        if (

            !Number.isInteger(batchSize) ||

            batchSize < 1 ||

            batchSize > 2000

        ) {

            throw new APIError(

                "Tamanho de lote inválido.",

                "INVALID_BATCH"

            );

        }

        const batches = API.splitIntoBatches(

            records,

            batchSize

        );

        const version = API.sessionVersion;

        let processed = 0;

        let completedBatches = 0;


        /*
        --------------------------------------------------
        PROCESSAR LOTES SEQUENCIALMENTE
        --------------------------------------------------
        */

        for (const batch of batches) {

            API.assertSession(version);

            try {

                const result = await API.execute(

                    "createRecordsBatch",

                    [table, batch]

                );

                if (

                    result.data?.processed !==

                    batch.length

                ) {

                    throw new APIError(

                        "Processamento parcial do lote.",

                        "PARTIAL_BATCH"

                    );

                }

            } catch (error) {

                error.batchProgress = {

                    processed,

                    completedBatches,

                    failedBatch:

                        completedBatches + 1,

                    total: records.length,

                    requiresVerification: true

                };

                throw error;

            }

            processed += batch.length;

            completedBatches++;

            if (

                typeof options.onProgress === "function"

            ) {

                try {

                    options.onProgress({

                        processed,

                        total: records.length,

                        completedBatches,

                        totalBatches: batches.length,

                        percent: Math.round(

                            processed /

                            records.length * 100

                        )

                    });

                } catch (error) {

                    Utils.logError(

                        "Erro ao atualizar progresso."

                    );

                }

            }

            if (completedBatches < batches.length) {

                await API.delay(100);

            }

        }

        return {

            success: true,

            data: {

                processed,

                completedBatches,

                total: records.length

            }

        };

    },


    /*
    ======================================================
    OBTER INFORMAÇÕES DA API
    ======================================================
    */

    getStatus() {

        return {

            initialized: API.initialized,

            configured: API.isConfigured(),

            authenticated: Auth.isAuthenticated(),

            available: API.isAvailable(),

            connected: API.connected,

            pendingRequests:

                API.pendingRequests.size,

            lastConnection: API.lastConnection,

            lastError: API.lastError

        };

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL
==========================================================
*/

window.API = API;

window.APIError = APIError;


