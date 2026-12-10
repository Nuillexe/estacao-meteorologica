/*
    Arquivo responsável pela criação e atualização
    dos gráficos e indicadores meteorológicos.

    Organiza os dados recebidos dos sensores para
    apresentar informações por meio de gráficos,
    indicadores visuais e séries históricas.

    Trabalha em conjunto com os módulos de sensores
    e dashboard.

    ---------------------------------------------------------------
    COMO USAR (Membros 3 e 5)

    Tudo é desenhado com a Canvas API nativa (sem biblioteca externa).
    As funções recebem valores JÁ CONVERTIDOS para a unidade final
    (°C, %, mm, km/h, graus). A conversão do valor bruto do servidor
    é responsabilidade do sensors.ts.

    1) A cada leitura do servidor (ex.: a cada 5 s), guarde o valor:
         registrarLeitura('temperatura', 22.8);
         registrarLeitura('chuva', 0.2);

    2) Desenhe os componentes (o 1º argumento é o id do <canvas>
       ou o próprio elemento). O canvas deve estar dentro de um
       contêiner com largura definida; a altura é calculada
       automaticamente (ou passe { altura: 220 }).
         desenharGauge('gauge-temp', 22.8, GAUGES.temperatura);
         desenharGauge('gauge-umid-ar', 74, GAUGES.umidadeAr);
         desenharGauge('gauge-umid-solo', 91, GAUGES.umidadeSolo);
         desenharBussola('bussola', 68);
         desenharHistograma('hist-temp', 'temperatura', { periodo: '24h', unidade: '°C' });
         desenharSobreposto('hist-chuva-temp', 'chuva', 'temperatura', { periodo: '7d' });

    3) Filtro de período (Tempo Real, 24 Horas, 7 Dias, Mensal):
       basta chamar de novo os desenhos de histograma com o novo
       'periodo' ('tempo-real' | '24h' | '7d' | 'mensal').

    4) Os gráficos se redesenham sozinhos quando o contêiner muda
       de tamanho (ex.: ao arrastar/reordenar os cards).

    ATENÇÃO: o servidor Java não guarda histórico. Esta camada
    mantém as leituras em memória (e no localStorage) enquanto o
    dashboard está em uso. Para testar os filtros de 24h/7d/mensal
    antes de haver dados reais, use gerarHistoricoSimulado().
    ---------------------------------------------------------------
*/

/* ===================== Tipos públicos ===================== */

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

/* ===================== Constantes ===================== */

const LOCALE = 'pt-BR';
const MAX_PONTOS = 5000;
const PONTOS_TEMPO_REAL = 30;
const PREFIXO_STORAGE = 'meteo_serie_';
const FONTE = '"Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif';

const CORES = {
    azul: '#29b6f6',
    azulClaro: '#5bc0f8',
    azulEscuro: '#1e6fd0',
    verde: '#10b981',
    vermelho: '#ef4444',
    laranja: '#f59e0b',
    laranjaEscuro: '#b45309',
    texto: '#1e293b',
    textoSuave: '#64748b',
    grade: '#e2e8f0',
    trilho: '#e5e9f0'
};

/** Configurações prontas para os gauges do dashboard. */
export const GAUGES: Record<string, OpcoesGauge> = {
    temperatura: { min: 10, max: 40, unidade: '°C', casas: 1, estilo: 'agulha' },
    umidadeAr: { min: 0, max: 100, unidade: '%', casas: 0, estilo: 'arco', cor: CORES.azulEscuro },
    umidadeSolo: { min: 0, max: 100, unidade: '%', casas: 0, estilo: 'arco', cor: CORES.verde },
    ventoVelocidade: { min: 0, max: 60, unidade: 'km/h', casas: 1, estilo: 'arco', cor: CORES.azul }
};

/* ===================== Armazenamento das séries ===================== */

const series = new Map<string, Ponto[]>();
const salvarAgendado = new Map<string, number>();

function carregar(nome: string): Ponto[] {
    let dados = series.get(nome);
    if (!dados) {
        dados = [];
        try {
            const bruto = localStorage.getItem(PREFIXO_STORAGE + nome);
            if (bruto) {
                const lista = JSON.parse(bruto);
                if (Array.isArray(lista)) {
                    dados = lista.filter(
                        (p: Ponto) => p && Number.isFinite(p.t) && Number.isFinite(p.v)
                    );
                }
            }
        } catch {
            /* localStorage indisponível: segue só em memória */
        }
        series.set(nome, dados);
    }
    return dados;
}

function persistir(nome: string): void {
    if (salvarAgendado.has(nome)) return;
    const id = window.setTimeout(() => {
        salvarAgendado.delete(nome);
        try {
            localStorage.setItem(PREFIXO_STORAGE + nome, JSON.stringify(carregar(nome)));
        } catch {
            /* cota cheia ou modo privado: ignora */
        }
    }, 2000);
    salvarAgendado.set(nome, id);
}

