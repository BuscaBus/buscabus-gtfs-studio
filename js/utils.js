
/*
==========================================================
BUSCABUS GTFS STUDIO
FUNÇÕES AUXILIARES DO SISTEMA
==========================================================
*/

"use strict";


const Utils = {


    /*
    ======================================================
    SELEÇÃO DE ELEMENTOS HTML
    ======================================================
    */

    getElement(id) {

        return document.getElementById(id);

    },


    query(selector, parent = document) {

        return parent.querySelector(selector);

    },


    queryAll(selector, parent = document) {

        return Array.from(
            parent.querySelectorAll(selector)
        );

    },


    /*
    ======================================================
    VERIFICAR VALORES VAZIOS
    ======================================================
    */

    isEmpty(value) {

        return (

            value === null ||

            value === undefined ||

            (
                typeof value === "string" &&
                value.trim() === ""
            )

        );

    },


    /*
    ======================================================
    TRATAMENTO DE TEXTOS
    ======================================================
    */

    normalizeText(value) {

        return String(value ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    },


    cleanText(value) {

        return String(value ?? "").trim();

    },


    /*
    ======================================================
    PROTEÇÃO DE TEXTOS INSERIDOS EM HTML
    ======================================================
    */

    escapeHTML(value) {

        const characters = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#39;"

        };

        return String(value ?? "").replace(

            /[&<>"']/g,

            character => characters[character]

        );

    },


    /*
    ======================================================
    PREENCHIMENTO COM ZEROS
    ======================================================
    */

    pad(value, length = 2) {

        return String(value).padStart(length, "0");

    },


    /*
    ======================================================
    FORMATAÇÃO DE NÚMEROS
    ======================================================
    */

    formatNumber(value, decimals = 0) {

        if (Utils.isEmpty(value)) {

            return "—";

        }

        const number = Number(value);

        if (!Number.isFinite(number)) {

            return "—";

        }

        return new Intl.NumberFormat(

            CONFIG.APP.LANGUAGE,

            {

                minimumFractionDigits: decimals,

                maximumFractionDigits: decimals

            }

        ).format(number);

    },


    /*
    ======================================================
    FORMATAÇÃO DE VALORES MONETÁRIOS
    ======================================================
    */

    formatCurrency(value, currency = "BRL") {

        if (Utils.isEmpty(value)) {

            return "—";

        }

        const number = Number(value);

        if (!Number.isFinite(number)) {

            return "—";

        }

        return new Intl.NumberFormat(

            CONFIG.APP.LANGUAGE,

            {

                style: "currency",

                currency: currency

            }

        ).format(number);

    },


    /*
    ======================================================
    CONVERTER NÚMEROS BRASILEIROS
    ======================================================
    */

    parseDecimal(value) {

        if (Utils.isEmpty(value)) {

            return null;

        }

        if (typeof value === "number") {

            return Number.isFinite(value)
                ? value
                : null;

        }

        let text = String(value).trim();

        if (text.includes(",")) {

            if (
                !/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+),\d+$/
                    .test(text)
            ) {

                return null;

            }

            text = text

                .replace(/\./g, "")

                .replace(",", ".");

        }

        if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) {

            return null;

        }

        const number = Number(text);

        return Number.isFinite(number)
            ? number
            : null;

    },


    /*
    ======================================================
    VALIDAR NÚMEROS INTEIROS
    ======================================================
    */

    isInteger(value) {

        if (Utils.isEmpty(value)) {

            return false;

        }

        return (

            /^[+-]?\d+$/.test(String(value).trim()) &&

            Number.isSafeInteger(Number(value))

        );

    },


    /*
    ======================================================
    VALIDAR DATAS
    ======================================================
    */

    isValidDateParts(year, month, day) {

        if (

            !Number.isInteger(year) ||

            !Number.isInteger(month) ||

            !Number.isInteger(day) ||

            year < 1 ||

            year > 9999 ||

            month < 1 ||

            month > 12 ||

            day < 1

        ) {

            return false;

        }

        const leapYear = (

            year % 4 === 0 &&

            (
                year % 100 !== 0 ||
                year % 400 === 0
            )

        );

        const daysPerMonth = [

            31,

            leapYear ? 29 : 28,

            31, 30, 31, 30,

            31, 31, 30, 31, 30, 31

        ];

        return day <= daysPerMonth[month - 1];

    },


    /*
    ======================================================
    IDENTIFICAR FORMATO DA DATA
    ======================================================
    */

    parseDate(value) {

        if (Utils.isEmpty(value)) {

            return null;

        }

        const text = String(value).trim();

        let year;
        let month;
        let day;


        // Formato GTFS: YYYYMMDD

        if (/^\d{8}$/.test(text)) {

            year = Number(text.slice(0, 4));

            month = Number(text.slice(4, 6));

            day = Number(text.slice(6, 8));

        }


        // Formato ISO: YYYY-MM-DD

        else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {

            [year, month, day] =

                text.split("-").map(Number);

        }


        // Formato brasileiro: DD/MM/YYYY

        else if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {

            [day, month, year] =

                text.split("/").map(Number);

        }


        else {

            return null;

        }


        if (

            !Utils.isValidDateParts(

                year,

                month,

                day

            )

        ) {

            return null;

        }

        return {

            year,

            month,

            day

        };

    },


    /*
    ======================================================
    CONVERTER DATA PARA O FORMATO GTFS
    YYYYMMDD
    ======================================================
    */

    toGTFSDate(value) {

        const date = Utils.parseDate(value);

        if (!date) {

            return null;

        }

        return (

            Utils.pad(date.year, 4) +

            Utils.pad(date.month) +

            Utils.pad(date.day)

        );

    },


    /*
    ======================================================
    CONVERTER DATA PARA O FORMATO ISO
    YYYY-MM-DD
    ======================================================
    */

    toISODate(value) {

        const date = Utils.parseDate(value);

        if (!date) {

            return null;

        }

        return [

            Utils.pad(date.year, 4),

            Utils.pad(date.month),

            Utils.pad(date.day)

        ].join("-");

    },


    /*
    ======================================================
    CONVERTER DATA PARA O FORMATO BRASILEIRO
    DD/MM/YYYY
    ======================================================
    */

    toBRDate(value) {

        const date = Utils.parseDate(value);

        if (!date) {

            return null;

        }

        return [

            Utils.pad(date.day),

            Utils.pad(date.month),

            Utils.pad(date.year, 4)

        ].join("/");

    },


    /*
    ======================================================
    OBTER DATA ATUAL NO FUSO DO SISTEMA
    ======================================================
    */

    getTodayISO() {

        const formatter = new Intl.DateTimeFormat(

            "en-CA",

            {

                timeZone: CONFIG.APP.TIMEZONE,

                year: "numeric",

                month: "2-digit",

                day: "2-digit"

            }

        );

        const parts = Object.fromEntries(

            formatter.formatToParts(new Date())

                .map(part => [

                    part.type,

                    part.value

                ])

        );

        return [

            parts.year,

            parts.month,

            parts.day

        ].join("-");

    },


    getTodayGTFS() {

        return Utils.toGTFSDate(

            Utils.getTodayISO()

        );

    },


    /*
    ======================================================
    VALIDAR HORÁRIOS GTFS
    ======================================================
    */

    isValidGTFSTime(value) {

        if (Utils.isEmpty(value)) {

            return false;

        }

        const text = String(value).trim();

        const match = text.match(

            /^(\d+):([0-5]\d)(?::([0-5]\d))?$/

        );

        if (!match) {

            return false;

        }

        const hours = Number(match[1]);

        if (!Number.isSafeInteger(hours)) {

            return false;

        }

        if (

            !CONFIG.GTFS.ALLOW_HOURS_ABOVE_24 &&

            hours >= 24

        ) {

            return false;

        }

        const seconds =

            hours * 3600 +

            Number(match[2]) * 60 +

            Number(match[3] ?? 0);

        return Number.isSafeInteger(seconds);

    },


    /*
    ======================================================
    CONVERTER HORÁRIO GTFS PARA SEGUNDOS
    ======================================================
    */

    gtfsTimeToSeconds(value) {

        if (!Utils.isValidGTFSTime(value)) {

            return null;

        }

        const parts = String(value)

            .trim()

            .split(":")

            .map(Number);

        const hours = parts[0];

        const minutes = parts[1];

        const seconds = parts[2] ?? 0;

        return (

            hours * 3600 +

            minutes * 60 +

            seconds

        );

    },


    /*
    ======================================================
    CONVERTER SEGUNDOS PARA HORÁRIO GTFS
    ======================================================
    */

    secondsToGTFSTime(value) {

        if (Utils.isEmpty(value)) {

            return null;

        }

        const totalSeconds = Number(value);

        if (

            !Number.isSafeInteger(totalSeconds) ||

            totalSeconds < 0

        ) {

            return null;

        }

        const hours = Math.floor(

            totalSeconds / 3600

        );

        const minutes = Math.floor(

            (totalSeconds % 3600) / 60

        );

        const seconds = totalSeconds % 60;

        if (

            !CONFIG.GTFS.ALLOW_HOURS_ABOVE_24 &&

            hours >= 24

        ) {

            return null;

        }

        return [

            Utils.pad(hours),

            Utils.pad(minutes),

            Utils.pad(seconds)

        ].join(":");

    },


    /*
    ======================================================
    PADRONIZAR HORÁRIOS GTFS
    ======================================================
    */

    normalizeGTFSTime(value) {

        const seconds =

            Utils.gtfsTimeToSeconds(value);

        if (seconds === null) {

            return null;

        }

        return Utils.secondsToGTFSTime(seconds);

    },


    /*
    ======================================================
    ADICIONAR SEGUNDOS A UM HORÁRIO
    ======================================================
    */

    addSecondsToGTFSTime(time, seconds) {

        const initialSeconds =

            Utils.gtfsTimeToSeconds(time);

        if (

            initialSeconds === null ||

            Utils.isEmpty(seconds)

        ) {

            return null;

        }

        const interval = Number(seconds);

        if (!Number.isSafeInteger(interval)) {

            return null;

        }

        return Utils.secondsToGTFSTime(

            initialSeconds + interval

        );

    },


    /*
    ======================================================
    ADICIONAR MINUTOS A UM HORÁRIO
    ======================================================
    */

    addMinutesToGTFSTime(time, minutes) {

        if (Utils.isEmpty(minutes)) {

            return null;

        }

        const interval = Number(minutes);

        if (!Number.isFinite(interval)) {

            return null;

        }

        return Utils.addSecondsToGTFSTime(

            time,

            Math.round(interval * 60)

        );

    },


    /*
    ======================================================
    CALCULAR DIFERENÇA ENTRE HORÁRIOS
    ======================================================
    */

    getGTFSTimeDifference(startTime, endTime) {

        const start =

            Utils.gtfsTimeToSeconds(startTime);

        const end =

            Utils.gtfsTimeToSeconds(endTime);

        if (start === null || end === null) {

            return null;

        }

        return end - start;

    },


    /*
    ======================================================
    AJUSTAR HORÁRIOS APÓS A MEIA-NOITE
    ======================================================
    */

    adjustGTFSTimeAfterMidnight(

        time,

        previousTime

    ) {

        let current =

            Utils.gtfsTimeToSeconds(time);

        const previous =

            Utils.gtfsTimeToSeconds(previousTime);

        if (current === null || previous === null) {

            return null;

        }

        if (current < previous) {

            const days = Math.ceil(

                (previous - current) / 86400

            );

            current += days * 86400;

        }

        return Utils.secondsToGTFSTime(current);

    },


    /*
    ======================================================
    FORMATAR DURAÇÃO
    ======================================================
    */

    formatDuration(seconds) {

        if (Utils.isEmpty(seconds)) {

            return "—";

        }

        const total = Number(seconds);

        if (!Number.isFinite(total) || total < 0) {

            return "—";

        }

        const hours = Math.floor(total / 3600);

        const minutes = Math.floor(

            (total % 3600) / 60

        );

        const remainingSeconds = Math.floor(

            total % 60

        );

        const parts = [];

        if (hours > 0) {

            parts.push(`${hours}h`);

        }

        if (minutes > 0) {

            parts.push(`${minutes}min`);

        }

        if (remainingSeconds > 0) {

            parts.push(`${remainingSeconds}s`);

        }

        return parts.length

            ? parts.join(" ")

            : "0s";

    },


    /*
    ======================================================
    VALIDAR COORDENADAS GEOGRÁFICAS
    ======================================================
    */

    isValidLatitude(value) {

        const latitude = Utils.parseDecimal(value);

        return (

            latitude !== null &&

            latitude >= -90 &&

            latitude <= 90

        );

    },


    isValidLongitude(value) {

        const longitude = Utils.parseDecimal(value);

        return (

            longitude !== null &&

            longitude >= -180 &&

            longitude <= 180

        );

    },


    isValidCoordinates(latitude, longitude) {

        return (

            Utils.isValidLatitude(latitude) &&

            Utils.isValidLongitude(longitude)

        );

    },


    /*
    ======================================================
    CALCULAR DISTÂNCIA ENTRE DUAS COORDENADAS
    FÓRMULA DE HAVERSINE
    RESULTADO EM METROS
    ======================================================
    */

    calculateDistance(lat1, lon1, lat2, lon2) {

        if (

            !Utils.isValidCoordinates(lat1, lon1) ||

            !Utils.isValidCoordinates(lat2, lon2)

        ) {

            return null;

        }

        lat1 = Utils.parseDecimal(lat1);

        lon1 = Utils.parseDecimal(lon1);

        lat2 = Utils.parseDecimal(lat2);

        lon2 = Utils.parseDecimal(lon2);

        const earthRadius = 6371000;

        const toRadians = value =>

            value * Math.PI / 180;

        const deltaLat =

            toRadians(lat2 - lat1);

        const deltaLon =

            toRadians(lon2 - lon1);

        const a =

            Math.sin(deltaLat / 2) ** 2 +

            Math.cos(toRadians(lat1)) *

            Math.cos(toRadians(lat2)) *

            Math.sin(deltaLon / 2) ** 2;

        const safeA = Math.min(

            1,

            Math.max(0, a)

        );

        const c = 2 * Math.atan2(

            Math.sqrt(safeA),

            Math.sqrt(1 - safeA)

        );

        return earthRadius * c;

    },


    /*
    ======================================================
    CALCULAR DISTÂNCIA TOTAL DE UM TRAÇADO
    COORDENADAS NO FORMATO [LATITUDE, LONGITUDE]
    ======================================================
    */

    calculateShapeDistance(coordinates) {

        if (!Array.isArray(coordinates)) {

            return null;

        }

        let totalDistance = 0;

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

        }

        for (

            let index = 1;

            index < coordinates.length;

            index++

        ) {

            const previous =

                coordinates[index - 1];

            const current =

                coordinates[index];

            totalDistance += Utils.calculateDistance(

                previous[0],

                previous[1],

                current[0],

                current[1]

            );

        }

        return totalDistance;

    },


    /*
    ======================================================
    FORMATAR DISTÂNCIAS
    ======================================================
    */

    formatDistance(meters) {

        if (Utils.isEmpty(meters)) {

            return "—";

        }

        const distance = Number(meters);

        if (

            !Number.isFinite(distance) ||

            distance < 0

        ) {

            return "—";

        }

        if (distance >= 1000) {

            return (

                Utils.formatNumber(

                    distance / 1000,

                    2

                ) + " km"

            );

        }

        return (

            Utils.formatNumber(distance) + " m"

        );

    },


    /*
    ======================================================
    CALCULAR TEMPO ESTIMADO DE VIAGEM
    DISTÂNCIA EM METROS
    VELOCIDADE EM KM/H
    RESULTADO EM SEGUNDOS
    ======================================================
    */

    calculateTravelTime(distance, speed) {

        const meters = Utils.parseDecimal(distance);

        const kmh = Utils.parseDecimal(speed);

        if (

            meters === null ||

            kmh === null ||

            meters < 0 ||

            kmh <= 0

        ) {

            return null;

        }

        return Math.round(

            (meters / 1000) / kmh * 3600

        );

    },


    /*
    ======================================================
    PESQUISAR REGISTROS
    ======================================================
    */

    searchRecords(records, search, fields = []) {

        if (!Array.isArray(records)) {

            return [];

        }

        const term = Utils.normalizeText(search);

        if (!term) {

            return [...records];

        }

        const words = term.split(/\s+/);

        return records.filter(record => {

            const values = fields.length

                ? fields.map(field => record[field])

                : Object.values(record);

            const text = values

                .map(value =>

                    Utils.normalizeText(value)

                )

                .join(" ");

            return words.every(word =>

                text.includes(word)

            );

        });

    },


    /*
    ======================================================
    ORDENAR REGISTROS
    ======================================================
    */

    sortRecords(

        records,

        field,

        direction = "asc"

    ) {

        if (!Array.isArray(records)) {

            return [];

        }

        const multiplier =

            direction === "desc" ? -1 : 1;

        const collator = new Intl.Collator(

            CONFIG.APP.LANGUAGE,

            {

                numeric: true,

                sensitivity: "base"

            }

        );

        return [...records].sort((a, b) => {

            const valueA = a[field];

            const valueB = b[field];

            if (

                Utils.isEmpty(valueA) &&

                Utils.isEmpty(valueB)

            ) {

                return 0;

            }

            if (Utils.isEmpty(valueA)) {

                return 1;

            }

            if (Utils.isEmpty(valueB)) {

                return -1;

            }

            if (

                typeof valueA === "number" &&

                typeof valueB === "number"

            ) {

                return (

                    (valueA - valueB) * multiplier

                );

            }

            return collator.compare(

                String(valueA),

                String(valueB)

            ) * multiplier;

        });

    },


    /*
    ======================================================
    PAGINAÇÃO DE REGISTROS
    ======================================================
    */

    paginate(

        records,

        page = 1,

        pageSize = CONFIG.TABLE.DEFAULT_PAGE_SIZE

    ) {

        const data = Array.isArray(records)

            ? records

            : [];

        const size =

            Number.isSafeInteger(Number(pageSize)) &&

            Number(pageSize) > 0

                ? Number(pageSize)

                : CONFIG.TABLE.DEFAULT_PAGE_SIZE;

        const totalRecords = data.length;

        const totalPages = Math.ceil(

            totalRecords / size

        );

        const requestedPage =

            Number.isSafeInteger(Number(page))

                ? Number(page)

                : 1;

        const currentPage = Math.max(

            1,

            Math.min(

                requestedPage,

                Math.max(1, totalPages)

            )

        );

        const startIndex =

            (currentPage - 1) * size;

        const endIndex = Math.min(

            startIndex + size,

            totalRecords

        );

        return {

            records: data.slice(

                startIndex,

                endIndex

            ),

            currentPage,

            pageSize: size,

            totalRecords,

            totalPages,

            startRecord:

                totalRecords ? startIndex + 1 : 0,

            endRecord: endIndex,

            hasPrevious: currentPage > 1,

            hasNext: currentPage < totalPages

        };

    },


    /*
    ======================================================
    REMOVER REGISTROS DUPLICADOS
    ======================================================
    */

    uniqueBy(records, field) {

        if (!Array.isArray(records)) {

            return [];

        }

        const seen = new Set();

        return records.filter(record => {

            const value = record[field];

            if (Utils.isEmpty(value)) {

                return true;

            }

            const key = String(value);

            if (seen.has(key)) {

                return false;

            }

            seen.add(key);

            return true;

        });

    },


    /*
    ======================================================
    DIVIDIR REGISTROS EM LOTES
    ======================================================
    */

    chunkArray(

        records,

        size = CONFIG.PROCESSING.READ_BATCH_SIZE

    ) {

        if (

            !Array.isArray(records) ||

            !Number.isSafeInteger(size) ||

            size <= 0

        ) {

            return [];

        }

        const batches = [];

        for (

            let index = 0;

            index < records.length;

            index += size

        ) {

            batches.push(

                records.slice(index, index + size)

            );

        }

        return batches;

    },


    /*
    ======================================================
    PROCESSAR REGISTROS EM LOTES SEQUENCIAIS
    ======================================================
    */

    async processBatches(

        records,

        processor,

        options = {}

    ) {

        if (

            !Array.isArray(records) ||

            typeof processor !== "function"

        ) {

            throw new Error(

                "Parâmetros de processamento inválidos."

            );

        }

        const size =

            options.batchSize ??

            CONFIG.PROCESSING.READ_BATCH_SIZE;

        const delay =

            options.delay ??

            CONFIG.PROCESSING.BATCH_DELAY;

        const onProgress = options.onProgress;

        const signal = options.signal;

        if (

            !Number.isSafeInteger(size) ||

            size <= 0

        ) {

            throw new Error(

                "Tamanho de lote inválido."

            );

        }

        const total = records.length;

        const totalBatches = Math.ceil(total / size);

        let processed = 0;

        let batchIndex = 0;

        for (

            let index = 0;

            index < total;

            index += size

        ) {

            if (signal?.aborted) {

                throw new DOMException(

                    "Processamento cancelado.",

                    "AbortError"

                );

            }

            const batch = records.slice(

                index,

                index + size

            );

            await processor(

                batch,

                batchIndex,

                totalBatches

            );

            processed += batch.length;

            batchIndex++;

            if (typeof onProgress === "function") {

                onProgress({

                    processed,

                    total,

                    currentBatch: batchIndex,

                    totalBatches,

                    percentage:

                        Math.round(

                            processed / total * 100

                        )

                });

            }

            if (processed < total && delay > 0) {

                await Utils.sleep(delay);

            }

        }

        return {

            processed,

            total,

            totalBatches

        };

    },


    /*
    ======================================================
    AGUARDAR UM INTERVALO DE TEMPO
    ======================================================
    */

    sleep(milliseconds = 0) {

        return new Promise(resolve => {

            setTimeout(resolve, milliseconds);

        });

    },


    /*
    ======================================================
    DEBOUNCE
    EVITAR EXECUÇÕES EXCESSIVAS DURANTE A PESQUISA
    ======================================================
    */

    debounce(

        callback,

        delay = CONFIG.TABLE.SEARCH_DEBOUNCE

    ) {

        let timeout;

        return function (...args) {

            clearTimeout(timeout);

            timeout = setTimeout(() => {

                callback.apply(this, args);

            }, delay);

        };

    },


    /*
    ======================================================
    ATUALIZAR ÍCONES LUCIDE
    ======================================================
    */

    refreshIcons() {

        if (

            window.lucide &&

            typeof window.lucide.createIcons ===

                "function"

        ) {

            window.lucide.createIcons();

        }

    },


    /*
    ======================================================
    EXIBIR NOTIFICAÇÕES
    ======================================================
    */

    notify(

        message,

        type = "info",

        duration = null

    ) {

        const container =

            Utils.getElement("notificationContainer");

        if (!container) {

            console.warn(message);

            return;

        }

        const styles = {

            success: {

                color: "#16a34a",

                background: "#f0fdf4",

                icon: "check-circle"

            },

            error: {

                color: "#dc2626",

                background: "#fef2f2",

                icon: "circle-alert"

            },

            warning: {

                color: "#d97706",

                background: "#fffbeb",

                icon: "triangle-alert"

            },

            info: {

                color: "#0284c7",

                background: "#f0f9ff",

                icon: "info"

            }

        };

        const notificationType =

            Object.hasOwn(styles, type)

                ? type

                : "info";

        const style = styles[notificationType];

        const notification =

            document.createElement("div");

        notification.className =

            `notification notification-${notificationType}`;

        notification.setAttribute(

            "role",

            notificationType === "error"

                ? "alert"

                : "status"

        );

        Object.assign(notification.style, {

            display: "flex",

            alignItems: "center",

            gap: "10px",

            padding: "12px",

            borderRadius: "6px",

            border: "1px solid #dce3eb",

            borderLeft: `4px solid ${style.color}`,

            background: style.background,

            color: "#1e293b",

            boxShadow: "0 4px 12px rgba(0,0,0,.10)",

            fontSize: "13px",

            overflowWrap: "anywhere"

        });

        const icon = document.createElement("i");

        icon.setAttribute(

            "data-lucide",

            style.icon

        );

        icon.style.color = style.color;

        icon.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");

        text.textContent = String(message ?? "");

        text.style.flex = "1";

        const close = document.createElement("button");

        close.type = "button";

        close.setAttribute(

            "aria-label",

            "Fechar notificação"

        );

        close.textContent = "×";

        Object.assign(close.style, {

            border: "none",

            background: "transparent",

            color: "#64748b",

            fontSize: "20px",

            cursor: "pointer"

        });

        let timeoutId;

        const remove = () => {

            clearTimeout(timeoutId);

            notification.remove();

        };

        close.addEventListener("click", remove);

        notification.append(

            icon,

            text,

            close

        );

        container.appendChild(notification);

        Utils.refreshIcons();

        const timeout = duration ??

            (

                notificationType === "error"

                    ? CONFIG.UI.ERROR_NOTIFICATION_DURATION

                    : CONFIG.UI.NOTIFICATION_DURATION

            );

        if (timeout > 0) {

            timeoutId = setTimeout(

                remove,

                timeout

            );

        }

        return notification;

    },


    /*
    ======================================================
    ATALHOS PARA NOTIFICAÇÕES
    ======================================================
    */

    success(message) {

        return Utils.notify(message, "success");

    },


    error(message) {

        return Utils.notify(message, "error");

    },


    warning(message) {

        return Utils.notify(message, "warning");

    },


    info(message) {

        return Utils.notify(message, "info");

    },


    /*
    ======================================================
    GERAR IDENTIFICADOR ÚNICO
    ======================================================
    */

    generateId(prefix = "") {

        if (!window.crypto?.randomUUID) {

            throw new Error(

                "Geração de UUID indisponível."

            );

        }

        const id = window.crypto.randomUUID();

        return prefix

            ? `${prefix}_${id}`

            : id;

    },


    /*
    ======================================================
    VALIDAR CORES GTFS
    FORMATO RRGGBB SEM #
    ======================================================
    */

    isValidGTFSColor(value) {

        return /^[0-9a-fA-F]{6}$/.test(

            String(value ?? "").trim()

        );

    },


    normalizeGTFSColor(value) {

        const color = String(value ?? "")

            .trim()

            .replace(/^#/, "")

            .toUpperCase();

        return Utils.isValidGTFSColor(color)

            ? color

            : null;

    },


    /*
    ======================================================
    CONVERTER COR GTFS PARA CSS
    ======================================================
    */

    gtfsColorToCSS(value, fallback = "#203b56") {

        const color =

            Utils.normalizeGTFSColor(value);

        return color

            ? `#${color}`

            : fallback;

    },


    /*
    ======================================================
    ARMAZENAMENTO LOCAL
    ======================================================
    */

    setLocalStorage(key, value) {

        try {

            localStorage.setItem(

                key,

                JSON.stringify(value)

            );

            return true;

        } catch (error) {

            Utils.logError(

                "Erro ao salvar configuração local.",

                error

            );

            return false;

        }

    },


    getLocalStorage(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            return value === null

                ? fallback

                : JSON.parse(value);

        } catch (error) {

            return fallback;

        }

    },


    removeLocalStorage(key) {

        try {

            localStorage.removeItem(key);

            return true;

        } catch (error) {

            return false;

        }

    },


    /*
    ======================================================
    REGISTRO DE INFORMAÇÕES PARA DESENVOLVIMENTO
    ======================================================
    */

    log(...args) {

        if (CONFIG.APP.DEBUG) {

            console.log(

                "[BuscaBus GTFS Studio]",

                ...args

            );

        }

    },


    logError(...args) {

        if (CONFIG.APP.DEBUG) {

            console.error(

                "[BuscaBus GTFS Studio]",

                ...args

            );

        }

    }

};


/*
==========================================================
DISPONIBILIZAÇÃO GLOBAL DAS FUNÇÕES AUXILIARES
==========================================================
*/

window.Utils = Object.freeze(Utils);
