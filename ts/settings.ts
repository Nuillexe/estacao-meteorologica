
/*
    Arquivo responsável pelas configurações da estação
    meteorológica.

    Gerencia as opções administrativas relacionadas aos
    sensores, como ativação, desativação e configuração
    de parâmetros disponíveis no servidor.

    Também organiza as funcionalidades de configuração
    apresentadas na interface do sistema.
*/

interface WidgetConfig {
    id: string;
    visible: boolean;
    order: number;
}

const STORAGE_KEY = "meteo_dashboard_widgets";

const DEFAULT_WIDGETS: WidgetConfig[] = [

    { id: "temperatura", visible: true, order: 1 },
    { id: "umidade", visible: true, order: 2 },
    { id: "pressao", visible: true, order: 3 },
    { id: "vento", visible: true, order: 4 },
    { id: "histograma", visible: true, order: 5 },
    { id: "sobreposto", visible: true, order: 6 },
    { id: "mapa", visible: true, order: 7 }

];

// RECUPERAR PREFERÊNCIAS DO DASHBOARD
function loadWidgetConfigs(): WidgetConfig[] {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData === null) {
        return DEFAULT_WIDGETS.map(widget => ({ ...widget }));
    }

    try {
        const parsedData: unknown = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return DEFAULT_WIDGETS.map(widget => ({ ...widget }));
        }

        const savedWidgets = parsedData as Partial<WidgetConfig>[];

        const widgets = DEFAULT_WIDGETS.map(defaultWidget => {
            const savedWidget = savedWidgets.find(
                widget => widget?.id === defaultWidget.id
            );
            return {
                id: defaultWidget.id,
                visible: typeof savedWidget?.visible === "boolean"
                    ? savedWidget.visible
                    : defaultWidget.visible,
                order: typeof savedWidget?.order === "number"
                    ? savedWidget.order
                    : defaultWidget.order
            };
        });

        return widgets.sort((a, b) => a.order - b.order);
    } catch (error) {
        console.error("Erro ao recuperar as preferências:", error);
        return DEFAULT_WIDGETS.map(widget => ({ ...widget }));
    }
}
// SALVAR PREFERÊNCIAS DO DASHBOARD
function saveWidgetConfigs(widgets: WidgetConfig[]): boolean {
    try {
        const orderedWidgets = [...widgets].sort(
            (a, b) => a.order - b.order
        );
        const data = JSON.stringify(orderedWidgets);
        localStorage.setItem(STORAGE_KEY, data);
        return true;
    } catch (error) {
        console.error("Erro ao salvar as preferências:", error);

        return false;
    }
}

const WIDGET_NAMES: Record<string, string> = {

    temperatura: "Temperatura ambiente",
    umidade: "Umidade relativa e do solo",
    pressao: "Pressão e radiação UV",
    vento: "Velocidade e direção do vento",
    histograma: "Histograma simples",
    sobreposto: "Histograma sobreposto",
    mapa: "Localização do IFBA"

};
let widgetConfigs: WidgetConfig[] = loadWidgetConfigs();

// EXIBIR WIDGETS NA TELA COM JQUERY
function renderWidgetConfigs(): void {

    const $container = $("#lista-widgets");

    if ($container.length === 0) {
        console.error("Área de personalização não encontrada.");
        return;
    }
    $container.empty();
    const orderedWidgets = [...widgetConfigs].sort(
        (a, b) => a.order - b.order
    );

    orderedWidgets.forEach((widget, index) => {
        const $item = $("<div>").addClass("widget-item");
        const $info = $("<div>");

        const $checkbox = $("<input>")
            .attr({
                type: "checkbox",
                id: `widget-${widget.id}`
            })
            .prop("checked", widget.visible);
        $checkbox.on("change", () => {

            const visible = $checkbox.is(":checked");

            widgetConfigs = widgetConfigs.map(current => {
                if (current.id === widget.id) {
                    return {
                        ...current,
                        visible: visible
                    };
                }
                return current;
            });
        });
        const $label = $("<label>")
            .attr("for", `widget-${widget.id}`)
            .text(WIDGET_NAMES[widget.id] ?? widget.id);
        $info.append($checkbox, $label);

        const $controls = $("<div>");

        const $btnUp = $("<button>")
            .attr({
                type: "button",
                "aria-label": `Mover ${WIDGET_NAMES[widget.id]} para cima`
            })
            .text("↑")
            .prop("disabled", index === 0);
        $btnUp.on("click", () => {

            moveWidget(widget.id, -1);

        });

        const $btnDown = $("<button>")
            .attr({
                type: "button",
                "aria-label": `Mover ${WIDGET_NAMES[widget.id]} para baixo`
            })
            .text("↓")
            .prop("disabled", index === orderedWidgets.length - 1);

        $btnDown.on("click", () => {
            moveWidget(widget.id, 1);
        });

        $controls.append($btnUp, $btnDown);
        $item.append($info, $controls);
        $container.append($item);
    });
}

function moveWidget(
    widgetId: string,
    direction: -1 | 1
): void {
    const orderedWidgets = [...widgetConfigs].sort(
        (a, b) => a.order - b.order
    );

    const currentIndex = orderedWidgets.findIndex(
        widget => widget.id === widgetId
    );
    const targetIndex = currentIndex + direction;

    if (
        currentIndex === -1 ||
        targetIndex < 0 ||
        targetIndex >= orderedWidgets.length
    ) {
        return;
    }

    const currentWidget = orderedWidgets[currentIndex];
    const targetWidget = orderedWidgets[targetIndex];
    if (!currentWidget || !targetWidget) {
        return;
    }
    const currentOrder = currentWidget.order;

    currentWidget.order = targetWidget.order;
    targetWidget.order = currentOrder;

    widgetConfigs = orderedWidgets;
    renderWidgetConfigs();
}

function initializeSettingsPage(): void {
    const $saveButton = $("#btn-salvar-layout");
    const $message = $("#mensagem-personalizacao");

    if ($saveButton.length === 0 || $message.length === 0) {
        console.error("Elementos da configuração não encontrados.");
        return;
    }

    renderWidgetConfigs();
    $saveButton.on("click", () => {
        const saved = saveWidgetConfigs(widgetConfigs);
        if (saved) {
            $message
                .text("Personalização salva com sucesso!")
                .removeClass("text-danger")
                .addClass("text-success");
        } else {
            $message
                .text("Não foi possível salvar a personalização.")
                .removeClass("text-success")
                .addClass("text-danger");

        }
    });
}

$(document).ready(function () {
    initializeSettingsPage();
});