function resolver(serie: string | Ponto[]): Ponto[] {
    return typeof serie === 'string' ? carregar(serie) : serie;
}

/** Guarda uma leitura já convertida na série indicada. */
export function registrarLeitura(serie: string, valor: number, t: number = Date.now()): void {
    if (!Number.isFinite(valor)) return;
    const dados = carregar(serie);
    dados.push({ t, v: valor });
    if (dados.length > MAX_PONTOS) dados.splice(0, dados.length - MAX_PONTOS);
    persistir(serie);
}

/** Retorna uma cópia das leituras guardadas. */
export function obterSerie(serie: string): Ponto[] {
    return carregar(serie).slice();
}

/** Apaga uma série (ou todas, se nenhum nome for informado). */
export function limparSerie(serie?: string): void {
    const nomes: string[] = [];
    if (serie) {
        nomes.push(serie);
    } else {
        series.forEach((_v, k) => nomes.push(k));
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const chave = localStorage.key(i);
                if (chave && chave.startsWith(PREFIXO_STORAGE)) {
                    nomes.push(chave.substring(PREFIXO_STORAGE.length));
                }
            }
        } catch {
            /* ignora */
        }
    }
    for (const nome of nomes) {
        series.delete(nome);
        try {
            localStorage.removeItem(PREFIXO_STORAGE + nome);
        } catch {
            /* ignora */
        }
    }
}

/**
 * DADOS SIMULADOS: preenche o PASSADO da série (até a primeira leitura real)
 * para permitir testar os filtros de 24h, 7 dias e mensal, já que o servidor
 * não fornece histórico. Não use como se fossem medições reais.
 */
export function gerarHistoricoSimulado(nome: string, cfg: ConfigSimulacao): void {
    const dias = cfg.dias ?? 31;
    const passo = (cfg.passoMin ?? 30) * 60000;
    const agora = Date.now();
    const existentes = carregar(nome);
    const limite = existentes.length ? existentes[0].t : agora;

    let semente = cfg.semente ?? 12345;
    const aleatorio = (): number => {
        semente = (semente + 0x6d2b79f5) | 0;
        let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const novos: Ponto[] = [];
    let chuvaRestante = 0;
    let desvioDia = 0;
    let diaAtual = -1;

    for (let t = agora - dias * 86400000; t < limite; t += passo) {
        const d = new Date(t);
        let v: number;

        if (cfg.tipo === 'chuva') {
            if (chuvaRestante > 0) {
                chuvaRestante--;
                v = (cfg.intensidade ?? 2) * (0.2 + aleatorio() * 0.8);
            } else {
                if (aleatorio() < (cfg.probabilidade ?? 0.012)) {
                    chuvaRestante = 1 + Math.floor(aleatorio() * 5);
                }
                v = 0;
            }
        } else {
            if (d.getDate() !== diaAtual) {
                diaAtual = d.getDate();
                desvioDia = (aleatorio() - 0.5) * 2 * (cfg.amplitude ?? 5) * 0.25;
            }
            const hora = d.getHours() + d.getMinutes() / 60;
            v =
                (cfg.base ?? 24) +
                (cfg.amplitude ?? 5) * Math.sin((2 * Math.PI * (hora - 9)) / 24) +
                desvioDia +
                (aleatorio() - 0.5) * 2 * (cfg.ruido ?? 0.4);
        }

        if (cfg.min !== undefined) v = Math.max(cfg.min, v);
        if (cfg.max !== undefined) v = Math.min(cfg.max, v);
        novos.push({ t, v: Math.round(v * 10) / 10 });
    }

    series.set(nome, novos.concat(existentes).slice(-MAX_PONTOS));
    persistir(nome);
}

/* ===================== Agrupamento por período ===================== */

interface Agrupado {
    rotulos: string[];
    valores: (number | null)[];
    amostras: number;
}

interface Baldes {
    n: number;
    inicios: number[];
    rotulos: string[];
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function dois(n: number): string {
    return n < 10 ? '0' + n : String(n);
}

function definirBaldes(periodo: Exclude<Periodo, 'tempo-real'>, agora: number): Baldes {
    const n = periodo === '24h' ? 24 : periodo === '7d' ? 7 : 30;
    const ref = new Date(agora);
    const inicios: number[] = [];
    const rotulos: string[] = [];

    for (let i = 0; i <= n; i++) {
        const deslocamento = i - (n - 1);
        const inicio =
            periodo === '24h'
                ? new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), ref.getHours() + deslocamento)
                : new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() + deslocamento);
        inicios.push(inicio.getTime());
        if (i < n) {
            if (periodo === '24h') {
                rotulos.push(dois(inicio.getHours()) + 'h');
            } else if (periodo === '7d') {
                rotulos.push(
                    DIAS_SEMANA[inicio.getDay()] + ' ' + dois(inicio.getDate()) + '/' + dois(inicio.getMonth() + 1)
                );
            } else {
                rotulos.push(dois(inicio.getDate()) + '/' + dois(inicio.getMonth() + 1));
            }
        }
    }
    return { n, inicios, rotulos };
}

