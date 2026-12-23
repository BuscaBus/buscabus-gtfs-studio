
/*
==========================================================
BUSCABUS GTFS STUDIO
AUTENTICAÇÃO GOOGLE
==========================================================
*/

"use strict";


const Auth = {


    /*
    ======================================================
    ESTADO DA AUTENTICAÇÃO
    ======================================================
    */

    initialized: false,

    ready: false,

    authenticating: false,

    tokenClient: null,

    accessToken: null,

    expiresAt: 0,

    expirationTimer: null,

    requestTimer: null,

    googleLibraryPromise: null,


    /*
    ======================================================
    ELEMENTOS DA INTERFACE
    ======================================================
    */

    elements: {

        loginButton: null,

        connectionStatus: null,

        connectionText: null,

        databaseStatus: null

    },


    /*
    ======================================================
    INICIALIZAR AUTENTICAÇÃO
    ======================================================
    */

    async init() {

        if (Auth.initialized) {

            return Auth.ready;

        }

        Auth.elements.loginButton =

            Utils.getElement("btnLogin");

        Auth.elements.connectionStatus =

            Utils.getElement("connectionStatus");

        Auth.elements.connectionText =

            Utils.getElement("connectionText");

        Auth.elements.databaseStatus =

            Utils.getElement("databaseStatus");

        if (!Auth.elements.loginButton) {

            Utils.logError(

                "Botão de autenticação não encontrado."

            );

            return false;

        }

        Auth.bindEvents();

        Auth.initialized = true;


        /*
        --------------------------------------------------
        VERIFICAR CONFIGURAÇÕES
        --------------------------------------------------
        */

        if (!Auth.isConfigured()) {

            Auth.clearSession();

            Auth.updateInterface();

            Utils.log(

                "Autenticação Google aguardando configuração."

            );

            return false;

        }


        /*
        --------------------------------------------------
        CARREGAR GOOGLE IDENTITY SERVICES
        --------------------------------------------------
        */

        try {

            await Auth.loadGoogleLibrary();

            Auth.createTokenClient();

            Auth.ready = true;

            Auth.restoreSession();

            Auth.updateInterface();

            Utils.log(

                "Autenticação Google inicializada."

            );

            return true;

        } catch (error) {

            Auth.ready = false;

            Auth.updateInterface();

            Utils.logError(

                "Erro ao inicializar autenticação.",

                error

            );

            return false;

        }

    },


    /*
    ======================================================
    VERIFICAR CONFIGURAÇÃO
    ======================================================
    */

    isConfigured() {

        return (

            CONFIG.AUTH.ENABLED === true &&

            typeof CONFIG.AUTH.CLIENT_ID === "string" &&

            CONFIG.AUTH.CLIENT_ID.trim().length > 0 &&

            Array.isArray(CONFIG.AUTH.SCOPES) &&

            CONFIG.AUTH.SCOPES.length > 0

        );

    },


    /*
    ======================================================
    CARREGAR BIBLIOTECA GOOGLE
    ======================================================
    */

    loadGoogleLibrary() {

        if (

            window.google?.accounts?.oauth2

        ) {

            return Promise.resolve(true);

        }

        if (Auth.googleLibraryPromise) {

            return Auth.googleLibraryPromise;

        }

        Auth.googleLibraryPromise = new Promise(

            (resolve, reject) => {

                const script =

                    document.createElement("script");

                script.src =

                    "https://accounts.google.com/gsi/client";

                script.async = true;

                script.defer = true;

                const timeout = setTimeout(() => {

                    script.remove();

                    reject(

                        new Error(

                            "Tempo limite ao carregar biblioteca Google."

                        )

                    );

                }, 15000);

                script.onload = () => {

                    clearTimeout(timeout);

                    if (

                        window.google?.accounts?.oauth2

                    ) {

                        resolve(true);

                    } else {

                        script.remove();

                        reject(

                            new Error(

                                "Google Identity Services indisponível."

                            )

                        );

                    }

                };

                script.onerror = () => {

                    clearTimeout(timeout);

                    script.remove();

                    reject(

                        new Error(

                            "Falha ao carregar biblioteca Google."

                        )

                    );

                };

                document.head.appendChild(script);

            }

        ).catch(error => {

            Auth.googleLibraryPromise = null;

            throw error;

        });

        return Auth.googleLibraryPromise;

    },


    /*
    ======================================================
    CRIAR CLIENTE OAUTH
    ======================================================
    */

    createTokenClient() {

        Auth.tokenClient =

            google.accounts.oauth2.initTokenClient({

                client_id:

                    CONFIG.AUTH.CLIENT_ID,

                scope:

                    CONFIG.AUTH.SCOPES.join(" "),

                include_granted_scopes: false,

                callback: response => {

                    Auth.handleTokenResponse(response);

                },

                error_callback: error => {

                    Auth.handleAuthError(error);

                }

            });

    },


    /*
    ======================================================
    CONFIGURAR EVENTOS
    ======================================================
    */

    bindEvents() {

        Auth.elements.loginButton.addEventListener(

            "click",

            () => {

                if (Auth.isAuthenticated()) {

                    Auth.logout();

                } else {

                    Auth.login();

                }

            }

        );

        document.addEventListener(

            "visibilitychange",

            () => {

                if (

                    !document.hidden &&

                    Auth.accessToken &&

                    !Auth.isAuthenticated()

                ) {

                    Auth.expireSession();

                }

            }

        );

    },


    /*
    ======================================================
    REALIZAR LOGIN
    ======================================================
    */

    login() {

        if (

            !Auth.ready ||

            !Auth.tokenClient ||

            Auth.authenticating

        ) {

            return false;

        }

        Auth.authenticating = true;

        Auth.updateInterface();

        try {

            Auth.requestTimer = setTimeout(() => {

                Auth.handleAuthError({

                    type: "timeout"

                });

            }, 120000);

            Auth.tokenClient.requestAccessToken({

                prompt: "select_account"

            });

            return true;

        } catch (error) {

            Auth.handleAuthError(error);

            return false;

        }

    },


    /*
    ======================================================
    PROCESSAR RESPOSTA DO GOOGLE
    ======================================================
    */

    handleTokenResponse(response) {

        if (!Auth.authenticating) {

            return;

        }

        clearTimeout(Auth.requestTimer);

        Auth.authenticating = false;

        if (

            !response ||

            response.error ||

            !response.access_token

        ) {

            Auth.handleAuthError(response);

            return false;

        }


        /*
        --------------------------------------------------
        VALIDAR PERMISSÕES CONCEDIDAS
        --------------------------------------------------
        */

        const grantedScopes =

            google.accounts.oauth2.hasGrantedAllScopes(

                response,

                ...CONFIG.AUTH.SCOPES

            );

        if (!grantedScopes) {

            Auth.handleAuthError({

                type: "insufficient_scopes"

            });

            return false;

        }


        /*
        --------------------------------------------------
        VALIDAR TEMPO DE EXPIRAÇÃO
        --------------------------------------------------
        */

        const expiresIn =

            Number(response.expires_in);

        if (

            !Number.isFinite(expiresIn) ||

            expiresIn <=

                CONFIG.AUTH.TOKEN_EXPIRATION_MARGIN

        ) {

            Auth.handleAuthError({

                type: "invalid_expiration"

            });

            return false;

        }


        /*
        --------------------------------------------------
        ARMAZENAR SESSÃO
        --------------------------------------------------
        */

        Auth.accessToken =

            response.access_token;

        Auth.expiresAt =

            Date.now() + expiresIn * 1000;

        Auth.saveSession();

        Auth.scheduleExpiration();

        Auth.updateInterface();

        Auth.dispatchAuthChange("login");

        Utils.log(

            "Sessão Google iniciada com sucesso."

        );

        return true;

    },


    /*
    ======================================================
    TRATAR ERROS DE AUTENTICAÇÃO
    ======================================================
    */

    handleAuthError(error) {

        clearTimeout(Auth.requestTimer);

        Auth.authenticating = false;

        const type =

            error?.type ||

            error?.error ||

            "unknown_error";

        Auth.updateInterface();

        Utils.logError(

            "Falha na autenticação:",

            type

        );

        if (type === "popup_closed") {

            Utils.warning(

                "Autenticação cancelada."

            );

        } else if (

            type === "popup_failed_to_open"

        ) {

            Utils.warning(

                "Permita a abertura de pop-ups para entrar."

            );

        } else if (

            type === "insufficient_scopes"

        ) {

            Utils.warning(

                "As permissões necessárias não foram concedidas."

            );

        } else {

            Utils.warning(

                "Não foi possível realizar a autenticação Google."

            );

        }

    },


    /*
    ======================================================
    SALVAR SESSÃO NO NAVEGADOR
    ======================================================
    */

    saveSession() {

        if (!Auth.isAuthenticated()) {

            return false;

        }

        try {

            sessionStorage.setItem(

                CONFIG.AUTH.SESSION_STORAGE_KEY,

                JSON.stringify({

                    accessToken:

                        Auth.accessToken,

                    expiresAt:

                        Auth.expiresAt,

                    clientId:

                        CONFIG.AUTH.CLIENT_ID,

                    scopes:

                        [...CONFIG.AUTH.SCOPES]

                            .sort()

                            .join(" ")

                })

            );

            return true;

        } catch (error) {

            Utils.logError(

                "Não foi possível salvar a sessão.",

                error

            );

            return false;

        }

    },


    /*
    ======================================================
    RESTAURAR SESSÃO
    ======================================================
    */

    restoreSession() {

        try {

            const stored = sessionStorage.getItem(

                CONFIG.AUTH.SESSION_STORAGE_KEY

            );

            if (!stored) {

                return false;

            }

            const session = JSON.parse(stored);

            const expectedScopes =

                [...CONFIG.AUTH.SCOPES]

                    .sort()

                    .join(" ");

            if (

                !session ||

                typeof session.accessToken !== "string" ||

                !session.accessToken ||

                !Number.isFinite(session.expiresAt) ||

                session.clientId !== CONFIG.AUTH.CLIENT_ID ||

                session.scopes !== expectedScopes

            ) {

                Auth.clearSession();

                return false;

            }

            Auth.accessToken = session.accessToken;

            Auth.expiresAt = session.expiresAt;

            if (!Auth.isAuthenticated()) {

                Auth.clearSession();

                return false;

            }

            Auth.scheduleExpiration();

            Auth.dispatchAuthChange("restore");

            return true;

        } catch (error) {

            Auth.clearSession();

            Utils.logError(

                "Erro ao restaurar sessão.",

                error

            );

            return false;

        }

    },


    /*
    ======================================================
    LIMPAR SESSÃO
    ======================================================
    */

    clearSession() {

        clearTimeout(Auth.expirationTimer);

        clearTimeout(Auth.requestTimer);

        Auth.expirationTimer = null;

        Auth.requestTimer = null;

        Auth.accessToken = null;

        Auth.expiresAt = 0;

        Auth.authenticating = false;

        try {

            sessionStorage.removeItem(

                CONFIG.AUTH.SESSION_STORAGE_KEY

            );

        } catch (error) {

            Utils.logError(

                "Erro ao limpar armazenamento da sessão.",

                error

            );

        }

    },


    /*
    ======================================================
    VERIFICAR AUTENTICAÇÃO
    ======================================================
    */

    isAuthenticated() {

        const margin =

            CONFIG.AUTH.TOKEN_EXPIRATION_MARGIN

                * 1000;

        return Boolean(

            Auth.isConfigured() &&

            Auth.accessToken &&

            Number.isFinite(Auth.expiresAt) &&

            Date.now() < Auth.expiresAt - margin

        );

    },


    /*
    ======================================================
    OBTER TOKEN DE ACESSO
    ======================================================
    */

    getAccessToken() {

        if (!Auth.isAuthenticated()) {

            if (Auth.accessToken) {

                Auth.expireSession();

            }

            return null;

        }

        return Auth.accessToken;

    },


    /*
    ======================================================
    OBTER TEMPO RESTANTE DA SESSÃO
    ======================================================
    */

    getRemainingSeconds() {

        if (!Auth.isAuthenticated()) {

            return 0;

        }

        return Math.max(

            0,

            Math.floor(

                (Auth.expiresAt - Date.now()) / 1000

            ) - CONFIG.AUTH.TOKEN_EXPIRATION_MARGIN

        );

    },


    /*
    ======================================================
    PROGRAMAR EXPIRAÇÃO DA SESSÃO
    ======================================================
    */

    scheduleExpiration() {

        clearTimeout(Auth.expirationTimer);

        const remaining =

            Auth.expiresAt -

            Date.now() -

            CONFIG.AUTH.TOKEN_EXPIRATION_MARGIN * 1000;

        if (remaining <= 0) {

            Auth.expireSession();

            return;

        }

        Auth.expirationTimer = setTimeout(

            () => {

                Auth.expireSession();

            },

            remaining

        );

    },


    /*
    ======================================================
    EXPIRAR SESSÃO
    ======================================================
    */

    expireSession() {

        const hadSession =

            Boolean(Auth.accessToken);

        Auth.clearSession();

        Auth.updateInterface();

        if (hadSession) {

            Auth.dispatchAuthChange("expired");

            Utils.warning(

                "Sua sessão expirou. Entre novamente."

            );

        }

    },


    /*
    ======================================================
    ENCERRAR SESSÃO
    ======================================================
    */

    logout() {

        const token = Auth.accessToken;

        Auth.clearSession();

        Auth.updateInterface();

        Auth.dispatchAuthChange("logout");

        if (

            token &&

            window.google?.accounts?.oauth2

        ) {

            try {

                google.accounts.oauth2.revoke(

                    token,

                    response => {

                        if (response?.error) {

                            Utils.logError(

                                "Não foi possível revogar o token."

                            );

                        } else {

                            Utils.log(

                                "Token Google revogado."

                            );

                        }

                    }

                );

            } catch (error) {

                Utils.logError(

                    "Erro ao revogar token Google.",

                    error

                );

            }

        }

        Utils.log(

            "Sessão local encerrada."

        );

        return true;

    },


    /*
    ======================================================
    TRATAR ACESSO NÃO AUTORIZADO
    ======================================================
    */

    handleUnauthorized() {

        Auth.clearSession();

        Auth.updateInterface();

        Auth.dispatchAuthChange("unauthorized");

        Utils.warning(

            "Sessão inválida ou expirada. Entre novamente."

        );

    },


    /*
    ======================================================
    VERIFICAR ACESSO A FUNCIONALIDADES
    ======================================================
    */

    requireAuthentication() {

        if (Auth.isAuthenticated()) {

            return true;

        }

        Utils.warning(

            "Entre com sua conta Google para continuar."

        );

        return false;

    },


    /*
    ======================================================
    ATUALIZAR INTERFACE
    ======================================================
    */

    updateInterface() {

        const button =

            Auth.elements.loginButton;

        const authenticated =

            Auth.isAuthenticated();

        if (!button) {

            return;

        }


        /*
        --------------------------------------------------
        ATUALIZIZAR BOTÃO ENTRAR / SAIR
        --------------------------------------------------
        */

        button.disabled =

            !Auth.ready ||

            Auth.authenticating;

        let label = "Entrar";

        let icon = "user-circle";

        if (Auth.authenticating) {

            label = "Conectando...";

            icon = "loader-circle";

        } else if (authenticated) {

            label = "Sair";

            icon = "log-out";

        }

        button.innerHTML = `

            <i data-lucide="${icon}"></i>

            <span>${label}</span>

        `;

        button.setAttribute(

            "aria-label",

            label

        );

        button.title = !Auth.isConfigured()

            ? "Autenticação aguardando configuração"

            : label;


        /*
        --------------------------------------------------
        ATUALIZAR STATUS DA CONEXÃO
        --------------------------------------------------
        */

        if (Auth.authenticating) {

            Auth.setConnectionStatus(

                "connecting",

                "Autenticando..."

            );

        } else if (authenticated) {

            Auth.setConnectionStatus(

                "connecting",

                "Autenticado"

            );

        } else {

            Auth.setConnectionStatus(

                "disconnected",

                "Desconectado"

            );

        }

        if (Auth.elements.databaseStatus) {

            Auth.elements.databaseStatus.textContent =

                authenticated

                    ? "Aguardando conexão com a API"

                    : "Não conectado";

        }

        Utils.refreshIcons();

    },


    /*
    ======================================================
    ATUALIZAR INDICADOR DE CONEXÃO
    ======================================================
    */

    setConnectionStatus(status, message) {

        const element =

            Auth.elements.connectionStatus;

        if (element) {

            element.classList.remove(

                "connected",

                "connecting",

                "disconnected"

            );

            if (

                [

                    "connected",

                    "connecting",

                    "disconnected"

                ].includes(status)

            ) {

                element.classList.add(status);

            }

        }

        if (Auth.elements.connectionText) {

            Auth.elements.connectionText.textContent =

                message;

        }

    },


    /*
    ======================================================
    NOTIFICAR ALTERAÇÃO DE AUTENTICAÇÃO
    ======================================================
    */

    dispatchAuthChange(reason) {

        document.dispatchEvent(

            new CustomEvent(

                "auth:change",

                {

                    detail: {

                        authenticated:

                            Auth.isAuthenticated(),

                        reason

                    }

                }

            )

        );

    },


    /*
    ======================================================
    OBTER INFORMAÇÕES DA SESSÃO
    ======================================================
    */

    getSessionInfo() {

        return {

            initialized:

                Auth.initialized,

            configured:

                Auth.isConfigured(),

            ready:

                Auth.ready,

            authenticated:

                Auth.isAuthenticated(),

            authenticating:

                Auth.authenticating,

            expiresAt:

                Auth.expiresAt > 0

                    ? new Date(

                        Auth.expiresAt

                    ).toISOString()

                    : null,

            remainingSeconds:

                Auth.getRemainingSeconds()

        };

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL
==========================================================
*/

window.Auth = Auth;


