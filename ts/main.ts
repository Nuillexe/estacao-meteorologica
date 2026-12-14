/**
 * main.ts — Inicialização principal do Dashboard
 *
 * Monta os widgets dentro de #dashboard, integra sensors.ts, charts.ts e map.ts,
 * aplica a personalização salva (ordem/visibilidade) e inicia o polling.
 */

import {
  GAUGES,
  desenharBussola,
  desenharGauge,
  desenharHistograma,
  desenharSobreposto,
  gerarHistoricoSimulado,
  type Periodo,
} from "./charts.js";
import { initializeIfbaMap } from "./map.js";
import { Sensor, iniciarLeitura, type Leituras } from "./sensors.js";

// ===================== CONFIGURAÇÃO DE WIDGETS =====================

type WidgetId =
  | "temperatura"
  | "umidade"
  | "pressao"
  | "vento"
  | "histograma"
  | "sobreposto"
  | "mapa";

interface WidgetConfig {
  id: WidgetId;
  visivel: boolean;
  ordem: number;
}

interface WidgetConfigArmazenado {
  id?: unknown;
  visible?: unknown;
  visivel?: unknown;
  order?: unknown;
  ordem?: unknown;
}

interface EntradaWidgetNormalizada {
  visivel?: boolean;
  ordem?: number;
}

const STORAGE_WIDGETS_KEY = "meteo_dashboard_widgets";
const IFBA_CAMPUS_COORDS_LABEL = "-14.8886° S, -40.8168° O";

const WIDGETS_PADRAO: readonly WidgetConfig[] = [
  { id: "temperatura", visivel: true, ordem: 1 },
  { id: "umidade", visivel: true, ordem: 2 },
  { id: "pressao", visivel: true, ordem: 3 },
  { id: "vento", visivel: true, ordem: 4 },
  { id: "histograma", visivel: true, ordem: 5 },
  { id: "sobreposto", visivel: true, ordem: 6 },
  { id: "mapa", visivel: true, ordem: 7 },
];

const SETORES_CARDEAIS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSO",
  "SO",
  "OSO",
  "O",
  "ONO",
  "NO",
  "NNO",
] as const;

// Estado atual para redesenho ao trocar período
let ultimaTemperatura = 22.8;
let ultimaUmidadeAr = 74;
let ultimaUmidadeSolo = 91;
let ultimaDirecaoVento = 68;
let ultimaVelocidadeVento = 14.2;
let periodoTemp: Periodo = "24h";
let periodoSobreposto: Periodo = "7d";

// ===================== HELPERS =====================

function clonarWidgetsPadrao(): WidgetConfig[] {
  return WIDGETS_PADRAO.map((widget) => ({ ...widget }));
}

function normalizarEntradaWidget(item: unknown): [string, EntradaWidgetNormalizada] | null {
  if (!item || typeof item !== "object" || !("id" in item)) {
    return null;
  }

  const obj = item as WidgetConfigArmazenado;
  if (typeof obj.id !== "string") {
    return null;
  }

  const entrada: EntradaWidgetNormalizada = {};

  if (typeof obj.visible === "boolean") {
    entrada.visivel = obj.visible;
  } else if (typeof obj.visivel === "boolean") {
    entrada.visivel = obj.visivel;
  }

  if (typeof obj.order === "number" && Number.isFinite(obj.order)) {
    entrada.ordem = obj.order;
  } else if (typeof obj.ordem === "number" && Number.isFinite(obj.ordem)) {
    entrada.ordem = obj.ordem;
  }

  return [obj.id, entrada];
}