function horaCompleta(t: number): string {
    const d = new Date(t);
    return dois(d.getHours()) + ':' + dois(d.getMinutes()) + ':' + dois(d.getSeconds());
}

/**
 * Agrupa as leituras em intervalos do período escolhido:
 * 24h = 24 horas, 7d = 7 dias, mensal = 30 dias, tempo-real = últimas 30 leituras.
 * Use 'media' para grandezas instantâneas (temperatura) e 'soma' para chuva por intervalo.
 */
export function agruparSerie(
    pontos: Ponto[],
    periodo: Periodo,
    agregacao: Agregacao = 'media',
    agora: number = Date.now()
): Agrupado {
    if (periodo === 'tempo-real') {
        const ultimos = pontos.slice(-PONTOS_TEMPO_REAL);
        return {
            rotulos: ultimos.map((p) => horaCompleta(p.t)),
            valores: ultimos.map((p) => p.v),
            amostras: ultimos.length
        };
    }

    const b = definirBaldes(periodo, agora);
    const soma: number[] = new Array(b.n).fill(0);
    const cont: number[] = new Array(b.n).fill(0);
    let amostras = 0;

    for (const p of pontos) {
        if (p.t < b.inicios[0] || p.t >= b.inicios[b.n]) continue;
        let i = b.n - 1;
        while (i > 0 && p.t < b.inicios[i]) i--;
        soma[i] += p.v;
        cont[i]++;
        amostras++;
    }

    const valores = soma.map((s, i) => (cont[i] === 0 ? null : agregacao === 'soma' ? s : s / cont[i]));
    return { rotulos: b.rotulos, valores, amostras };
}

/** Média, mínimo, máximo e total de amostras da série no período (para os textos dos cards). */
export function resumirSerie(serie: string | Ponto[], periodo: Periodo = '24h'): ResumoSerie {
    const todos = resolver(serie);
    let pts: Ponto[];
    if (periodo === 'tempo-real') {
        pts = todos.slice(-PONTOS_TEMPO_REAL);
    } else {
        const b = definirBaldes(periodo, Date.now());
        pts = todos.filter((p) => p.t >= b.inicios[0] && p.t < b.inicios[b.n]);
    }
    if (!pts.length) return { media: null, minimo: null, maximo: null, total: 0 };

    let soma = 0;
    let minimo = pts[0].v;
    let maximo = pts[0].v;
    for (const p of pts) {
        soma += p.v;
        if (p.v < minimo) minimo = p.v;
        if (p.v > maximo) maximo = p.v;
    }
    return { media: soma / pts.length, minimo, maximo, total: pts.length };
}

/* ===================== Utilidades de desenho ===================== */

function fmt(v: number, casas: number): string {
    return v.toLocaleString(LOCALE, { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function limitar(v: number, a: number, b: number): number {
    return Math.min(b, Math.max(a, v));
}

function misturar(c1: string, c2: string, t: number): string {
    const ler = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.substring(i, i + 2), 16));
    const a = ler(c1);
    const b = ler(c2);
    const k = limitar(t, 0, 1);
    return 'rgb(' + a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(',') + ')';
}

function passoBonito(bruto: number): number {
    const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
    const m = bruto / mag;
    const nice = [1, 2, 2.5, 5, 10].find((x) => x >= m - 1e-9) ?? 10;
    return nice * mag;
}

interface Escala {
    min: number;
    max: number;
    passo: number;
    ticks: number[];
}

/** Escala com número fixo de intervalos e valores "redondos" nos eixos. */
function escalaFixa(min: number, max: number, intervalos: number): Escala {
    if (max - min < 1e-9) {
        min -= 1;
        max += 1;
    }
    let passo = passoBonito((max - min) / intervalos);
    let inicio = Math.floor(min / passo + 1e-9) * passo;
    while (inicio + passo * intervalos < max - 1e-9) {
        passo = passoBonito(passo * 1.01);
        inicio = Math.floor(min / passo + 1e-9) * passo;
    }
    const ticks: number[] = [];
    for (let i = 0; i <= intervalos; i++) ticks.push(Number((inicio + i * passo).toFixed(8)));
    return { min: ticks[0], max: ticks[intervalos], passo, ticks };
}

function casasDoPasso(passo: number): number {
    const s = Number(passo.toFixed(6)).toString();
    return Math.min(2, (s.split('.')[1] || '').length);
}

function obterCanvas(alvo: AlvoCanvas): HTMLCanvasElement | null {
    const el = typeof alvo === 'string' ? document.getElementById(alvo.replace(/^#/, '')) : alvo;
    return el instanceof HTMLCanvasElement ? el : null;
}

interface Contexto {
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
}

/** Ajusta o canvas à largura do contêiner (nítido em telas HiDPI) e limpa a área. */
function preparar(canvas: HTMLCanvasElement, calcAltura: (largura: number) => number): Contexto | null {
    const pai = canvas.parentElement;
    if (!pai) return null;
    const estilo = getComputedStyle(pai);
    const w = Math.floor(
        pai.clientWidth - (parseFloat(estilo.paddingLeft) || 0) - (parseFloat(estilo.paddingRight) || 0)
    );
    if (w < 40) return null;
    const h = Math.max(60, Math.round(calcAltura(w)));
    const dpr = window.devicePixelRatio || 1;

    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
}

const registro = new WeakMap<HTMLCanvasElement, { redesenhar: () => void; largura: number }>();

/** Guarda a função de desenho e a executa de novo quando a largura do contêiner muda. */
function registrarDesenho(alvo: AlvoCanvas, renderizar: (canvas: HTMLCanvasElement) => void): void {
    const canvas = obterCanvas(alvo);
    if (!canvas) return;
    const executar = (): void => renderizar(canvas);

    const existente = registro.get(canvas);
    if (existente) {
        existente.redesenhar = executar;
    } else if (canvas.parentElement) {
        const pai = canvas.parentElement;
        const item = { redesenhar: executar, largura: pai.clientWidth };
        registro.set(canvas, item);
        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(() => {
                if (pai.clientWidth !== item.largura) {
                    item.largura = pai.clientWidth;
                    item.redesenhar();
                }
            }).observe(pai);
        }
    }
    executar();
}

function semDados(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.fillStyle = CORES.textoSuave;
    ctx.font = '13px ' + FONTE;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sem dados no período', w / 2, h / 2);
}

function barraArredondada(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    const raio = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + raio);
    ctx.arcTo(x, y, x + raio, y, raio);
    ctx.lineTo(x + w - raio, y);
    ctx.arcTo(x + w, y, x + w, y + raio, raio);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
}

function curvaSuave(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[]): void {
    if (pts.length < 2) return;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] ?? pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] ?? p2;
        ctx.bezierCurveTo(
            p1.x + (p2.x - p0.x) / 6,
            p1.y + (p2.y - p0.y) / 6,
            p2.x - (p3.x - p1.x) / 6,
            p2.y - (p3.y - p1.y) / 6,
            p2.x,
            p2.y
        );
    }
}

