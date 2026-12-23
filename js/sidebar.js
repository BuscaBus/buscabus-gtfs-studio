
/*
==========================================================
BUSCABUS GTFS STUDIO
MENU LATERAL E NAVEGAÇÃO
==========================================================
*/

"use strict";


const Sidebar = {


    /*
    ======================================================
    ESTADO DO MENU LATERAL
    ======================================================
    */

    initialized: false,

    collapsed: false,

    currentPage: CONFIG.UI.DEFAULT_PAGE,

    dashboardElement: null,

    moduleContainer: null,

    resizeTimer: null,

    navigationController: null,

    navigationId: 0,

    mobileMedia: null,

    desktopCollapsed: false,


    /*
    ======================================================
    ELEMENTOS DA INTERFACE
    ======================================================
    */

    elements: {

        sidebar: null,

        navigation: null,

        toggleButton: null,

        pageTitle: null,

        pageDescription: null,

        pageContent: null

    },


    /*
    ======================================================
    INICIALIZAR MENU LATERAL
    ======================================================
    */

    init() {

        if (Sidebar.initialized) {

            return true;

        }

        Sidebar.elements.sidebar =

            Utils.getElement("sidebar");

        Sidebar.elements.navigation =

            Utils.getElement("sidebarNav");

        Sidebar.elements.toggleButton =

            Utils.getElement("btnToggleSidebar");

        Sidebar.elements.pageTitle =

            Utils.getElement("pageTitle");

        Sidebar.elements.pageDescription =

            Utils.getElement("pageDescription");

        Sidebar.elements.pageContent =

            Utils.getElement("pageContent");

        Sidebar.dashboardElement =

            Utils.getElement("dashboard");


        /*
        --------------------------------------------------
        VALIDAR ELEMENTOS OBRIGATÓRIOS
        --------------------------------------------------
        */

        const validElements = Object.values(

            Sidebar.elements

        ).every(Boolean);

        if (

            !validElements ||

            !Sidebar.dashboardElement

        ) {

            Utils.logError(

                "Elementos do menu lateral não encontrados."

            );

            return false;

        }


        /*
        --------------------------------------------------
        CRIAR ÁREA PARA OS DEMAIS MÓDULOS
        --------------------------------------------------
        */

        Sidebar.createModuleContainer();


        /*
        --------------------------------------------------
        CONFIGURAR RESPONSIVIDADE
        --------------------------------------------------
        */

        Sidebar.mobileMedia = window.matchMedia(

            `(max-width: ${CONFIG.UI.SIDEBAR_BREAKPOINT}px)`

        );


        /*
        --------------------------------------------------
        RESTAURAR PREFERÊNCIA DO USUÁRIO
        --------------------------------------------------
        */

        Sidebar.restoreState();


        /*
        --------------------------------------------------
        CONFIGURAR EVENTOS
        --------------------------------------------------
        */

        Sidebar.bindEvents();

        Sidebar.updateActiveItem(

            Sidebar.currentPage

        );

        Sidebar.updatePageHeader(

            Sidebar.currentPage

        );

        Sidebar.initialized = true;

        Utils.refreshIcons();

        Utils.log(

            "Menu lateral inicializado com sucesso."

        );

        return true;

    },


    /*
    ======================================================
    CRIAR CONTAINER DOS MÓDULOS
    ======================================================
    */

    createModuleContainer() {

        let container =

            Utils.getElement("moduleContent");

        if (!container) {

            container =

                document.createElement("div");

            container.id = "moduleContent";

            container.className = "module-content";

            container.hidden = true;

            Sidebar.elements.pageContent.appendChild(

                container

            );

        }

        Sidebar.moduleContainer = container;

    },


    /*
    ======================================================
    VERIFICAR SE ESTÁ EM DISPOSITIVO MÓVEL
    ======================================================
    */

    isMobile() {

        return Sidebar.mobileMedia

            ? Sidebar.mobileMedia.matches

            : window.innerWidth <=

                CONFIG.UI.SIDEBAR_BREAKPOINT;

    },


    /*
    ======================================================
    RESTAURAR ESTADO DO MENU
    ======================================================
    */

    restoreState() {

        const savedState = Utils.getLocalStorage(

            CONFIG.UI.SIDEBAR_STORAGE_KEY,

            false

        );

        Sidebar.desktopCollapsed =

            savedState === true;

        Sidebar.setCollapsed(

            Sidebar.isMobile()

                ? true

                : Sidebar.desktopCollapsed,

            false

        );

    },


    /*
    ======================================================
    SALVAR ESTADO DO MENU
    ======================================================
    */

    saveState() {

        if (Sidebar.isMobile()) {

            return;

        }

        Sidebar.desktopCollapsed =

            Sidebar.collapsed;

        Utils.setLocalStorage(

            CONFIG.UI.SIDEBAR_STORAGE_KEY,

            Sidebar.desktopCollapsed

        );

    },


    /*
    ======================================================
    DEFINIR ESTADO DO MENU
    ======================================================
    */

    setCollapsed(collapsed, save = true) {

        if (!Sidebar.elements.sidebar) {

            return;

        }

        Sidebar.collapsed = Boolean(collapsed);

        Sidebar.elements.sidebar.classList.toggle(

            "collapsed",

            Sidebar.collapsed

        );


        /*
        --------------------------------------------------
        ATUALIZAR ACESSIBILIDADE
        --------------------------------------------------
        */

        Sidebar.elements.toggleButton.setAttribute(

            "aria-expanded",

            String(!Sidebar.collapsed)

        );

        const buttonLabel = Sidebar.collapsed

            ? "Expandir menu lateral"

            : "Recolher menu lateral";

        Sidebar.elements.toggleButton.title =

            buttonLabel;

        Sidebar.elements.toggleButton.setAttribute(

            "aria-label",

            buttonLabel

        );


        /*
        --------------------------------------------------
        CONTROLAR ACESSIBILIDADE EM TELAS MENORES
        --------------------------------------------------
        */

        const mobileHidden =

            Sidebar.isMobile() &&

            Sidebar.collapsed;

        Sidebar.elements.sidebar.inert =

            mobileHidden;


        /*
        --------------------------------------------------
        SALVAR PREFERÊNCIA
        --------------------------------------------------
        */

        if (save) {

            Sidebar.saveState();

        }


        /*
        --------------------------------------------------
        INFORMAR ALTERAÇÃO DO MENU
        --------------------------------------------------
        */

        Sidebar.dispatchResizeEvent();

    },


    /*
    ======================================================
    ALTERNAR MENU LATERAL
    ======================================================
    */

    toggle() {

        Sidebar.setCollapsed(

            !Sidebar.collapsed

        );

    },


    /*
    ======================================================
    EXPANDIR MENU
    ======================================================
    */

    expand() {

        Sidebar.setCollapsed(false);

    },


    /*
    ======================================================
    RECOLHER MENU
    ======================================================
    */

    collapse() {

        Sidebar.setCollapsed(true);

    },


    /*
    ======================================================
    NOTIFICAR ALTERAÇÃO DE DIMENSIONAMENTO
    ======================================================
    */

    dispatchResizeEvent() {

        clearTimeout(

            Sidebar.resizeTimer

        );

        Sidebar.resizeTimer = setTimeout(() => {

            document.dispatchEvent(

                new CustomEvent(

                    "sidebar:resize",

                    {

                        detail: {

                            collapsed:

                                Sidebar.collapsed

                        }

                    }

                )

            );

        }, CONFIG.UI.SIDEBAR_TRANSITION + 50);

    },


    /*
    ======================================================
    CONFIGURAR EVENTOS
    ======================================================
    */

    bindEvents() {


        /*
        --------------------------------------------------
        BOTÃO DO CABEÇALHO
        --------------------------------------------------
        */

        Sidebar.elements.toggleButton

            .addEventListener("click", () => {

                Sidebar.toggle();

            });


        /*
        --------------------------------------------------
        ITENS DE NAVEGAÇÃO
        --------------------------------------------------
        */

        const items = Utils.queryAll(

            ".nav-item[data-page]",

            Sidebar.elements.navigation

        );

        items.forEach(item => {

            const page = item.dataset.page;

            const configuration =

                CONFIG.PAGES[page];

            if (configuration) {

                item.title = configuration.TITLE;

                item.setAttribute(

                    "aria-label",

                    configuration.TITLE

                );

            }

        });


        /*
        --------------------------------------------------
        CLIQUE NOS MÓDULOS
        --------------------------------------------------
        */

        Sidebar.elements.navigation

            .addEventListener("click", event => {

                const item = event.target.closest(

                    ".nav-item[data-page]"

                );

                if (!item || item.disabled) {

                    return;

                }

                Sidebar.navigate(

                    item.dataset.page

                );

            });


        /*
        --------------------------------------------------
        ALTERAÇÃO DE TAMANHO DA TELA
        --------------------------------------------------
        */

        Sidebar.mobileMedia.addEventListener(

            "change",

            event => {

                Sidebar.setCollapsed(

                    event.matches

                        ? true

                        : Sidebar.desktopCollapsed,

                    false

                );

            }

        );


        /*
        --------------------------------------------------
        FECHAR MENU MÓVEL AO CLICAR FORA
        --------------------------------------------------
        */

        document.addEventListener(

            "click",

            event => {

                if (

                    !Sidebar.isMobile() ||

                    Sidebar.collapsed

                ) {

                    return;

                }

                const insideSidebar =

                    Sidebar.elements.sidebar.contains(

                        event.target

                    );

                const insideButton =

                    Sidebar.elements.toggleButton.contains(

                        event.target

                    );

                if (!insideSidebar && !insideButton) {

                    Sidebar.setCollapsed(

                        true,

                        false

                    );

                }

            }

        );


        /*
        --------------------------------------------------
        FECHAR MENU MÓVEL COM ESC
        --------------------------------------------------
        */

        document.addEventListener(

            "keydown",

            event => {

                if (

                    event.key === "Escape" &&

                    Sidebar.isMobile() &&

                    !Sidebar.collapsed

                ) {

                    Sidebar.elements.toggleButton.focus();

                    Sidebar.setCollapsed(

                        true,

                        false

                    );

                }

            }

        );

    },


    /*
    ======================================================
    ATUALIZAR ITEM SELECIONADO
    ======================================================
    */

    updateActiveItem(page) {

        const items = Utils.queryAll(

            ".nav-item[data-page]",

            Sidebar.elements.navigation

        );

        items.forEach(item => {

            const active =

                item.dataset.page === page;

            item.classList.toggle(

                "active",

                active

            );

            if (active) {

                item.setAttribute(

                    "aria-current",

                    "page"

                );

            } else {

                item.removeAttribute(

                    "aria-current"

                );

            }

        });

    },


    /*
    ======================================================
    ATUALIZAR CABEÇALHO DA PÁGINA
    ======================================================
    */

    updatePageHeader(page) {

        const configuration =

            CONFIG.PAGES[page];

        if (!configuration) {

            return;

        }

        Sidebar.elements.pageTitle.textContent =

            configuration.TITLE;

        Sidebar.elements.pageDescription.textContent =

            configuration.DESCRIPTION;

        document.title =

            `${configuration.TITLE} | ${CONFIG.APP.NAME}`;

    },


    /*
    ======================================================
    NAVEGAR ENTRE OS MÓDULOS
    ======================================================
    */

    async navigate(page, options = {}) {

        if (!Sidebar.initialized) {

            return false;

        }

        if (!Object.hasOwn(CONFIG.PAGES, page)) {

            Utils.warning(

                "Módulo não encontrado."

            );

            return false;

        }

        const previousPage =

            Sidebar.currentPage;


        /*
        --------------------------------------------------
        EVITAR RECARREGAMENTO DESNECESSÁRIO
        --------------------------------------------------
        */

        if (

            page === previousPage &&

            !options.force

        ) {

            if (Sidebar.isMobile()) {

                Sidebar.elements.toggleButton.focus();

                Sidebar.setCollapsed(true, false);

            }

            return true;

        }


        /*
        --------------------------------------------------
        EVENTO ANTERIOR À NAVEGAÇÃO
        --------------------------------------------------
        */

        const beforeNavigate = new CustomEvent(

            "page:beforechange",

            {

                cancelable: true,

                detail: {

                    previousPage,

                    page

                }

            }

        );

        if (!document.dispatchEvent(beforeNavigate)) {

            return false;

        }


        /*
        --------------------------------------------------
        CANCELAR CARREGAMENTO ANTERIOR
        --------------------------------------------------
        */

        Sidebar.navigationController?.abort();

        Sidebar.navigationController =

            new AbortController();

        const navigationId =

            ++Sidebar.navigationId;


        /*
        --------------------------------------------------
        ATUALIZAR ESTADO DA INTERFACE
        --------------------------------------------------
        */

        Sidebar.currentPage = page;

        Sidebar.updateActiveItem(page);

        Sidebar.updatePageHeader(page);


        /*
        --------------------------------------------------
        EXIBIR PÁGINA SELECIONADA
        --------------------------------------------------
        */

        let loaded = true;

        if (page === "dashboard") {

            Sidebar.showDashboard();

        } else {

            loaded = await Sidebar.loadModule(

                page,

                navigationId,

                Sidebar.navigationController.signal

            );

        }


        /*
        --------------------------------------------------
        IGNORAR NAVEGAÇÕES SUBSTITUÍDAS
        --------------------------------------------------
        */

        if (

            navigationId !==

            Sidebar.navigationId

        ) {

            return false;

        }


        /*
        --------------------------------------------------
        FECHAR MENU EM TELAS MENORES
        --------------------------------------------------
        */

        if (Sidebar.isMobile()) {

            Sidebar.elements.toggleButton.focus();

            Sidebar.setCollapsed(true, false);

        }


        /*
        --------------------------------------------------
        ATUALIZIZAR ÍCONES
        --------------------------------------------------
        */

        Utils.refreshIcons();


        /*
        --------------------------------------------------
        EVENTO DE ALTERAÇÃO DE PÁGINA
        --------------------------------------------------
        */

        document.dispatchEvent(

            new CustomEvent(

                "page:change",

                {

                    detail: {

                        previousPage,

                        page,

                        loaded

                    }

                }

            )

        );

        Utils.log(

            "Módulo selecionado:",

            page

        );

        return loaded;

    },


    /*
    ======================================================
    EXIBIR DASHBOARD
    ======================================================
    */

    showDashboard() {

        Sidebar.moduleContainer.hidden = true;

        Sidebar.moduleContainer.replaceChildren();

        Sidebar.dashboardElement.hidden = false;

        Sidebar.dispatchResizeEvent();

    },


    /*
    ======================================================
    CARREGAR MÓDULO DINAMICAMENTE
    ======================================================
    */

    async loadModule(

        page,

        navigationId,

        signal

    ) {

        const configuration =

            CONFIG.PAGES[page];

        Sidebar.dashboardElement.hidden = true;

        Sidebar.moduleContainer.hidden = false;


        /*
        --------------------------------------------------
        MÓDULO SEM ARQUIVO DEFINIDO
        --------------------------------------------------
        */

        if (!configuration.FILE) {

            Sidebar.showPlaceholder(page);

            return false;

        }


        /*
        --------------------------------------------------
        EXIBIR CARREGAMENTO
        --------------------------------------------------
        */

        Sidebar.showLoading();


        /*
        --------------------------------------------------
        CARREGAR ARQUIVO HTML
        --------------------------------------------------
        */

        try {

            const response = await fetch(

                configuration.FILE,

                {

                    signal,

                    cache: "no-cache"

                }

            );

            if (

                navigationId !==

                Sidebar.navigationId

            ) {

                return false;

            }


            /*
            ----------------------------------------------
            ARQUIVO AINDA NÃO IMPLEMENTADO
            ----------------------------------------------
            */

            if (response.status === 404) {

                Sidebar.showPlaceholder(page);

                return false;

            }

            if (!response.ok) {

                throw new Error(

                    `Erro HTTP ${response.status}`

                );

            }

            const html = await response.text();

            if (

                navigationId !==

                Sidebar.navigationId

            ) {

                return false;

            }


            /*
            ----------------------------------------------
            INSERIR HTML DO PRÓPRIO PROJETO
            ----------------------------------------------
            */

            Sidebar.moduleContainer.innerHTML = html;

            return true;

        } catch (error) {

            if (

                error.name === "AbortError" ||

                navigationId !== Sidebar.navigationId

            ) {

                return false;

            }

            Utils.logError(

                "Erro ao carregar módulo:",

                page,

                error

            );

            Sidebar.showPlaceholder(

                page,

                true

            );

            return false;

        }

    },


    /*
    ======================================================
    EXIBIR CARREGAMENTO
    ======================================================
    */

    showLoading() {

        Sidebar.moduleContainer.innerHTML = `

            <div

                role="status"

                style="

                    padding: 40px 20px;

                    text-align: center;

                    color: var(--color-text-secondary);

                "

            >

                Carregando módulo...

            </div>

        `;

    },


    /*
    ======================================================
    EXIBIR MÓDULO EM DESENVOLVIMENTO
    ======================================================
    */

    showPlaceholder(page, hasError = false) {

        const configuration =

            CONFIG.PAGES[page];

        const title = Utils.escapeHTML(

            configuration.TITLE

        );

        const description = Utils.escapeHTML(

            configuration.DESCRIPTION

        );

        const icon = hasError

            ? "circle-alert"

            : "construction";

        const heading = hasError

            ? "Não foi possível carregar o módulo"

            : "Módulo em desenvolvimento";

        const message = hasError

            ? "Verifique a conexão e tente novamente."

            : "Esta funcionalidade será disponibilizada nas próximas etapas.";

        Sidebar.moduleContainer.innerHTML = `

            <section

                style="

                    display: flex;

                    flex-direction: column;

                    align-items: center;

                    justify-content: center;

                    min-height: 380px;

                    padding: 32px;

                    gap: 16px;

                    text-align: center;

                    background: var(--color-surface);

                    border: 1px solid var(--color-border);

                    border-radius: var(--radius-lg);

                    box-shadow: var(--shadow-sm);

                "

            >

                <div

                    style="

                        display: flex;

                        align-items: center;

                        justify-content: center;

                        width: 72px;

                        height: 72px;

                        background: #e8f0fe;

                        color: var(--color-accent);

                        border-radius: 50%;

                    "

                >

                    <i

                        data-lucide="${icon}"

                        style="width: 32px; height: 32px;"

                        aria-hidden="true"

                    ></i>

                </div>

                <h3>${heading}</h3>

                <strong>${title}</strong>

                <p class="text-muted">

                    ${description}

                </p>

                <p class="text-muted">

                    ${message}

                </p>

                <button

                    type="button"

                    id="btnBackDashboard"

                    class="btn btn-primary"

                >

                    <i data-lucide="layout-dashboard"></i>

                    Voltar à visão geral

                </button>

            </section>

        `;

        const backButton = Utils.getElement(

            "btnBackDashboard"

        );

        backButton?.addEventListener(

            "click",

            () => {

                Sidebar.navigate("dashboard");

            }

        );

        Utils.refreshIcons();

    },


    /*
    ======================================================
    OBTER PÁGINA ATUAL
    ======================================================
    */

    getCurrentPage() {

        return Sidebar.currentPage;

    },


    /*
    ======================================================
    VERIFICAR ESTADO DO MENU
    ======================================================
    */

    isCollapsed() {

        return Sidebar.collapsed;

    },


    /*
    ======================================================
    RECARREGAR PÁGINA ATUAL
    ======================================================
    */

    reloadCurrentPage() {

        return Sidebar.navigate(

            Sidebar.currentPage,

            {

                force: true

            }

        );

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL
==========================================================
*/

window.Sidebar = Sidebar;


