
/*
==========================================================
BUSCABUS GTFS STUDIO
CONTROLADOR PRINCIPAL DA APLICAÇÃO
==========================================================
*/

"use strict";


const App = {


    /*
    ======================================================
    ESTADO DA APLICAÇÃO
    ======================================================
    */

    initialized: false,

    initializing: false,

    ready: false,

    startedAt: null,

    initializedAt: null,

    initializationTime: 0,

    initializationPromise: null,

    eventsBound: false,

    errors: [],

        /*
        ======================================================
        ESTADO DO DASHBOARD
        ======================================================
        */

        dashboardData: null,

        dashboardLoading: false,

        dashboardRequestVersion: 0,

        dashboardLastUpdate: null,

        connectionTask: null,

        connectionVersion: 0,

        dashboardFields: Object.freeze({

            totalAgencies: "agency",

            totalRoutes: "routes",

            totalStops: "stops",

            totalShapes: "shapes",

            totalTrips: "trips",

            totalCalendars: "calendar"

        }),


    /*
    ======================================================
    ESTADO DOS MÓDULOS
    ======================================================
    */

    modules: {

        config: false,

        utils: false,

        sidebar: false,

        map: false,

        api: false,

        auth: false,

        icons: false

    },


    /*
    ======================================================
    ELEMENTOS DA INTERFACE
    ======================================================
    */

    elements: {

        header: null,

        footer: null,

        layout: null,

        sidebar: null,

        mainContent: null,

        pageTitle: null,

        pageDescription: null,

        pageContent: null,

        appVersion: null,

        databaseStatus: null,

        lastUpdate: null,

        notificationContainer: null

    },


    /*
    ======================================================
    INICIALIZAR APLICAÇÃO
    ======================================================
    */

    init() {

        if (App.initialized) {

            return Promise.resolve(App.ready);

        }

        if (App.initializationPromise) {

            return App.initializationPromise;

        }

        App.initializing = true;

        App.initializationPromise =

            App.performInitialization()

                .finally(() => {

                    App.initializing = false;

                    App.initializationPromise = null;

                });

        return App.initializationPromise;

    },


    /*
    ======================================================
    EXECUTAR INICIALIZAÇÃO
    ======================================================
    */

    async performInitialization() {

        App.startedAt = new Date();

        const startTime = performance.now();

        App.errors = [];

        console.info(

            "Iniciando BuscaBus GTFS Studio..."

        );

        try {


            /*
            ----------------------------------------------
            VERIFICAR DEPENDÊNCIAS
            ----------------------------------------------
            */

            App.validateDependencies();


            /*
            ----------------------------------------------
            LOCALIZAR ELEMENTOS
            ----------------------------------------------
            */

            App.cacheElements();


            /*
            ----------------------------------------------
            CONFIGURAR INFORMAÇÕES
            ----------------------------------------------
            */

            App.configureApplication();


           
            /*
            ----------------------------------------------
            INICIALIZAR ÍCONES
            ----------------------------------------------
            */

            await App.initializeModule(

                "icons",

                () => Utils.refreshIcons()

            );


            /*
            ----------------------------------------------
            INICIALIZAR MENU LATERAL
            ----------------------------------------------
            */

            await App.initializeModule(

                "sidebar",

                () => Sidebar.init()

            );


            /*
            ----------------------------------------------
            INICIALIZAR MAPA
            ----------------------------------------------
            */

            await App.initializeModule(

                "map",

                () => MapManager.init()

            );


            /*
            ----------------------------------------------
            INICIALIZAR API
            ----------------------------------------------
            */

            await App.initializeModule(

                "api",

                () => API.init()

            );

            App.bindEvents();


            /*
            ----------------------------------------------
            INICIALIZAR AUTENTICAÇÃO
            ----------------------------------------------
            */

            await App.initializeModule(

                "auth",

                async () => {

                    const result = await Auth.init();

                    /*
                    A autenticação desabilitada é um
                    estado normal nesta fase do projeto.
                    */

                    if (!Auth.isConfigured()) {

                        return Auth.initialized;

                    }

                    return result;

                }

            );


            /*
            ----------------------------------------------
            ATUALIZAR ÍCONES DA INTERFACE
            ----------------------------------------------
            */

            await App.initializeModule(

                "icons",

                () => Utils.refreshIcons()

            );


            /*
            ----------------------------------------------
            FINALIZAR INICIALIZAÇÃO
            ----------------------------------------------
            */

            App.initialized = true;

            App.ready = Object.values(

                App.modules

            ).every(Boolean);

            App.initializedAt = new Date();

            App.initializationTime = Math.round(

                performance.now() - startTime

            );


            /*
            ----------------------------------------------
            INTEGRAR AUTENTICAÇÃO E BANCO DE DADOS
            ----------------------------------------------
            */

            if (

                Auth.isAuthenticated() &&

                API.isConfigured()

            ) {

                App.connectAndLoadDashboard();

            } else {

                App.clearDashboard();

            }


            App.dispatchReadyEvent();

            if (App.ready) {

                Utils.log(

                    "BuscaBus GTFS Studio inicializado."

                );

            } else {

                console.warn(

                    "Sistema iniciado com pendências.",

                    App.errors

                );

            }

            return App.ready;

        } catch (error) {

            App.initialized = false;

            App.ready = false;

            App.registerError(

                "application",

                error

            );

            console.error(

                "Falha ao inicializar a aplicação.",

                error

            );

            return false;

        }

    },


    /*
    ======================================================
    VERIFICAR DEPENDÊNCIAS
    ======================================================
    */

    validateDependencies() {

        const dependencies = {

            config: typeof CONFIG !== "undefined",

            utils: typeof Utils !== "undefined",

            sidebar: typeof Sidebar !== "undefined",

            map: typeof MapManager !== "undefined",

            api: typeof API !== "undefined",

            auth: typeof Auth !== "undefined"

        };

        const missing = Object.entries(

            dependencies

        )

            .filter(([, available]) => !available)

            .map(([name]) => name);

        App.modules.config = dependencies.config;

        App.modules.utils = dependencies.utils;

        if (missing.length > 0) {

            throw new Error(

                "Dependências não encontradas: " +

                missing.join(", ")

            );

        }

        return true;

    },


    /*
    ======================================================
    LOCALIZAR ELEMENTOS DA INTERFACE
    ======================================================
    */

    cacheElements() {

        const ids = {

            header: "appHeader",

            footer: "appFooter",

            layout: "appLayout",

            sidebar: "sidebar",

            mainContent: "mainContent",

            pageTitle: "pageTitle",

            pageDescription: "pageDescription",

            pageContent: "pageContent",

            appVersion: "appVersion",

            databaseStatus: "databaseStatus",

            lastUpdate: "lastUpdate",

            notificationContainer:

                "notificationContainer"

        };

        Object.entries(ids).forEach(

            ([name, id]) => {

                App.elements[name] =

                    document.getElementById(id);

            }

        );

        const required = [

            "header",

            "layout",

            "sidebar",

            "mainContent",

            "pageContent"

        ];

        const missing = required.filter(

            name => !App.elements[name]

        );

        if (missing.length > 0) {

            throw new Error(

                "Elementos obrigatórios ausentes: " +

                missing.join(", ")

            );

        }

        return true;

    },


    /*
    ======================================================
    OBTER INFORMAÇÕES DA APLICAÇÃO
    ======================================================
    */

    getApplicationInfo() {

        return {

            name:

                CONFIG.APP?.NAME ??

                CONFIG.APP_NAME ??

                "BuscaBus GTFS Studio",

            version:

                CONFIG.APP?.VERSION ??

                CONFIG.APP_VERSION ??

                CONFIG.VERSION ??

                "0.1.0"

        };

    },


    /*
    ======================================================
    CONFIGURAR INFORMAÇÕES DA APLICAÇÃO
    ======================================================
    */

    configureApplication() {

        const info = App.getApplicationInfo();

        document.title = info.name;

        if (App.elements.appVersion) {

            App.elements.appVersion.textContent =

                info.version;

        }

        const footerVersion =

            App.elements.footer?.querySelector(

                "span:last-child"

            );

        if (footerVersion) {

            footerVersion.textContent =

                `Versão ${info.version}`;

        }

        return true;

    },


    /*
    ======================================================
    INICIALIZAR MÓDULO
    ======================================================
    */

    async initializeModule(name, initializer) {

        try {

            const result = await initializer();

            if (result === false) {

                throw new Error(

                    `Módulo ${name} não inicializado.`

                );

            }

            App.modules[name] = true;

            Utils.log(

                `Módulo ${name} inicializado.`

            );

            return true;

        } catch (error) {

            App.modules[name] = false;

            App.registerError(name, error);

            console.error(

                `Erro ao inicializar módulo ${name}:`,

                error

            );

            return false;

        }

    },


    /*
    ======================================================
    CONFIGURAR EVENTOS GLOBAIS
    ======================================================
    */

    bindEvents() {

        if (App.eventsBound) {

            return;

        }


        /*
        --------------------------------------------------
        ALTERAÇÃO DA CONEXÃO COM A INTERNET
        --------------------------------------------------
        */

        window.addEventListener(

            "online",

            () => App.handleOnline()

        );

        window.addEventListener(

            "offline",

            () => App.handleOffline()

        );


        /*
        --------------------------------------------------
        ERROS JAVASCRIPT
        --------------------------------------------------
        */

        window.addEventListener(

            "error",

            event => {

                App.registerError(

                    "javascript",

                    event.error ||

                    event.message

                );

            }

        );


        /*
        --------------------------------------------------
        ERROS DE PROMISE NÃO TRATADOS
        --------------------------------------------------
        */

        window.addEventListener(

            "unhandledrejection",

            event => {

                App.registerError(

                    "promise",

                    event.reason

                );

            }

        );


        /*
        --------------------------------------------------
        ALTERAÇÃO DA AUTENTICAÇÃO
        --------------------------------------------------
        */

        document.addEventListener(

            "auth:change",

            event => {

                App.handleAuthChange(

                    event.detail

                );

            }

        );


        /*
        --------------------------------------------------
        ALTERAÇÃO DA CONEXÃO COM A API
        --------------------------------------------------
        */

        document.addEventListener(

            "api:connectionchange",

            event => {

                App.handleConnectionChange(

                    event.detail

                );

            }

        );


        /*
        --------------------------------------------------
        ALTERAÇÃO DA PÁGINA ATUAL
        --------------------------------------------------
        */

        document.addEventListener(

            "page:change",

            event => {

                App.handlePageChange(

                    event.detail

                );

            }

        );



        App.eventsBound = true;

    },

    
    /*
    ======================================================
    CONEXÃO COM INTERNET RESTABELECIDA
    ======================================================
    */

    handleOnline() {

        Utils.log(

            "Conexão de rede restabelecida."

        );

        if (Auth.initialized) {

            Auth.updateInterface();

        }

        if (

            Auth.isAuthenticated() &&

            API.isConfigured()

        ) {

            App.connectAndLoadDashboard();

        }

        document.dispatchEvent(

            new CustomEvent(

                "app:online"

            )

        );

    },


    /*
    ======================================================
    CONEXÃO COM INTERNET INTERROMPIDA
    ======================================================
    */

    handleOffline() {

        Utils.log(

            "Conexão de rede interrompida."

        );

        App.invalidateConnection();

        if (API.initialized) {

            API.sessionVersion++;

            API.cancelAllRequests();

            API.connectionPromise = null;

            API.lastConnection = null;

            API.updateConnectionStatus(false);

        }

        App.clearDashboard();

        if (Auth.initialized) {

            Auth.setConnectionStatus(

                "disconnected",

                "Sem conexão"

            );

        }

        Utils.warning(

            "Conexão com a internet interrompida."

        );

        document.dispatchEvent(

            new CustomEvent(

                "app:offline"

            )

        );

    },


    /*
    ======================================================
    PROCESSAR ALTERAÇÃO DA PÁGINA
    ======================================================
    */

    handlePageChange(detail = {}) {

        if (detail.page === "dashboard") {

            App.renderDashboard();

            MapManager.invalidateSize();

        }

        Utils.refreshIcons();

    },

   
    /*
    ======================================================
    PROCESSAR ALTERAÇÃO DA AUTENTICAÇÃO
    ======================================================
    */

    handleAuthChange(detail = {}) {

        App.invalidateConnection();

        App.clearDashboard();

        App.clearPrivateData();

        if (!detail.authenticated) {

            Utils.log(

                "Sessão encerrada:",

                detail.reason

            );

            return;

        }

        Utils.log(

            "Sessão autenticada:",

            detail.reason

        );

        if (App.initializing) {

            return;

        }

        App.connectAndLoadDashboard();

    },


    /*
    ======================================================
    LIMPAR DADOS PRIVADOS DA SESSÃO
    ======================================================
    */

    clearPrivateData() {

        if (MapManager.initialized) {

            MapManager.clearAll();

            MapManager.clearShapeCache();

        }

        document.dispatchEvent(

            new CustomEvent(

                "app:clearprivatedata"

            )

        );

        Utils.log(

            "Dados privados da sessão removidos."

        );

        return true;

    },

  
    /*
    ======================================================
    INVALIDAR CONEXÃO ANTERIOR
    ======================================================
    */

    invalidateConnection() {

        App.connectionVersion++;

        App.connectionTask = null;

    },


    /*
    ======================================================
    PROCESSAR ALTERAÇÃO DA CONEXÃO
    ======================================================
    */

    handleConnectionChange(detail = {}) {

        if (!detail.connected) {

            App.clearDashboard();

        }

    },


    /*
    ======================================================
    CONECTAR E CARREGAR DASHBOARD
    ======================================================
    */

    async connectAndLoadDashboard() {

        if (

            !navigator.onLine ||

            !Auth.isAuthenticated() ||

            !API.isConfigured()

        ) {

            App.clearDashboard();

            return false;

        }

        if (App.connectionTask) {

            return App.connectionTask;

        }

        const version = App.connectionVersion;

        const sessionVersion = API.sessionVersion;

        const task = (async () => {

            try {

                const connected =

                    await API.checkConnection();

                if (

                    version !== App.connectionVersion ||

                    sessionVersion !== API.sessionVersion ||

                    !Auth.isAuthenticated()

                ) {

                    return false;

                }

                if (!connected) {

                    App.clearDashboard();

                    return false;

                }

                return await App.loadDashboard();

            } catch (error) {

                if (

                    version === App.connectionVersion &&

                    sessionVersion === API.sessionVersion

                ) {

                    App.registerError(

                        "connection",

                        error

                    );

                    App.clearDashboard();

                }

                return false;

            }

        })();

        App.connectionTask = task;

        try {

            return await task;

        } finally {

            if (App.connectionTask === task) {

                App.connectionTask = null;

            }

        }

    },


    /*
    ======================================================
    CARREGAR DADOS DO DASHBOARD
    ======================================================
    */

    async loadDashboard() {

        if (

            !Auth.isAuthenticated() ||

            !API.connected ||

            !navigator.onLine ||

            App.dashboardLoading

        ) {

            return false;

        }

        const version =

            ++App.dashboardRequestVersion;

        const sessionVersion =

            API.sessionVersion;

        App.dashboardLoading = true;

        try {

            const result =

                await API.getDashboard();

            if (

                version !== App.dashboardRequestVersion ||

                sessionVersion !== API.sessionVersion ||

                !Auth.isAuthenticated() ||

                !API.connected

            ) {

                return false;

            }

            if (

                !App.validateDashboardData(

                    result.data

                )

            ) {

                throw new Error(

                    "Dados do dashboard inválidos."

                );

            }

            App.dashboardData = {

                ...result.data

            };

            App.dashboardLastUpdate =

                new Date().toISOString();

            App.renderDashboard();

            Utils.log(

                "Dashboard atualizado com sucesso."

            );

            document.dispatchEvent(

                new CustomEvent(

                    "dashboard:updated",

                    {

                        detail: {

                            lastUpdate:

                                App.dashboardLastUpdate

                        }

                    }

                )

            );

            return true;

        } catch (error) {

            if (

                version === App.dashboardRequestVersion &&

                sessionVersion === API.sessionVersion

            ) {

                App.clearDashboard();

                App.registerError(

                    "dashboard",

                    error

                );

                Utils.warning(

                    "Não foi possível atualizar o dashboard."

                );

            }

            return false;

        } finally {

            if (

                version === App.dashboardRequestVersion

            ) {

                App.dashboardLoading = false;

            }

        }

    },


    /*
    ======================================================
    VALIDAR DADOS DO DASHBOARD
    ======================================================
    */

    validateDashboardData(data) {

        if (

            !data ||

            typeof data !== "object" ||

            Array.isArray(data)

        ) {

            return false;

        }

        return Object.values(

            App.dashboardFields

        ).every(field => {

            return (

                Number.isSafeInteger(data[field]) &&

                data[field] >= 0

            );

        });

    },


    /*
    ======================================================
    EXIBIR DADOS DO DASHBOARD
    ======================================================
    */

    renderDashboard() {

        const formatter =

            new Intl.NumberFormat("pt-BR");

        Object.entries(

            App.dashboardFields

        ).forEach(([id, field]) => {

            const element =

                document.getElementById(id);

            if (!element) {

                return;

            }

            const value =

                App.dashboardData?.[field];

            element.textContent =

                Number.isSafeInteger(value) &&

                value >= 0

                    ? formatter.format(value)

                    : "—";

        });


        /*
        --------------------------------------------------
        ATUALIZAR DATA DA ÚLTIMA CONSULTA
        --------------------------------------------------
        */

        const lastUpdate =

            document.getElementById("lastUpdate");

        if (lastUpdate) {

            lastUpdate.textContent =

                App.dashboardLastUpdate

                    ? new Date(

                        App.dashboardLastUpdate

                    ).toLocaleString("pt-BR")

                    : "—";

        }

        const databaseStatus =

            document.getElementById("databaseStatus");

        if (databaseStatus) {

            databaseStatus.textContent =

                API.connected && Auth.isAuthenticated()

                    ? "Conectado"

                    : "Não conectado";

        }

    },


    /*
    ======================================================
    LIMPAR DADOS DO DASHBOARD
    ======================================================
    */

    clearDashboard() {

        App.dashboardRequestVersion++;

        App.dashboardData = null;

        App.dashboardLoading = false;

        App.dashboardLastUpdate = null;

        App.renderDashboard();

    },


    /*
    ======================================================
    ATUALIZAR DASHBOARD MANUALMENTE
    ======================================================
    */

    async refreshDashboard() {

        if (!Auth.requireAuthentication()) {

            return false;

        }

        if (!API.connected) {

            return App.connectAndLoadDashboard();

        }

        return App.loadDashboard();

    },


    /*
    ======================================================
    CONSULTAR ESTADO DO DASHBOARD
    ======================================================
    */

    getDashboardStatus() {

        return {

            loading:

                App.dashboardLoading,

            hasData:

                App.dashboardData !== null,

            lastUpdate:

                App.dashboardLastUpdate,

            connected:

                API.connected,

            authenticated:

                Auth.isAuthenticated(),

            data:

                App.dashboardData

                    ? { ...App.dashboardData }

                    : null

        };

    },


    /*
    ======================================================
    REGISTRAR ERRO
    ======================================================
    */

    registerError(module, error) {

        const message =

            error?.message ||

            (

                typeof error === "string"

                    ? error

                    : "Erro não identificado."

            );

        App.errors.push({

            module,

            message,

            date: new Date().toISOString()

        });


        /*
        --------------------------------------------------
        LIMITAR HISTÓRICO DE ERROS
        --------------------------------------------------
        */

        if (App.errors.length > 50) {

            App.errors.shift();

        }

    },


    /*
    ======================================================
    CONSULTAR ERROS REGISTRADOS
    ======================================================
    */

    getErrors() {

        return App.errors.map(

            error => ({ ...error })

        );

    },


    /*
    ======================================================
    LIMPAR HISTÓRICO DE ERROS
    ======================================================
    */

    clearErrors() {

        App.errors = [];

        return true;

    },


    /*
    ======================================================
    NOTIFICAR INICIALIZAÇÃO CONCLUÍDA
    ======================================================
    */

    dispatchReadyEvent() {

        document.dispatchEvent(

            new CustomEvent(

                "app:ready",

                {

                    detail: App.getStatus()

                }

            )

        );

    },


    /*
    ======================================================
    CONSULTAR ESTADO DA APLICAÇÃO
    ======================================================
    */

    getStatus() {

        const info = App.getApplicationInfo();

        return {

            name: info.name,

            version: info.version,

            initialized: App.initialized,

            initializing: App.initializing,

            ready: App.ready,

            online: navigator.onLine,

            startedAt:

                App.startedAt?.toISOString() ??

                null,

            initializedAt:

                App.initializedAt?.toISOString() ??

                null,

            initializationTime:

                App.initializationTime,

            modules: {

                ...App.modules

            },

            authenticated:

                typeof Auth !== "undefined"

                    ? Auth.isAuthenticated()

                    : false,

            apiConnected:

                typeof API !== "undefined"

                    ? API.connected

                    : false,

            errors: App.errors.length

        };

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL
==========================================================
*/

window.App = App;


/*
==========================================================
INICIALIZAÇÃO CENTRALIZADA DO SISTEMA
==========================================================
*/

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => App.init(),

        { once: true }

    );

} else {

    App.init();

}