function mediaMovel(valores: (number | null)[], janela: number): (number | null)[] {
    const meio = Math.floor(janela / 2);
    return valores.map((v, i) => {
        if (v === null) return null;
        let soma = 0;
        let cont = 0;
        for (let j = i - meio; j <= i + meio; j++) {
            const x = valores[j];
            if (x !== undefined && x !== null) {
                soma += x;
                cont++;
            }
        }
        return soma / cont;
    });
}

/**
 * Desenha os rótulos do eixo X sem sobreposição: usa uma linha; se não couber e o rótulo
 * tiver espaço (ex.: "Seg 04/12"), quebra em duas linhas; se ainda não couber, pula rótulos.
 */
function rotulosEixoX(
    ctx: CanvasRenderingContext2D,
    rotulos: string[],
    x0: number,
    slot: number,
    yBase: number
): void {
    const n = rotulos.length;
    const largura = (s: string): number => ctx.measureText(s).width;
    ctx.font = '11px ' + FONTE;
    ctx.fillStyle = CORES.textoSuave;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    const maiorTotal = Math.max(1, ...rotulos.map(largura));
    const duasLinhas = maiorTotal + 8 > slot && rotulos.some((r) => r.indexOf(' ') > 0);
    const maiorParte = duasLinhas
        ? Math.max(1, ...rotulos.map((r) => Math.max(...r.split(' ').map(largura))))
        : maiorTotal;
    const passo = Math.max(1, Math.ceil((maiorParte + 8) / slot));

    for (let i = 0; i < n; i++) {
        if ((n - 1 - i) % passo !== 0 || !rotulos[i]) continue;
        const cx = x0 + i * slot + slot / 2;
        if (duasLinhas) {
            const partes = rotulos[i].split(' ');
            ctx.fillText(partes[0], cx, yBase);
            ctx.fillText(partes.slice(1).join(' '), cx, yBase + 12);
        } else {
            ctx.fillText(rotulos[i], cx, yBase);
        }
    }
}

/* ===================== Gauge ===================== */

