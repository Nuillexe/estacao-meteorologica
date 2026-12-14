/**
 * sensors.ts — Membro 3 (Tipagem e conversão dos sensores)
 *
 * Mapeia a1..a8 e d1..d2, converte o valor BRUTO do servidor para a unidade final
 * e registra a leitura na série histórica ANTES de entregar ao restante do sistema.
 * A conversão é responsabilidade deste módulo; charts.ts recebe valores prontos.
 */
export declare enum Sensor {
    A1 = "a1",
    A2 = "a2",
    A3 = "a3",
    A4 = "a4",
    A5 = "a5",
    A6 = "a6",
    A7 = "a7",
    A8 = "a8",
    D1 = "d1",
    D2 = "d2"
}
/** Nomes das séries históricas — grafia EXATA exigida pelo projeto. */
export type SerieHistorica = "temperatura" | "umidade_ar" | "umidade_solo" | "vento_velocidade" | "vento_direcao" | "chuva";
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
    readonly valor: number;
    readonly unidade: string;
    readonly bruto: number;
}
export type Leituras = Partial<Record<Sensor, Leitura>>;
export declare const SENSORES: Readonly<Record<Sensor, SensorDef>>;
export declare const TODOS_SENSORES: readonly Sensor[];
/** Converte valor bruto -> unidade final (interpolação linear), com 1 casa decimal. */
export declare function converterBruto(def: SensorDef, bruto: number): number;
/** Interpreta a resposta "vXXXX" do servidor e devolve o número bruto. */
export declare function parseResposta(texto: string): number;
/** Lê um sensor, converte, registra na série histórica (se houver) e devolve a Leitura. */
export declare function lerSensor(id: Sensor): Promise<Leitura>;
/** Lê todos os sensores em paralelo; os que falharem são ignorados (aviso no console). */
export declare function lerTodos(): Promise<Leituras>;
/** Leitura periódica. Retorna uma função que interrompe o polling. */
export declare function iniciarLeitura(aoAtualizar: (leituras: Leituras) => void, intervaloMs?: number): () => void;
//# sourceMappingURL=sensors.d.ts.map