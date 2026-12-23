
/*
==========================================================
BUSCABUS GTFS STUDIO
GERENCIAMENTO DO MAPA
==========================================================
*/

"use strict";


const MapManager = {


    /*
    ======================================================
    ESTADO DO MAPA
    ======================================================
    */

    initialized: false,

    map: null,

    baseLayer: null,

    layers: {},

    shapeCache: new Map(),

    resizeTimer: null,

    resizeObserver: null,

    expanded: false,


    /*
    ======================================================
    ELEMENTOS DA INTERFACE
    ======================================================
    */

    elements: {

        container: null,

        panel: null,

        expandButton: null

    },


    /*
    ======================================================
    INICIALIZAR MAPA
    ======================================================
    */

    init() {

        if (MapManager.initialized) {

            return true;

        }


        /*
        --------------------------------------------------
        VERIFICAR BIBLIOTECA LEAFLET
        --------------------------------------------------
        */

        if (typeof window.L === "undefined") {

            Utils.logError(

                "Biblioteca Leaflet não encontrada."

            );

            Utils.error(

                "Não foi possível carregar o mapa."

            );

            return false;

        }


        /*
        --------------------------------------------------
        LOCALIZAR ELEMENTOS HTML
        --------------------------------------------------
        */

        MapManager.elements.container =

            Utils.getElement("mainMap");

        MapManager.elements.panel =

            Utils.query(".map-panel");

        MapManager.elements.expandButton =

            Utils.getElement("btnExpandMap");

        if (

            !MapManager.elements.container ||

            !MapManager.elements.panel

        ) {

            Utils.logError(

                "Container do mapa não encontrado."

            );

            return false;

        }


        /*
        --------------------------------------------------
        CRIAR MAPA LEAFLET
        --------------------------------------------------
        */

        MapManager.map = L.map(

            MapManager.elements.container,

            {

                center: [

                    ...CONFIG.MAP.DEFAULT_CENTER

                ],

                zoom: CONFIG.MAP.DEFAULT_ZOOM,

                minZoom: CONFIG.MAP.MIN_ZOOM,

                maxZoom: CONFIG.MAP.MAX_ZOOM,

                zoomControl: CONFIG.MAP.ZOOM_CONTROL,

                preferCanvas: CONFIG.MAP.PREFER_CANVAS,

                attributionControl: true

            }

        );


        /*
        --------------------------------------------------
        CONFIGURAR COMPONENTES DO MAPA
        --------------------------------------------------
        */

        MapManager.createBaseLayer();

        MapManager.createLayers();

        MapManager.createControls();

        MapManager.bindEvents();

        MapManager.initialized = true;

        MapManager.invalidateSize();

        Utils.refreshIcons();

        Utils.log(

            "Mapa inicializado com sucesso."

        );

        return true;

    },


    /*
    ======================================================
    CRIAR CAMADA BASE OPENSTREETMAP
    ======================================================
    */

    createBaseLayer() {

        MapManager.baseLayer = L.tileLayer(

            CONFIG.MAP.TILE_URL,

            {

                attribution:

                    CONFIG.MAP.ATTRIBUTION,

                minZoom:

                    CONFIG.MAP.MIN_ZOOM,

                maxZoom:

                    CONFIG.MAP.MAX_ZOOM,

                maxNativeZoom: 19

            }

        );

        MapManager.baseLayer.addTo(

            MapManager.map

        );

    },


    /*
    ======================================================
    CRIAR CAMADAS DO MAPA
    ======================================================
    */

    createLayers() {


        /*
        --------------------------------------------------
        CAMADA DE TRAÇADOS
        --------------------------------------------------
        */

        MapManager.layers.shapes =

            L.featureGroup().addTo(

                MapManager.map

            );


        /*
        --------------------------------------------------
        CAMADA DE PARADAS
        --------------------------------------------------
        */

        MapManager.layers.stops =

            L.featureGroup().addTo(

                MapManager.map

            );


        /*
        --------------------------------------------------
        CAMADA DE ELEMENTOS SELECIONADOS
        --------------------------------------------------
        */

        MapManager.layers.selected =

            L.featureGroup().addTo(

                MapManager.map

            );


        /*
        --------------------------------------------------
        CAMADA DE ELEMENTOS TEMPORÁRIOS
        --------------------------------------------------
        */

        MapManager.layers.temporary =

            L.featureGroup().addTo(

                MapManager.map

            );

    },


    /*
    ======================================================
    CRIAR CONTROLES DO MAPA
    ======================================================
    */

    createControls() {


        /*
        --------------------------------------------------
        ESCALA GEOGRÁFICA
        --------------------------------------------------
        */

        if (CONFIG.MAP.SCALE_CONTROL) {

            L.control.scale({

                position: "bottomleft",

                metric: true,

                imperial: false,

                maxWidth: 150

            }).addTo(MapManager.map);

        }


        /*
        --------------------------------------------------
        HABILITAR BOTÃO DE EXPANSÃO
        --------------------------------------------------
        */

        if (MapManager.elements.expandButton) {

            MapManager.elements.expandButton.disabled =

                !document.fullscreenEnabled;

            MapManager.updateExpandButton();

        }

    },


    /*
    ======================================================
    CONFIGURAR EVENTOS
    ======================================================
    */

    bindEvents() {


        /*
        --------------------------------------------------
        ALTERAÇÃO DO MENU LATERAL
        --------------------------------------------------
        */

        document.addEventListener(

            "sidebar:resize",

            () => {

                MapManager.invalidateSize();

            }

        );


        /*
        --------------------------------------------------
        RETORNO AO DASHBOARD
        --------------------------------------------------
        */

        document.addEventListener(

            "page:change",

            event => {

                if (

                    event.detail.page === "dashboard"

                ) {

                    MapManager.invalidateSize();

                }

            }

        );


        /*
        --------------------------------------------------
        REDIMENSIONAMENTO DA JANELA
        --------------------------------------------------
        */

        window.addEventListener(

            "resize",

            () => {

                MapManager.invalidateSize();

            }

        );


        /*
        --------------------------------------------------
        OBSERVAR DIMENSÕES DO CONTAINER
        --------------------------------------------------
        */

        if (typeof ResizeObserver !== "undefined") {

            MapManager.resizeObserver =

                new ResizeObserver(() => {

                    MapManager.invalidateSize();

                });

            MapManager.resizeObserver.observe(

                MapManager.elements.container

            );

        }


        /*
        --------------------------------------------------
        BOTÃO EXPANDIR MAPA
        --------------------------------------------------
        */

        MapManager.elements.expandButton

            ?.addEventListener(

                "click",

                () => {

                    MapManager.toggleExpanded();

                }

            );


        /*
        --------------------------------------------------
        ALTERAÇÃO DO MODO TELA CHEIA
        --------------------------------------------------
        */

        document.addEventListener(

            "fullscreenchange",

            () => {

                MapManager.expanded =

                    document.fullscreenElement ===

                    MapManager.elements.panel;

                MapManager.updateExpandButton();

                MapManager.invalidateSize();

            }

        );


        /*
        --------------------------------------------------
        MOVIMENTAÇÃO DO MAPA
        --------------------------------------------------
        */

        MapManager.map.on(

            "moveend",

            () => {

                MapManager.dispatchViewChange();

            }

        );

    },


    /*
    ======================================================
    NOTIFICAR ALTERAÇÃO DA ÁREA VISÍVEL
    ======================================================
    */

    dispatchViewChange() {

        if (!MapManager.map) {

            return;

        }

        document.dispatchEvent(

            new CustomEvent(

                "map:viewchange",

                {

                    detail: {

                        center:

                            MapManager.getCenter(),

                        zoom:

                            MapManager.getZoom(),

                        bounds:

                            MapManager.getBounds()

                    }

                }

            )

        );

    },


    /*
    ======================================================
    REDIMENSIONAR MAPA
    ======================================================
    */

    invalidateSize(

        delay = CONFIG.MAP.RESIZE_DELAY

    ) {

        clearTimeout(

            MapManager.resizeTimer

        );

        MapManager.resizeTimer = setTimeout(

            () => {

                if (

                    !MapManager.map ||

                    !MapManager.elements.container ||

                    MapManager.elements.container

                        .clientWidth === 0 ||

                    MapManager.elements.container

                        .clientHeight === 0

                ) {

                    return;

                }

                MapManager.map.invalidateSize({

                    pan: false,

                    animate: false,

                    debounceMoveend: true

                });

            },

            delay

        );

    },


    /*
    ======================================================
    EXPANDIR OU RESTAURAR MAPA
    ======================================================
    */

    async toggleExpanded() {

        if (!MapManager.elements.panel) {

            return false;

        }

        try {

            if (

                document.fullscreenElement ===

                MapManager.elements.panel

            ) {

                await document.exitFullscreen();

            } else {

                if (!document.fullscreenEnabled) {

                    Utils.warning(

                        "Tela cheia indisponível neste navegador."

                    );

                    return false;

                }

                await MapManager.elements.panel

                    .requestFullscreen();

            }

            return true;

        } catch (error) {

            Utils.logError(

                "Erro ao expandir o mapa.",

                error

            );

            Utils.warning(

                "Não foi possível alterar o modo de exibição do mapa."

            );

            return false;

        }

    },


    /*
    ======================================================
    ATUALIZAR BOTÃO DE EXPANSÃO
    ======================================================
    */

    updateExpandButton() {

        const button =

            MapManager.elements.expandButton;

        if (!button) {

            return;

        }

        const title = MapManager.expanded

            ? "Restaurar mapa"

            : "Expandir mapa";

        const icon = MapManager.expanded

            ? "minimize"

            : "maximize";

        button.title = title;

        button.setAttribute(

            "aria-label",

            title

        );

        button.setAttribute(

            "aria-pressed",

            String(MapManager.expanded)

        );

        button.innerHTML =

            `<i data-lucide="${icon}"></i>`;

        Utils.refreshIcons();

    },


    /*
    ======================================================
    OBTER INSTÂNCIA DO MAPA
    ======================================================
    */

    getMap() {

        return MapManager.map;

    },


    /*
    ======================================================
    OBTER CENTRO ATUAL
    ======================================================
    */

    getCenter() {

        if (!MapManager.map) {

            return null;

        }

        const center =

            MapManager.map.getCenter();

        return {

            latitude: center.lat,

            longitude: center.lng

        };

    },


    /*
    ======================================================
    OBTER ZOOM ATUAL
    ======================================================
    */

    getZoom() {

        return MapManager.map

            ? MapManager.map.getZoom()

            : null;

    },


    /*
    ======================================================
    OBTER LIMITES DA ÁREA VISÍVEL
    ======================================================
    */

    getBounds() {

        if (!MapManager.map) {

            return null;

        }

        const bounds =

            MapManager.map.getBounds();

        return {

            north: bounds.getNorth(),

            south: bounds.getSouth(),

            east: bounds.getEast(),

            west: bounds.getWest()

        };

    },


    /*
    ======================================================
    CENTRALIZAR MAPA
    ======================================================
    */

    setView(

        latitude,

        longitude,

        zoom = CONFIG.MAP.DEFAULT_ZOOM

    ) {

        if (

            !MapManager.map ||

            !Utils.isValidCoordinates(

                latitude,

                longitude

            ) ||

            !Number.isFinite(Number(zoom))

        ) {

            return false;

        }

        MapManager.map.setView(

            [

                Utils.parseDecimal(latitude),

                Utils.parseDecimal(longitude)

            ],

            Number(zoom)

        );

        return true;

    },


    /*
    ======================================================
    RESTAURAR VISUALIZAÇÃO INICIAL
    ======================================================
    */

    resetView() {

        return MapManager.setView(

            CONFIG.MAP.DEFAULT_CENTER[0],

            CONFIG.MAP.DEFAULT_CENTER[1],

            CONFIG.MAP.DEFAULT_ZOOM

        );

    },


    /*
    ======================================================
    NORMALIZAR COORDENADAS
    ======================================================
    */

    normalizeCoordinates(coordinates) {

        if (!Array.isArray(coordinates)) {

            return null;

        }

        const result = [];

        for (const point of coordinates) {

            if (

                !Array.isArray(point) ||

                !Utils.isValidCoordinates(

                    point[0],

                    point[1]

                )

            ) {

                return null;

            }

            result.push([

                Utils.parseDecimal(point[0]),

                Utils.parseDecimal(point[1])

            ]);

        }

        return result;

    },


    /*
    ======================================================
    OBTER CAMADA PELO NOME
    ======================================================
    */

    getLayer(name) {

        if (

            !Object.hasOwn(

                MapManager.layers,

                name

            )

        ) {

            return null;

        }

        return MapManager.layers[name];

    },


    /*
    ======================================================
    ADICIONAR TRAÇADO AO MAPA
    ======================================================
    */

    addShape(coordinates, options = {}) {

        if (!MapManager.initialized) {

            return null;

        }

        const points =

            MapManager.normalizeCoordinates(

                coordinates

            );

        if (!points || points.length < 2) {

            Utils.logError(

                "Coordenadas do traçado inválidas."

            );

            return null;

        }


        /*
        --------------------------------------------------
        DEFINIR COR DO TRAÇADO
        --------------------------------------------------
        */

        let color =

            CONFIG.MAP.ROUTE.DEFAULT_COLOR;

        if (String(options.direction) === "0") {

            color =

                CONFIG.MAP.ROUTE.OUTBOUND_COLOR;

        } else if (

            String(options.direction) === "1"

        ) {

            color =

                CONFIG.MAP.ROUTE.INBOUND_COLOR;

        }

        if (options.selected) {

            color =

                CONFIG.MAP.ROUTE.SELECTED_COLOR;

        }

        const layer = MapManager.getLayer(

            options.layer ??

            (

                options.selected

                    ? "selected"

                    : "shapes"

            )

        );

        if (!layer) {

            return null;

        }


        /*
        --------------------------------------------------
        CRIAR LINHA GEOGRÁFICA
        --------------------------------------------------
        */

        const shape = L.polyline(

            points,

            {

                color: options.color ?? color,

                weight: options.weight ??

                    (

                        options.selected

                            ? CONFIG.MAP.ROUTE.SELECTED_WEIGHT

                            : CONFIG.MAP.ROUTE.WEIGHT

                    ),

                opacity: options.opacity ??

                    CONFIG.MAP.ROUTE.OPACITY,

                smoothFactor:

                    CONFIG.MAP.PERFORMANCE

                        .ENABLE_SIMPLIFICATION

                            ? 1

                            : 0

            }

        );


        /*
        --------------------------------------------------
        IDENTIFICAR TRAÇADO
        --------------------------------------------------
        */

        shape.gtfsData = {

            shape_id: options.shapeId ?? null,

            direction_id: options.direction ?? null

        };


        /*
        --------------------------------------------------
        ADICIONAR INFORMAÇÕES AO TRAÇADO
        --------------------------------------------------
        */

        if (options.label) {

            const tooltip =

                document.createElement("span");

            tooltip.textContent =

                String(options.label);

            shape.bindTooltip(tooltip);

        }

        shape.addTo(layer);

        if (options.fitBounds) {

            MapManager.fitBounds(

                shape.getBounds()

            );

        }

        return shape;

    },


    /*
    ======================================================
    ADICIONAR PARADA AO MAPA
    ======================================================
    */

    addStop(stop, options = {}) {

        if (

            !MapManager.initialized ||

            !stop ||

            !Utils.isValidCoordinates(

                stop.stop_lat,

                stop.stop_lon

            )

        ) {

            return null;

        }

        const layer = MapManager.getLayer(

            options.layer ??

            (

                options.selected

                    ? "selected"

                    : "stops"

            )

        );

        if (!layer) {

            return null;

        }


        /*
        --------------------------------------------------
        DEFINIR ESTILO DA PARADA
        --------------------------------------------------
        */

        let color = CONFIG.MAP.STOP.COLOR;

        if (options.type === "start") {

            color =

                CONFIG.MAP.STOP.START_COLOR;

        }

        if (options.type === "end") {

            color =

                CONFIG.MAP.STOP.END_COLOR;

        }

        if (options.selected) {

            color =

                CONFIG.MAP.STOP.SELECTED_COLOR;

        }


        /*
        --------------------------------------------------
        CRIAR MARCADOR CIRCULAR
        --------------------------------------------------
        */

        const marker = L.circleMarker(

            [

                Utils.parseDecimal(stop.stop_lat),

                Utils.parseDecimal(stop.stop_lon)

            ],

            {

                radius: options.radius ??

                    (

                        options.selected

                            ? CONFIG.MAP.STOP.SELECTED_RADIUS

                            : CONFIG.MAP.STOP.RADIUS

                    ),

                color: options.color ?? color,

                fillColor: options.fillColor ??

                    CONFIG.MAP.STOP.FILL_COLOR,

                weight: CONFIG.MAP.STOP.WEIGHT,

                fillOpacity:

                    CONFIG.MAP.STOP.FILL_OPACITY

            }

        );

        marker.gtfsData = {

            ...stop

        };


        /*
        --------------------------------------------------
        CRIAR INFORMAÇÕES DA PARADA
        --------------------------------------------------
        */

        const popup =

            document.createElement("div");

        const title =

            document.createElement("strong");

        title.textContent =

            stop.stop_name || "Parada sem nome";

        const identifier =

            document.createElement("div");

        identifier.textContent =

            `ID: ${stop.stop_id ?? "—"}`;

        popup.append(

            title,

            identifier

        );

        marker.bindPopup(popup);

        marker.addTo(layer);

        return marker;

    },


    /*
    ======================================================
    ADICIONAR LISTA DE PARADAS
    ======================================================
    */

    addStops(stops, options = {}) {

        if (!Array.isArray(stops)) {

            return 0;

        }

        let added = 0;

        stops.forEach(stop => {

            const marker =

                MapManager.addStop(

                    stop,

                    options

                );

            if (marker) {

                added++;

            }

        });

        return added;

    },


    /*
    ======================================================
    AJUSTAR MAPA AOS LIMITES GEOGRÁFICOS
    ======================================================
    */

    fitBounds(bounds) {

        if (!MapManager.map || !bounds) {

            return false;

        }

        const validBounds =

            L.latLngBounds(bounds);

        if (!validBounds.isValid()) {

            return false;

        }

        MapManager.map.fitBounds(

            validBounds,

            {

                padding: [

                    ...CONFIG.MAP.FIT_BOUNDS_PADDING

                ],

                maxZoom:

                    CONFIG.MAP.FIT_BOUNDS_MAX_ZOOM

            }

        );

        return true;

    },


    /*
    ======================================================
    AJUSTAR MAPA A UMA CAMADA
    ======================================================
    */

    fitLayer(name) {

        const layer =

            MapManager.getLayer(name);

        if (!layer) {

            return false;

        }

        return MapManager.fitBounds(

            layer.getBounds()

        );

    },


    /*
    ======================================================
    AJUSTAR MAPA A TODOS OS ELEMENTOS
    ======================================================
    */

    fitAll() {

        if (!MapManager.map) {

            return false;

        }

        const bounds = L.latLngBounds([]);

        Object.values(

            MapManager.layers

        ).forEach(layer => {

            if (

                !MapManager.map.hasLayer(layer)

            ) {

                return;

            }

            const layerBounds =

                layer.getBounds();

            if (layerBounds.isValid()) {

                bounds.extend(layerBounds);

            }

        });

        return MapManager.fitBounds(bounds);

    },


    /*
    ======================================================
    EXIBIR CAMADA
    ======================================================
    */

    showLayer(name) {

        const layer =

            MapManager.getLayer(name);

        if (!layer || !MapManager.map) {

            return false;

        }

        if (!MapManager.map.hasLayer(layer)) {

            layer.addTo(MapManager.map);

        }

        return true;

    },


    /*
    ======================================================
    OCULTAR CAMADA
    ======================================================
    */

    hideLayer(name) {

        const layer =

            MapManager.getLayer(name);

        if (!layer || !MapManager.map) {

            return false;

        }

        MapManager.map.removeLayer(layer);

        return true;

    },


    /*
    ======================================================
    LIMPAR CAMADA
    ======================================================
    */

    clearLayer(name) {

        const layer =

            MapManager.getLayer(name);

        if (!layer) {

            return false;

        }

        layer.clearLayers();

        return true;

    },


    /*
    ======================================================
    LIMPAR TRAÇADOS
    ======================================================
    */

    clearShapes() {

        return MapManager.clearLayer("shapes");

    },


    /*
    ======================================================
    LIMPAR PARADAS
    ======================================================
    */

    clearStops() {

        return MapManager.clearLayer("stops");

    },


    /*
    ======================================================
    LIMPAR TODOS OS ELEMENTOS GEOGRÁFICOS
    ======================================================
    */

    clearAll() {

        Object.values(

            MapManager.layers

        ).forEach(layer => {

            layer.clearLayers();

        });

    },


    /*
    ======================================================
    ARMAZENAR TRAÇADO EM CACHE
    ======================================================
    */

    cacheShape(shapeId, coordinates) {

        if (

            !CONFIG.MAP.PERFORMANCE

                .ENABLE_SHAPE_CACHE ||

            Utils.isEmpty(shapeId)

        ) {

            return false;

        }

        const points =

            MapManager.normalizeCoordinates(

                coordinates

            );

        if (!points || points.length < 2) {

            return false;

        }

        const key = String(shapeId);

        const maxItems =

            CONFIG.MAP.PERFORMANCE.MAX_CACHED_SHAPES;

        if (maxItems <= 0) {

            return false;

        }


        /*
        --------------------------------------------------
        ATUALIZAR POSIÇÃO NO CACHE
        --------------------------------------------------
        */

        MapManager.shapeCache.delete(key);

        MapManager.shapeCache.set(

            key,

            points

        );


        /*
        --------------------------------------------------
        REMOVER TRAÇADOS MENOS RECENTES
        --------------------------------------------------
        */

        while (

            MapManager.shapeCache.size > maxItems

        ) {

            const oldestKey =

                MapManager.shapeCache.keys()

                    .next().value;

            MapManager.shapeCache.delete(

                oldestKey

            );

        }

        return true;

    },


    /*
    ======================================================
    RECUPERAR TRAÇADO DO CACHE
    ======================================================
    */

    getCachedShape(shapeId) {

        const key = String(shapeId);

        if (!MapManager.shapeCache.has(key)) {

            return null;

        }

        const coordinates =

            MapManager.shapeCache.get(key);

        MapManager.shapeCache.delete(key);

        MapManager.shapeCache.set(

            key,

            coordinates

        );

        return coordinates.map(

            point => [...point]

        );

    },


    /*
    ======================================================
    VERIFICAR EXISTÊNCIA NO CACHE
    ======================================================
    */

    hasCachedShape(shapeId) {

        return MapManager.shapeCache.has(

            String(shapeId)

        );

    },


    /*
    ======================================================
    REMOVER TRAÇADO DO CACHE
    ======================================================
    */

    removeCachedShape(shapeId) {

        return MapManager.shapeCache.delete(

            String(shapeId)

        );

    },


    /*
    ======================================================
    LIMPAR CACHE
    ======================================================
    */

    clearShapeCache() {

        MapManager.shapeCache.clear();

    },


    /*
    ======================================================
    OBTER INFORMAÇÕES DO CACHE
    ======================================================
    */

    getCacheInfo() {

        return {

            enabled:

                CONFIG.MAP.PERFORMANCE

                    .ENABLE_SHAPE_CACHE,

            total:

                MapManager.shapeCache.size,

            maximum:

                CONFIG.MAP.PERFORMANCE

                    .MAX_CACHED_SHAPES,

            shapeIds:

                Array.from(

                    MapManager.shapeCache.keys()

                )

        };

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL
==========================================================
*/

window.MapManager = MapManager;