function renderGauge(canvas: HTMLCanvasElement, valor: number, o: OpcoesGauge): void {
    const estilo = o.estilo ?? 'agulha';
    const c = preparar(canvas, (w) => o.altura ?? (estilo === 'agulha' ? Math.min(w * 0.72, 240) : Math.min(w * 0.58, 150)));
    if (!c) return;
    const { ctx, w, h } = c;

    const min = o.min ?? 0;
    const max = o.max ?? 100;
    const unidade = o.unidade ?? '';
    const valido = Number.isFinite(valor);
    const fracao = valido ? limitar((valor - min) / (max - min), 0, 1) : 0;
    const cx = w / 2;

    if (estilo === 'agulha') {
        const casas = o.casas ?? 1;
        const r = Math.min((w - 24) / 2, h * 0.62);
        const cy = 14 + r;
        const espessura = Math.max(10, r * 0.22);
        const raioArco = r - espessura / 2;
        const faixas: FaixaGauge[] = o.faixas ?? [
            { ate: min + (max - min) * 0.3, cor: CORES.azul },
            { ate: min + (max - min) * 0.7, cor: CORES.verde },
            { ate: max, cor: CORES.vermelho }
        ];

        // faixas coloridas
        let inicioFaixa = min;
        ctx.lineWidth = espessura;
        ctx.lineCap = 'butt';
        for (const f of faixas) {
            const a0 = Math.PI + limitar((inicioFaixa - min) / (max - min), 0, 1) * Math.PI;
            const a1 = Math.PI + limitar((f.ate - min) / (max - min), 0, 1) * Math.PI;
            if (a1 > a0) {
                ctx.beginPath();
                ctx.arc(cx, cy, raioArco, a0, a1);
                ctx.strokeStyle = f.cor;
                ctx.stroke();
            }
            inicioFaixa = f.ate;
        }

        // limites do mostrador
        ctx.fillStyle = CORES.textoSuave;
        ctx.font = '11px ' + FONTE;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const xBorda = r - espessura / 2;
        ctx.fillText(fmt(min, 0) + unidade, cx - xBorda, cy + 16);
        ctx.fillText(fmt(max, 0) + unidade, cx + xBorda, cy + 16);

        // ponteiro
        if (valido) {
            const ang = Math.PI + fracao * Math.PI;
            const comprimento = r - espessura * 0.3;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(ang) * comprimento, cy + Math.sin(ang) * comprimento);
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.strokeStyle = CORES.texto;
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CORES.texto;
        ctx.stroke();

        // valor
        const tam = limitar(r * 0.28, 16, 40);
        const texto = valido ? fmt(valor, casas) : '--';
        ctx.font = '700 ' + tam + 'px ' + FONTE;
        const larguraValor = ctx.measureText(texto).width;
        ctx.font = '400 ' + tam * 0.6 + 'px ' + FONTE;
        const larguraUnidade = unidade ? ctx.measureText(unidade).width + 4 : 0;
        const x0 = cx - (larguraValor + larguraUnidade) / 2;
        const yBase = cy + 14 + tam;
        ctx.textAlign = 'left';
        ctx.fillStyle = CORES.texto;
        ctx.font = '700 ' + tam + 'px ' + FONTE;
        ctx.fillText(texto, x0, yBase);
        ctx.fillStyle = CORES.textoSuave;
        ctx.font = '400 ' + tam * 0.6 + 'px ' + FONTE;
        ctx.fillText(unidade, x0 + larguraValor + 4, yBase);
    } else {
        const casas = o.casas ?? 0;
        const cor = o.cor ?? CORES.azul;
        const espessura = Math.max(10, Math.min(w, h * 2) * 0.12);
        const cy = h - 8;
        const r = Math.min(w / 2 - espessura / 2 - 4, cy - espessura / 2 - 4);
        const raioArco = r;

        ctx.lineWidth = espessura;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, raioArco, Math.PI, Math.PI * 2);
        ctx.strokeStyle = CORES.trilho;
        ctx.stroke();

        if (fracao > 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, raioArco, Math.PI, Math.PI + fracao * Math.PI);
            ctx.strokeStyle = cor;
            ctx.stroke();
        }

        const tam = limitar(r * 0.5, 14, 36);
        const texto = valido ? fmt(valor, casas) + (unidade.length <= 2 ? unidade : '') : '--';
        ctx.fillStyle = CORES.texto;
        ctx.font = '700 ' + tam + 'px ' + FONTE;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(texto, cx, cy - r * 0.12);
        if (unidade.length > 2) {
            ctx.fillStyle = CORES.textoSuave;
            ctx.font = '400 ' + Math.max(10, tam * 0.4) + 'px ' + FONTE;
            ctx.fillText(unidade, cx, cy - r * 0.12 + Math.max(12, tam * 0.5));
        }
    }
}

/** Gauge de valor instantâneo (temperatura, umidade, velocidade do vento...). */
export function desenharGauge(alvo: AlvoCanvas, valor: number, opcoes: OpcoesGauge = {}): void {
    registrarDesenho(alvo, (canvas) => renderGauge(canvas, valor, opcoes));
}

/* ===================== Bússola / rosa dos ventos ===================== */

const PONTOS_CARDEAIS = [
    'N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE',
    'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'
];

/** Converte graus (0 = norte, sentido horário) em ponto cardeal: 68° → "ENE". */
export function pontoCardeal(graus: number): string {
    const g = ((graus % 360) + 360) % 360;
    return PONTOS_CARDEAIS[Math.round(g / 22.5) % 16];
}

