/**
 * sensors.ts — Membro 3 (Tipagem e conversão dos sensores)
 *
 * Mapeia a1..a8 e d1..d2, converte o valor BRUTO do servidor para a unidade final
 * e registra a leitura na série histórica ANTES de entregar ao restante do sistema.
 * A conversão é responsabilidade deste módulo; charts.ts recebe valores prontos.
 */

import { apiGet } from "./api.js";
import { registrarLeitura } from "./charts.js"; // Membro 4: registrarLeitura(nome, valor)

// ===================== TIPOS =====================

export enum Sensor {
  A1 = "a1", A2 = "a2", A3 = "a3", A4 = "a4",
  A5 = "a5", A6 = "a6", A7 = "a7", A8 = "a8",
  D1 = "d1", D2 = "d2",
}

/** Nomes das séries históricas — grafia EXATA exigida pelo projeto. */
export type SerieHistorica =
  | "temperatura"
  | "umidade_ar"
  | "umidade_solo"
  | "vento_velocidade"
  | "vento_direcao"
  | "chuva";

export interface SensorDef {
  readonly id: Sensor;
  readonly nome: string;
  readonly unidade: string;
  /** Faixa física equivalente à faixa bruta [0, brutoMax]. */
  readonly min: number;
  readonly max: number;
  /** Maior valor bruto possível: 4095 (analógico) ou 1 (digital 0/1). */
  readonly brutoMax: number;
  /** Série histórica alimentada por este sensor (se houver). */
  readonly serie?: SerieHistorica;
}

/** Objeto tipado devolvido ao restante do sistema. */
export interface Leitura {
  readonly id: Sensor;
  readonly nome: string;
  readonly valor: number;   // já na unidade final
  readonly unidade: string;
  readonly bruto: number;   // valor original do servidor
}

export type Leituras = Partial<Record<Sensor, Leitura>>;

// ===================== TABELA DE MAPEAMENTO =====================
// As faixas min/max são estimativas: valide com o simulador Java e ajuste aqui.

const ANALOGICO = 4095;

export const SENSORES: Readonly<Record<Sensor, SensorDef>> = {
  [Sensor.A1]: { id: Sensor.A1, nome: "Temperatura Ambiente",   unidade: "°C",   min: -10, max: 50,   brutoMax: ANALOGICO, serie: "temperatura" },
  [Sensor.A2]: { id: Sensor.A2, nome: "Umidade Relativa do Ar", unidade: "%",    min: 0,   max: 100,  brutoMax: ANALOGICO, serie: "umidade_ar" },
  [Sensor.A3]: { id: Sensor.A3, nome: "Radiação Solar",         unidade: "W/m²", min: 0,   max: 1200, brutoMax: ANALOGICO },
  [Sensor.A4]: { id: Sensor.A4, nome: "Temperatura de Relva",   unidade: "°C",   min: -10, max: 60,   brutoMax: ANALOGICO },
  [Sensor.A5]: { id: Sensor.A5, nome: "Umidade do Solo",        unidade: "%",    min: 0,   max: 100,  brutoMax: ANALOGICO, serie: "umidade_solo" },
  [Sensor.A6]: { id: Sensor.A6, nome: "Pluviômetro",            unidade: "mm",   min: 0,   max: 100,  brutoMax: ANALOGICO, serie: "chuva" },
  [Sensor.A7]: { id: Sensor.A7, nome: "Velocidade do Vento",    unidade: "km/h", min: 0,   max: 150,  brutoMax: ANALOGICO, serie: "vento_velocidade" },
  [Sensor.A8]: { id: Sensor.A8, nome: "Direção do Vento",       unidade: "°",    min: 0,   max: 360,  brutoMax: ANALOGICO, serie: "vento_direcao" },
  // ATENÇÃO d1/d2: o README os trata como pressão (hPa) e UV (contínuos), mas o documento
  // de orientações diz que digitais retornam 0 ou 1. Se for 0/1, troque brutoMax para 1.
  [Sensor.D1]: { id: Sensor.D1, nome: "Pressão Barométrica",    unidade: "hPa",  min: 900, max: 1100, brutoMax: ANALOGICO },
  [Sensor.D2]: { id: Sensor.D2, nome: "Índice UV",              unidade: "UV",   min: 0,   max: 11,   brutoMax: ANALOGICO },
};

export const TODOS_SENSORES: readonly Sensor[] = Object.values(Sensor);

// ===================== CONVERSÃO =====================

/** Converte valor bruto -> unidade final (interpolação linear), com 1 casa decimal. */
export function converterBruto(def: SensorDef, bruto: number): number {
  const limitado = Math.min(Math.max(bruto, 0), def.brutoMax);
  const valor = def.min + (limitado / def.brutoMax) * (def.max - def.min);
  return Math.round(valor * 10) / 10;
}

/** Interpreta a resposta "vXXXX" do servidor e devolve o número bruto. */
export function parseResposta(texto: string): number {
  const m = /^v(-?\d+(?:\.\d+)?)$/.exec(texto.trim());
  if (!m) {
    throw new Error(`Resposta inesperada do servidor: "${texto}"`);
  }
  return parseFloat(m[1]);
}

// ===================== LEITURA =====================

/** Lê um sensor, converte, registra na série histórica (se houver) e devolve a Leitura. */
export async function lerSensor(id: Sensor): Promise<Leitura> {
  const def = SENSORES[id];
  const bruto = parseResposta(await apiGet(id));
  const valor = converterBruto(def, bruto);

  if (def.serie) {
    registrarLeitura(def.serie, valor);
  }

  return { id, nome: def.nome, valor, unidade: def.unidade, bruto };
}

/** Lê todos os sensores em paralelo; os que falharem são ignorados (aviso no console). */
export async function lerTodos(): Promise<Leituras> {
  const resultados = await Promise.allSettled(TODOS_SENSORES.map((id) => lerSensor(id)));
  const leituras: Record<string, Leitura> = {};

  resultados.forEach((r, i) => {
    if (r.status === "fulfilled") {
      leituras[TODOS_SENSORES[i]] = r.value;
    } else {
      console.warn(`Falha ao ler ${TODOS_SENSORES[i]}:`, r.reason);
    }
  });

  return leituras as Leituras;
}

/** Leitura periódica. Retorna uma função que interrompe o polling. */
export function iniciarLeitura(
  aoAtualizar: (leituras: Leituras) => void,
  intervaloMs = 5000
): () => void {
  const ciclo = async () => aoAtualizar(await lerTodos());
  void ciclo();
  const timer = window.setInterval(ciclo, intervaloMs);
  return () => window.clearInterval(timer);
}