function carregarConfigWidgets(): WidgetConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_WIDGETS_KEY);
    if (!raw) {
      return clonarWidgetsPadrao();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return clonarWidgetsPadrao();
    }

    const mapaSalvo = new Map<string, EntradaWidgetNormalizada>();
    for (const item of parsed) {
      const normalizado = normalizarEntradaWidget(item);
      if (normalizado) {
        mapaSalvo.set(normalizado[0], normalizado[1]);
      }
    }

    return WIDGETS_PADRAO.map((padrao) => {
      const salvo = mapaSalvo.get(padrao.id);
      return {
        id: padrao.id,
        visivel: salvo?.visivel ?? padrao.visivel,
        ordem: salvo?.ordem ?? padrao.ordem,
      };
    }).sort((a, b) => a.ordem - b.ordem);
  } catch {
    return clonarWidgetsPadrao();
  }
}

function direcaoCardeal(graus: number): string {
  const idx = Math.round((((graus % 360) + 360) % 360) / 22.5) % SETORES_CARDEAIS.length;
  return SETORES_CARDEAIS[idx] ?? "N";
}

function atualizarStatusConexao(online: boolean, texto: string): void {
  const pill = document.getElementById("dashboard-status-pill");
  const label = document.getElementById("dashboard-status-text");
  if (pill) {
    pill.classList.toggle("online", online);
  }
  if (label) {
    label.textContent = texto;
  }
}

function inicializarHistoricoSimuladoSeAusente(): void {
  try {
    if (!localStorage.getItem("meteo_serie_temperatura")) {
      gerarHistoricoSimulado("temperatura", {
        tipo: "ciclo-diario",
        dias: 31,
        passoMin: 30,
        base: 23,
        amplitude: 5,
        ruido: 0.4,
        min: -10,
        max: 50,
      });
    }
    if (!localStorage.getItem("meteo_serie_chuva")) {
      gerarHistoricoSimulado("chuva", {
        tipo: "chuva",
        dias: 31,
        passoMin: 30,
        intensidade: 4,
        probabilidade: 0.03,
        min: 0,
        max: 100,
      });
    }
  } catch (error) {
    console.warn("Não foi possível inicializar histórico simulado:", error);
  }
}

// ===================== TEMPLATES DOS CARDS =====================