function renderBussola(canvas: HTMLCanvasElement, graus: number, o: OpcoesBussola): void {
    const c = preparar(canvas, (w) => o.altura ?? Math.min(220, w));
    if (!c) return;
    const { ctx, w, h } = c;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - 6;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = CORES.grade;
    ctx.stroke();

    // marcações a cada 10°, maiores a cada 90°
    ctx.lineCap = 'round';
    for (let g = 0; g < 360; g += 10) {
        const maior = g % 90 === 0;
        const a = ((g - 90) * Math.PI) / 180;
        const r1 = r - 5;
        const r2 = r1 - (maior ? 9 : 4);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.lineWidth = maior ? 2 : 1;
        ctx.strokeStyle = maior ? CORES.textoSuave : '#b6c0cf';
        ctx.stroke();
    }

    const letras: [string, number][] = [['N', 0], ['L', 90], ['S', 180], ['O', 270]];
    ctx.font = '700 ' + Math.max(10, r * 0.15) + 'px ' + FONTE;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [letra, g] of letras) {
        const a = ((g - 90) * Math.PI) / 180;
        ctx.fillStyle = letra === 'N' ? CORES.vermelho : CORES.texto;
        ctx.fillText(letra, cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68);
    }

    if (Number.isFinite(graus)) {
        const a = ((graus - 90) * Math.PI) / 180;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        const px = -uy;
        const py = ux;
        const comp = r * 0.5;
        const meia = r * 0.07;

        ctx.beginPath();
        ctx.moveTo(cx + ux * comp, cy + uy * comp);
        ctx.lineTo(cx + px * meia, cy + py * meia);
        ctx.lineTo(cx - px * meia, cy - py * meia);
        ctx.closePath();
        ctx.fillStyle = CORES.vermelho;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx - ux * comp * 0.85, cy - uy * comp * 0.85);
        ctx.lineTo(cx + px * meia, cy + py * meia);
        ctx.lineTo(cx - px * meia, cy - py * meia);
        ctx.closePath();
        ctx.fillStyle = CORES.texto;
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, r * 0.045), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = CORES.texto;
    ctx.stroke();
}

/** Bússola com ponteiro na direção do vento (graus: 0 = norte, sentido horário). */
export function desenharBussola(alvo: AlvoCanvas, graus: number, opcoes: OpcoesBussola = {}): void {
    registrarDesenho(alvo, (canvas) => renderBussola(canvas, graus, opcoes));
}

/* ===================== Histograma simples ===================== */

function rotuloBarras(periodo: Periodo): string {
    if (periodo === 'tempo-real') return 'Leituras';
    return periodo === '24h' ? 'Média por hora' : 'Média por dia';
}

function renderHistograma(canvas: HTMLCanvasElement, serie: string | Ponto[], o: OpcoesHistograma): void {
    const periodo = o.periodo ?? '24h';
    const unidade = o.unidade ?? '';
    const casas = o.casas ?? 1;
    const c = preparar(canvas, (w) => o.altura ?? w * 0.6);
    if (!c) return;
    const { ctx, w, h } = c;

    const ag = agruparSerie(resolver(serie), periodo, 'media');
    const validos = ag.valores.filter((v): v is number => v !== null);
    if (!validos.length) {
        semDados(ctx, w, h);
        return;
    }

    const m = { e: 50, d: 14, t: 12, b: 58 };
    const pw = w - m.e - m.d;
    const ph = h - m.t - m.b;
    const menor = Math.min(...validos);
    const maior = Math.max(...validos);

    let lo = menor;
    let hi = maior;
    if (o.comecarEmZero) {
        lo = Math.min(0, lo);
    } else {
        const folga = (hi - lo || 1) * 0.15;
        lo -= folga;
        hi += folga;
    }
    const esc = escalaFixa(lo, hi, 4);
    const yDe = (v: number): number => m.t + ph - ((v - esc.min) / (esc.max - esc.min)) * ph;

    // grade e eixo Y
    const casasEixo = casasDoPasso(esc.passo);
    ctx.font = '11px ' + FONTE;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;
    for (const t of esc.ticks) {
        const y = Math.round(yDe(t)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(m.e, y);
        ctx.lineTo(m.e + pw, y);
        ctx.strokeStyle = CORES.grade;
        ctx.stroke();
        ctx.fillStyle = CORES.textoSuave;
        ctx.fillText(fmt(t, casasEixo) + unidade, m.e - 6, y);
    }

    // barras
    const n = ag.valores.length;
    const slot = pw / n;
    const larguraBarra = Math.max(2, slot * 0.72);
    const fundo = m.t + ph;
    ag.valores.forEach((v, i) => {
        if (v === null) return;
        const x = m.e + i * slot + (slot - larguraBarra) / 2;
        const y = yDe(v);
        const k = maior === menor ? 0.5 : (v - menor) / (maior - menor);
        ctx.fillStyle = misturar(CORES.azulClaro, CORES.azulEscuro, k);
        barraArredondada(ctx, x, y, larguraBarra, fundo - y, 3);
        ctx.fill();
    });

    // curva de tendência (média móvel suavizada)
    const tendencia = mediaMovel(ag.valores, n >= 20 ? 5 : 3);
    const pts: { x: number; y: number }[] = [];
    tendencia.forEach((v, i) => {
        if (v !== null) pts.push({ x: m.e + i * slot + slot / 2, y: yDe(v) });
    });
    if (pts.length >= 2) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(m.e, m.t, pw, ph);
        ctx.clip();
        ctx.beginPath();
        curvaSuave(ctx, pts);
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = CORES.texto;
        ctx.stroke();
        ctx.restore();
    }

    // eixo X
    rotulosEixoX(ctx, ag.rotulos, m.e, slot, fundo + 16);

    // legenda
    const yLeg = h - 10;
    ctx.textAlign = 'left';
    let x = m.e;
    ctx.fillStyle = CORES.azulEscuro;
    ctx.fillRect(x, yLeg - 9, 10, 10);
    x += 15;
    ctx.fillStyle = CORES.textoSuave;
    const t1 = rotuloBarras(periodo);
    ctx.fillText(t1, x, yLeg);
    x += ctx.measureText(t1).width + 16;
    ctx.beginPath();
    ctx.moveTo(x, yLeg - 4);
    ctx.lineTo(x + 16, yLeg - 4);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = CORES.texto;
    ctx.stroke();
    x += 21;
    const t2 = 'Curva de tendência';
    ctx.fillText(t2, x, yLeg);
    x += ctx.measureText(t2).width;

    const total = 'Total: ' + ag.amostras + (ag.amostras === 1 ? ' amostra' : ' amostras');
    const larguraTotal = ctx.measureText(total).width;
    if (x + 16 + larguraTotal < m.e + pw) {
        ctx.textAlign = 'right';
        ctx.fillText(total, m.e + pw, yLeg);
    }
}

