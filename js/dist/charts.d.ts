export type Periodo = 'tempo-real' | '24h' | '7d' | 'mensal';
export type Agregacao = 'media' | 'soma';
export type AlvoCanvas = string | HTMLCanvasElement;
/** Uma leitura: t = instante em ms (Date.now()), v = valor já convertido. */
export interface Ponto {
    t: number;
    v: number;
}
export interface ResumoSerie {
    media: number | null;
    minimo: number | null;
    maximo: number | null;
    total: number;
}
export interface FaixaGauge {
    /** Limite superior da faixa (mesma unidade do valor). */
    ate: number;
    cor: string;
}
export interface OpcoesGauge {
    min?: number;
    max?: number;
    unidade?: string;
    casas?: number;
    /** 'agulha' = semicírculo com faixas coloridas e ponteiro; 'arco' = arco preenchido. */
    estilo?: 'agulha' | 'arco';
    faixas?: FaixaGauge[];
    cor?: string;
    altura?: number;
}
export interface OpcoesBussola {
    altura?: number;
}
export interface OpcoesHistograma {
    periodo?: Periodo;
    unidade?: string;
    casas?: number;
    comecarEmZero?: boolean;
    altura?: number;
}
export interface OpcoesSobreposto {
    periodo?: Periodo;
    unidadeChuva?: string;
    unidadeTemp?: string;
    casasChuva?: number;
    casasTemp?: number;
    altura?: number;
}
export interface ConfigSimulacao {
    tipo: 'ciclo-diario' | 'chuva';
    /** ciclo-diario: valor médio do dia. */
    base?: number;
    /** ciclo-diario: variação entre madrugada e tarde. */
    amplitude?: number;
    ruido?: number;
    /** chuva: chance (0 a 1) de começar uma chuva a cada passo. */
    probabilidade?: number;
    /** chuva: mm máximos por passo. */
    intensidade?: number;
    min?: number;
    max?: number;
    dias?: number;
    passoMin?: number;
    semente?: number;
}
/** Configurações prontas para os gauges do dashboard. */
export declare const GAUGES: Record<string, OpcoesGauge>;
/** Guarda uma leitura já convertida na série indicada. */
export declare function registrarLeitura(serie: string, valor: number, t?: number): void;
/** Retorna uma cópia das leituras guardadas. */
export declare function obterSerie(serie: string): Ponto[];
/** Apaga uma série (ou todas, se nenhum nome for informado). */
export declare function limparSerie(serie?: string): void;
/**
 * DADOS SIMULADOS: preenche o PASSADO da série (até a primeira leitura real)
 * para permitir testar os filtros de 24h, 7 dias e mensal, já que o servidor
 * não fornece histórico. Não use como se fossem medições reais.
 */
export declare function gerarHistoricoSimulado(nome: string, cfg: ConfigSimulacao): void;
interface Agrupado {
    rotulos: string[];
    valores: (number | null)[];
    amostras: number;
}
/**
 * Agrupa as leituras em intervalos do período escolhido:
 * 24h = 24 horas, 7d = 7 dias, mensal = 30 dias, tempo-real = últimas 30 leituras.
 * Use 'media' para grandezas instantâneas (temperatura) e 'soma' para chuva por intervalo.
 */
export declare function agruparSerie(pontos: Ponto[], periodo: Periodo, agregacao?: Agregacao, agora?: number): Agrupado;
/** Média, mínimo, máximo e total de amostras da série no período (para os textos dos cards). */
export declare function resumirSerie(serie: string | Ponto[], periodo?: Periodo): ResumoSerie;
/** Gauge de valor instantâneo (temperatura, umidade, velocidade do vento...). */
export declare function desenharGauge(alvo: AlvoCanvas, valor: number, opcoes?: OpcoesGauge): void;
/** Converte graus (0 = norte, sentido horário) em ponto cardeal: 68° → "ENE". */
export declare function pontoCardeal(graus: number): string;
/** Bússola com ponteiro na direção do vento (graus: 0 = norte, sentido horário). */
export declare function desenharBussola(alvo: AlvoCanvas, graus: number, opcoes?: OpcoesBussola): void;
/**
 * Histograma (barras) de uma série com curva de tendência.
 * 'serie' pode ser o nome registrado em registrarLeitura() ou uma lista de pontos.
 */
export declare function desenharHistograma(alvo: AlvoCanvas, serie: string | Ponto[], opcoes?: OpcoesHistograma): ResumoSerie;
/**
 * Histograma sobreposto de eixo duplo: barras de chuva (eixo esquerdo, soma por intervalo)
 * e linha de temperatura (eixo direito, média por intervalo) no mesmo gráfico.
 */
export declare function desenharSobreposto(alvo: AlvoCanvas, serieChuva: string | Ponto[], serieTemp: string | Ponto[], opcoes?: OpcoesSobreposto): void;
export {};
//# sourceMappingURL=charts.d.ts.map