function criarCardHTML(id: WidgetId): string {
  switch (id) {
    case "temperatura":
      return `
        <article class="dashboard-card" data-widget-id="temperatura">
          <div class="dashboard-card-header">
            <h2>Temperatura Ambiente</h2>
            <p>Sensor analógico a1 (°C)</p>
          </div>
          <div class="dashboard-card-content">
            <canvas id="gauge-temp"></canvas>
          </div>
        </article>
      `;

    case "umidade":
      return `
        <article class="dashboard-card" data-widget-id="umidade">
          <div class="dashboard-card-header">
            <h2>Umidade do Ar e Solo</h2>
            <p>Sensores a2 e a5 (%)</p>
          </div>
          <div class="dashboard-card-content">
            <div class="gauge-pair" style="display:grid;grid-template-columns:1fr 1fr;">
              <div>
                <h3>Ar atmosférico</h3>
                <canvas id="gauge-umid-ar"></canvas>
              </div>
              <div>
                <h3>Solo</h3>
                <canvas id="gauge-umid-solo"></canvas>
              </div>
            </div>
          </div>
        </article>
      `;

    case "pressao":
      return `
        <article class="dashboard-card" data-widget-id="pressao">
          <div class="dashboard-card-header">
            <h2>Pressão &amp; Radiação UV</h2>
            <p>Sensores d1, d2, a3 e a4</p>
          </div>
          <div class="dashboard-card-content">
            <div class="metric-placeholder">
              <span>Pressão Barométrica</span>
              <strong id="val-pressao">1013.2 <small>hPa</small></strong>
            </div>
            <div class="metric-placeholder">
              <span>Índice UV · Radiação</span>
              <strong id="val-uv">4.5 <small>UV · <span id="val-radiacao">193</span> W/m²</small></strong>
            </div>
          </div>
        </article>
      `;

    case "vento":
      return `
        <article class="dashboard-card" data-widget-id="vento">
          <div class="dashboard-card-header">
            <h2>Velocidade &amp; Direção do Vento</h2>
            <p>Sensores a7 e a8</p>
          </div>
          <div class="dashboard-card-content">
            <div class="gauge-pair">
              <div></div>
              <div>
                <h3>Direção</h3>
                <canvas id="bussola"></canvas>
                <div>
                  <div style="font-size:26px;font-weight:700;color:#0f172a;line-height:1.1;margin-bottom:8px;">
                    <span id="val-vento-vel">14.2</span> <small style="font-size:12px;color:#64748b;">km/h</small>
                  </div>
                  <span id="direcao-vento">ENE (68°)</span>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;

    case "histograma":
      return `
        <article class="dashboard-card" data-widget-id="histograma">
          <div class="dashboard-card-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div>
              <h2>Histograma de Temperatura</h2>
              <p>Série histórica (°C)</p>
            </div>
            <div class="chart-controls">
              <select id="select-periodo-temp" aria-label="Período do histograma de temperatura">
                <option value="tempo-real">Tempo real</option>
                <option value="24h" selected>24 horas</option>
                <option value="7d">7 dias</option>
                <option value="mensal">Mensal</option>
              </select>
            </div>
          </div>
          <div class="dashboard-card-content">
            <canvas id="hist-temp"></canvas>
          </div>
        </article>
      `;

    case "sobreposto":
      return `
        <article class="dashboard-card" data-widget-id="sobreposto">
          <div class="dashboard-card-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div>
              <h2>Chuva × Temperatura</h2>
              <p>Precipitação (mm) e temperatura (°C)</p>
            </div>
            <div class="chart-controls">
              <select id="select-periodo-sobreposto" aria-label="Período do gráfico chuva e temperatura">
                <option value="tempo-real">Tempo real</option>
                <option value="24h">24 horas</option>
                <option value="7d" selected>7 dias</option>
                <option value="mensal">Mensal</option>
              </select>
            </div>
          </div>
          <div class="dashboard-card-content">
            <canvas id="hist-chuva-temp"></canvas>
          </div>
        </article>
      `;

    case "mapa":
      return `
        <article class="dashboard-card" data-widget-id="mapa">
          <div class="dashboard-card-header">
            <h2>Localização da Estação Meteorológica</h2>
            <p>IFBA — Campus Vitória da Conquista (${IFBA_CAMPUS_COORDS_LABEL})</p>
          </div>
          <div class="dashboard-card-content">
            <div id="mapa-ifba"></div>
          </div>
        </article>
      `;
  }
}

// ===================== DESENHO E ATUALIZAÇÃO =====================

function redesenharGraficos(): void {
  if (document.getElementById("gauge-temp")) {
    desenharGauge("gauge-temp", ultimaTemperatura, GAUGES.temperatura);
  }
  if (document.getElementById("gauge-umid-ar")) {
    desenharGauge("gauge-umid-ar", ultimaUmidadeAr, GAUGES.umidadeAr);
  }
  if (document.getElementById("gauge-umid-solo")) {
    desenharGauge("gauge-umid-solo", ultimaUmidadeSolo, GAUGES.umidadeSolo);
  }
  if (document.getElementById("bussola")) {
    desenharBussola("bussola", ultimaDirecaoVento);
  }
  if (document.getElementById("hist-temp")) {
    desenharHistograma("hist-temp", "temperatura", {
      periodo: periodoTemp,
      unidade: "°C",
    });
  }
  if (document.getElementById("hist-chuva-temp")) {
    desenharSobreposto("hist-chuva-temp", "chuva", "temperatura", {
      periodo: periodoSobreposto,
    });
  }
}

function aplicarLeituras(leituras: Leituras): void {
  const chaves = Object.keys(leituras);
  if (chaves.length === 0) {
    atualizarStatusConexao(false, "Aguardando servidor Java (modo demonstração)");
    return;
  }

  atualizarStatusConexao(true, `Estação online · ${chaves.length} sensor(es) ativos`);

  if (leituras[Sensor.A1]) {
    ultimaTemperatura = leituras[Sensor.A1].valor;
  }
  if (leituras[Sensor.A2]) {
    ultimaUmidadeAr = leituras[Sensor.A2].valor;
  }
  if (leituras[Sensor.A5]) {
    ultimaUmidadeSolo = leituras[Sensor.A5].valor;
  }
  if (leituras[Sensor.A7]) {
    ultimaVelocidadeVento = leituras[Sensor.A7].valor;
    const elVel = document.getElementById("val-vento-vel");
    if (elVel) {
      elVel.textContent = ultimaVelocidadeVento.toFixed(1);
    }
  }
  if (leituras[Sensor.A8]) {
    ultimaDirecaoVento = leituras[Sensor.A8].valor;
    const elDir = document.getElementById("direcao-vento");
    if (elDir) {
      elDir.textContent = `${direcaoCardeal(ultimaDirecaoVento)} (${Math.round(ultimaDirecaoVento)}°)`;
    }
  }

  const pressao = leituras[Sensor.D1]?.valor;
  const uv = leituras[Sensor.D2]?.valor;
  const radiacao = leituras[Sensor.A3]?.valor;

  const elPressao = document.getElementById("val-pressao");
  if (elPressao && pressao !== undefined) {
    elPressao.innerHTML = `${pressao.toFixed(1)} <small>hPa</small>`;
  }

  const elUv = document.getElementById("val-uv");
  if (elUv && (uv !== undefined || radiacao !== undefined)) {
    const uvTxt = uv !== undefined ? uv.toFixed(1) : "4.5";
    const radTxt = radiacao !== undefined ? Math.round(radiacao).toString() : "193";
    elUv.innerHTML = `${uvTxt} <small>UV · ${radTxt} W/m²</small>`;
  }

  redesenharGraficos();
}

function registrarEventosControles(): void {
  const selectTemp = document.getElementById("select-periodo-temp") as HTMLSelectElement | null;
  selectTemp?.addEventListener("change", () => {
    periodoTemp = selectTemp.value as Periodo;
    desenharHistograma("hist-temp", "temperatura", {
      periodo: periodoTemp,
      unidade: "°C",
    });
  });

  const selectSobreposto = document.getElementById(
    "select-periodo-sobreposto",
  ) as HTMLSelectElement | null;
  selectSobreposto?.addEventListener("change", () => {
    periodoSobreposto = selectSobreposto.value as Periodo;
    desenharSobreposto("hist-chuva-temp", "chuva", "temperatura", {
      periodo: periodoSobreposto,
    });
  });
}

// ===================== INICIALIZAÇÃO =====================

function inicializarDashboard(): void {
  const container = document.getElementById("dashboard");
  if (!container) {
    return;
  }

  inicializarHistoricoSimuladoSeAusente();

  const widgets = carregarConfigWidgets().filter((w) => w.visivel);
  const cardsHTML = widgets.map((w) => criarCardHTML(w.id)).join("");

  container.innerHTML = `
    <div class="dashboard-welcome">
      <span class="dashboard-eyebrow">Monitoramento em Tempo Real · IFBA Vitória da Conquista</span>
      <div class="dashboard-status" id="dashboard-status-pill">
        <span class="status-indicator"></span>
        <span id="dashboard-status-text">Conectando à estação...</span>
      </div>
    </div>
    <section class="dashboard-grid" aria-label="Widgets meteorológicos">
      ${cardsHTML}
    </section>
  `;

  if (document.getElementById("mapa-ifba")) {
    initializeIfbaMap("mapa-ifba");
  }

  registrarEventosControles();
  redesenharGraficos();

  iniciarLeitura((leituras) => {
    aplicarLeituras(leituras);
  }, 5000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializarDashboard);
} else {
  inicializarDashboard();
}