/**
 * Histograma (barras) de uma série com curva de tendência.
 * 'serie' pode ser o nome registrado em registrarLeitura() ou uma lista de pontos.
 */
export function desenharHistograma(
    alvo: AlvoCanvas,
    serie: string | Ponto[],
    opcoes: OpcoesHistograma = {}
): ResumoSerie {
    registrarDesenho(alvo, (canvas) => renderHistograma(canvas, serie, opcoes));
    return resumirSerie(serie, opcoes.periodo ?? '24h');
}

/* ===================== Histograma sobreposto (chuva × temperatura) ===================== */

function alinharADireita(a: Agrupado, b: Agrupado): [Agrupado, Agrupado] {
    const n = Math.max(a.valores.length, b.valores.length);
    const completar = (g: Agrupado): Agrupado => {
        const falta = n - g.valores.length;
        return {
            rotulos: new Array<string>(falta).fill('').concat(g.rotulos),
            valores: new Array<number | null>(falta).fill(null).concat(g.valores),
            amostras: g.amostras
        };
    };
    return [completar(a), completar(b)];
}

function renderSobreposto(
    canvas: HTMLCanvasElement,
    serieChuva: string | Ponto[],
    serieTemp: string | Ponto[],
    o: OpcoesSobreposto
): void {
    const periodo = o.periodo ?? '7d';
    const unChuva = o.unidadeChuva ?? 'mm';
    const unTemp = o.unidadeTemp ?? '°C';
    const casasChuva = o.casasChuva ?? 1;
    const casasTemp = o.casasTemp ?? 1;
    const c = preparar(canvas, (w) => o.altura ?? w * 0.6);
    if (!c) return;
    const { ctx, w, h } = c;

    let chuva = agruparSerie(resolver(serieChuva), periodo, 'soma');
    let temp = agruparSerie(resolver(serieTemp), periodo, 'media');
    if (periodo === 'tempo-real') [chuva, temp] = alinharADireita(chuva, temp);

    const vChuva = chuva.valores.filter((v): v is number => v !== null);
    const vTemp = temp.valores.filter((v): v is number => v !== null);
    if (!vChuva.length && !vTemp.length) {
        semDados(ctx, w, h);
        return;
    }

    const m = { e: 50, d: 50, t: 34, b: 46 };
    const pw = w - m.e - m.d;
    const ph = h - m.t - m.b;
    const fundo = m.t + ph;

    const escChuva = escalaFixa(0, Math.max(2, ...vChuva), 4);
    let loT = vTemp.length ? Math.min(...vTemp) : 15;
    let hiT = vTemp.length ? Math.max(...vTemp) : 30;
    const folga = (hiT - loT || 1) * 0.15;
    loT -= folga;
    hiT += folga;
    const escTemp = escalaFixa(loT, hiT, 4);

    const yChuva = (v: number): number => fundo - ((v - escChuva.min) / (escChuva.max - escChuva.min)) * ph;
    const yTemp = (v: number): number => fundo - ((v - escTemp.min) / (escTemp.max - escTemp.min)) * ph;

    // grade e os dois eixos Y
    const casasEixoChuva = casasDoPasso(escChuva.passo);
    const casasEixoTemp = casasDoPasso(escTemp.passo);
    ctx.font = '11px ' + FONTE;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = Math.round(yChuva(escChuva.ticks[i])) + 0.5;
        ctx.beginPath();
        ctx.moveTo(m.e, y);
        ctx.lineTo(m.e + pw, y);
        ctx.strokeStyle = CORES.grade;
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillStyle = CORES.azulEscuro;
        ctx.fillText(fmt(escChuva.ticks[i], casasEixoChuva) + ' ' + unChuva, m.e - 6, y);
        ctx.textAlign = 'left';
        ctx.fillStyle = CORES.laranjaEscuro;
        ctx.fillText(fmt(escTemp.ticks[i], casasEixoTemp) + unTemp, m.e + pw + 6, y);
    }

    const n = Math.max(chuva.valores.length, temp.valores.length);
    const slot = pw / n;
    const larguraBarra = Math.max(3, Math.min(slot * 0.55, 46));

    // barras de chuva (destaque no maior acumulado)
    let iMax = -1;
    let vMax = 0;
    chuva.valores.forEach((v, i) => {
        if (v !== null && v > vMax) {
            vMax = v;
            iMax = i;
        }
    });
    chuva.valores.forEach((v, i) => {
        if (v === null || v <= 0) return;
        const x = m.e + i * slot + (slot - larguraBarra) / 2;
        const y = yChuva(v);
        ctx.fillStyle = i === iMax ? CORES.azulEscuro : CORES.azulClaro;
        barraArredondada(ctx, x, y, larguraBarra, fundo - y, 3);
        ctx.fill();
    });
    if (iMax >= 0) {
        ctx.font = '700 11px ' + FONTE;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const textoMax = fmt(vMax, casasChuva) + ' ' + unChuva;
        const xMax = m.e + iMax * slot + slot / 2;
        const yMax = Math.max(m.t - 4, yChuva(vMax) - 6);
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(textoMax, xMax, yMax);
        ctx.fillStyle = CORES.azulEscuro;
        ctx.fillText(textoMax, xMax, yMax);
    }

    // linha de temperatura
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = CORES.laranja;
    ctx.beginPath();
    let aberto = false;
    temp.valores.forEach((v, i) => {
        if (v === null) {
            aberto = false;
            return;
        }
        const x = m.e + i * slot + slot / 2;
        if (aberto) ctx.lineTo(x, yTemp(v));
        else ctx.moveTo(x, yTemp(v));
        aberto = true;
    });
    ctx.stroke();
    if (n <= 31) {
        temp.valores.forEach((v, i) => {
            if (v === null) return;
            ctx.beginPath();
            ctx.arc(m.e + i * slot + slot / 2, yTemp(v), n > 14 ? 2.5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = CORES.laranja;
            ctx.stroke();
        });
    }

    // eixo X
    const rotulos = temp.rotulos.some((r) => r) ? temp.rotulos : chuva.rotulos;
    rotulosEixoX(ctx, rotulos, m.e, slot, fundo + 18);

    // legenda
    ctx.font = '11px ' + FONTE;
    ctx.textAlign = 'left';
    const tChuva = 'Chuva (' + unChuva + ')';
    const tTemp = 'Temperatura (' + unTemp + ')';
    const larguraLeg = 15 + ctx.measureText(tChuva).width + 22 + 15 + ctx.measureText(tTemp).width;
    let x = m.e + (pw - larguraLeg) / 2;
    const yLeg = 14;
    ctx.fillStyle = CORES.azulClaro;
    ctx.fillRect(x, yLeg - 9, 10, 10);
    x += 15;
    ctx.fillStyle = CORES.textoSuave;
    ctx.fillText(tChuva, x, yLeg);
    x += ctx.measureText(tChuva).width + 22;
    ctx.beginPath();
    ctx.arc(x + 5, yLeg - 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = CORES.laranja;
    ctx.fill();
    x += 15;
    ctx.fillStyle = CORES.textoSuave;
    ctx.fillText(tTemp, x, yLeg);
}

/**
 * Histograma sobreposto de eixo duplo: barras de chuva (eixo esquerdo, soma por intervalo)
 * e linha de temperatura (eixo direito, média por intervalo) no mesmo gráfico.
 */
export function desenharSobreposto(
    alvo: AlvoCanvas,
    serieChuva: string | Ponto[],
    serieTemp: string | Ponto[],
    opcoes: OpcoesSobreposto = {}
): void {
    registrarDesenho(alvo, (canvas) => renderSobreposto(canvas, serieChuva, serieTemp, opcoes));
}

/* ===================== Acesso sem módulos (opcional) ===================== */

if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>).MeteoCharts = {
        registrarLeitura,
        obterSerie,
        limparSerie,
        gerarHistoricoSimulado,
        agruparSerie,
        resumirSerie,
        pontoCardeal,
        desenharGauge,
        desenharBussola,
        desenharHistograma,
        desenharSobreposto,
        GAUGES
    };
}
