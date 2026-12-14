import { apiSetConfig } from "./api.js";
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
        const orderedWidgets = [...widgets]
            .sort((a, b) => a.order - b.order)
            .map((widget, index) => ({
                ...widget,
                order: index + 1
            }));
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

// configuração dos sensores
interface SensorSettings {
    id: string;
    name: string;
    unit: string;
    category: "analogico" | "digital";
    enabled: boolean;
    frequency: number;
}
const SENSOR_STORAGE_KEY = "meteo_sensor_settings";

const DEFAULT_SENSOR_SETTINGS: SensorSettings[] = [
    {
        id: "a1",
        name: "Temperatura ambiente",
        unit: "°C",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a2",
        name: "Umidade relativa do ar",
        unit: "%",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a3",
        name: "Radiação solar",
        unit: "W/m²",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a4",
        name: "Temperatura de relva",
        unit: "°C",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a5",
        name: "Umidade do solo",
        unit: "%",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a6",
        name: "Chuva acumulada",
        unit: "mm",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a7",
        name: "Velocidade do vento",
        unit: "km/h",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "a8",
        name: "Direção do vento",
        unit: "°",
        category: "analogico",
        enabled: true,
        frequency: 5
    },
    {
        id: "d1",
        name: "Pressão barométrica",
        unit: "hPa",
        category: "digital",
        enabled: true,
        frequency: 5
    },
    {
        id: "d2",
        name: "Índice UV",
        unit: "UV",
        category: "digital",
        enabled: true,
        frequency: 5
    }
];

//recupera configs dos sensores
function loadSensorSettings(): SensorSettings[] {
    const savedData = localStorage.getItem(SENSOR_STORAGE_KEY);

    if (savedData === null) {
        return DEFAULT_SENSOR_SETTINGS.map(sensor => ({ ...sensor }));
    }

    try {
        const parsedData: unknown = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return DEFAULT_SENSOR_SETTINGS.map(sensor => ({ ...sensor }));
        }
        const savedSensors = parsedData as Partial<SensorSettings>[];

        const sensors = DEFAULT_SENSOR_SETTINGS.map(defaultSensor => {
            const savedSensor = savedSensors.find(
                sensor => sensor?.id === defaultSensor.id
            );
            return {
                ...defaultSensor,
                enabled: typeof savedSensor?.enabled === "boolean"
                    ? savedSensor.enabled
                    : defaultSensor.enabled,

                frequency: typeof savedSensor?.frequency === "number"
                    && Number.isInteger(savedSensor.frequency)
                    && savedSensor.frequency > 0
                    ? savedSensor.frequency
                    : defaultSensor.frequency
            };
        });
        return sensors;
    } catch (error) {
        console.error(
            "Erro ao recuperar as configurações dos sensores:",
            error
        );
        return DEFAULT_SENSOR_SETTINGS.map(sensor => ({ ...sensor }));
    }
}

let sensorSettings: SensorSettings[] = loadSensorSettings();

async function saveSensorSettings(sensor: SensorSettings): Promise<boolean> {
    const enableParameter = sensor.category === "analogico"
        ? `${sensor.id}Enable`
        : `${sensor.id}enable`;
    const frequencyParameter = `${sensor.id}freq`;

    try {
        const enabledSaved = await apiSetConfig(
            enableParameter,
            sensor.enabled ? 1 : 0
        );
        if (!enabledSaved) {
            return false;
        }

        const frequencySaved = await apiSetConfig(
            frequencyParameter,
            sensor.frequency
        );
        if (!frequencySaved) {
            return false;
        }

        try {
            localStorage.setItem(
                SENSOR_STORAGE_KEY,
                JSON.stringify(sensorSettings)
            );
        } catch (storageError) {
            console.error(
                "Erro ao armazenar as configurações localmente:",
            storageError
            );

        }
        return true;

    } catch (error) {
        console.error(
            `Erro ao salvar as configurações do sensor ${sensor.id}:`,
            error
        );
        return false;
    }
}
//exibir sensores
function renderSensorSettings(): void {
    const $container = $("#lista-sensores");

    if ($container.length === 0) {
        console.error("Tabela de sensores não encontrada.");
        return;
    }
    $container.empty();

    sensorSettings.forEach(sensor => {
        const $row = $("<tr>");
        const $sensorId = $("<td>")
            .text(sensor.id.toUpperCase());

        const $name = $("<td>")
            .text(`${sensor.name} (${sensor.unit})`);

        const $checkbox = $("<input>")
            .attr({
                type: "checkbox",
                id: `sensor-enabled-${sensor.id}`
            })
            .prop("checked", sensor.enabled);

        $checkbox.on("change", () => {
            const enabled = Boolean($checkbox.prop("checked"));
            sensorSettings = sensorSettings.map(current => {
                if (current.id === sensor.id) {
                    return {
                        ...current,
                        enabled
                    };
                }
                return current;
            });
        });

        const $enabledCell = $("<td>").append($checkbox);
        const $frequency = $("<input>")
            .attr({
                type: "number",
                min: "1",
                step: "1",
                id: `sensor-frequency-${sensor.id}`,
                "aria-label": `Frequência do sensor ${sensor.id}`
            })
            .addClass("form-control form-control-sm")
            .val(String(sensor.frequency));

        $frequency.on("change", () => {
            const value = Number($frequency.val());
            if (!Number.isInteger(value) || value <= 0) {
                return;
            }
            sensorSettings = sensorSettings.map(current => {
                if (current.id === sensor.id) {
                    return {
                        ...current,
                        frequency: value
                    };
                }
                return current;
            });
        });

        const $frequencyCell = $("<td>").append($frequency);
        const $saveButton = $("<button>")
            .attr({
                type: "button",
                "data-sensor-id": sensor.id
            })
            .addClass("btn btn-primary btn-sm")
            .text("Salvar");

$saveButton.on("click", async () => {
    const frequency = Number($frequency.val());

    if (!Number.isInteger(frequency) || frequency <= 0) {
        $("#mensagem-configuracao")
            .text("Informe uma frequência válida, maior que zero.")
            .removeClass("text-success")
            .addClass("text-danger");

        $frequency.addClass("is-invalid");
        return;
    }
    $frequency.removeClass("is-invalid");
    const enabled = Boolean($checkbox.prop("checked"));
    sensorSettings = sensorSettings.map(current => {
        if (current.id === sensor.id) {
            return {
                ...current,
                enabled,
                frequency
            };
        }
        return current;
    });
    const updatedSensor = sensorSettings.find(
        current => current.id === sensor.id
    );

    if (!updatedSensor) {
        return;
    }
    $saveButton.prop("disabled", true).text("Salvando...");

    const saved = await saveSensorSettings(updatedSensor);
    $saveButton.prop("disabled", false).text("Salvar");
    if (saved) {
        $("#mensagem-configuracao")
            .text(`Configurações do sensor ${sensor.id.toUpperCase()} salvas com sucesso!`)
            .removeClass("text-danger")
            .addClass("text-success");
    } else {
        $("#mensagem-configuracao")
            .text(`Não foi possível salvar as configurações do sensor ${sensor.id.toUpperCase()}. Verifique a conexão e sua autenticação.`)
            .removeClass("text-success")
            .addClass("text-danger");

    }

});

        const $actionCell = $("<td>").append($saveButton);
        $row.append(
            $sensorId,
            $name,
            $enabledCell,
            $frequencyCell,
            $actionCell
        );
        $container.append($row);
    });
}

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

    const temp = orderedWidgets[currentIndex];
    const target = orderedWidgets[targetIndex];
    if (!temp || !target) {
        return;
    }

    orderedWidgets[currentIndex] = target;
    orderedWidgets[targetIndex] = temp;

    widgetConfigs = orderedWidgets.map((widget, index) => ({
        ...widget,
        order: index + 1
    }));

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

    renderSensorSettings();
}

$(document).ready(function () {
    initializeSettingsPage();
});
