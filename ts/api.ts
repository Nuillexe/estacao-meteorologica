/**
 * api.ts — Membro 3 (Comunicação HTTP)
 *
 * Centraliza TODAS as requisições jQuery AJAX (dataType 'text') ao servidor Java,
 * anexa o token da sessão e trata os códigos de erro do protocolo (-1 a -7).
 *
 * Requer: npm i -D @types/jquery (e jQuery carregado antes deste script no HTML)
 */

// ===================== CONFIGURAÇÃO =====================

export const BASE_URL = "http://localhost:8080";

/** Chave do token no sessionStorage (padronizada no projeto). */
export const TOKEN_KEY = "meteo_token";

/** Tempo máximo de espera por resposta do servidor (ms). */
const TIMEOUT_MS = 5000;

/**
 * Mensagens dos códigos de erro do protocolo.
 * Confirme o significado exato de cada código no EstacaoMeteorologicaServer.java.
 */
export const ERROS_PROTOCOLO: Readonly<Record<number, string>> = {
  [-1]: "Requisição inválida.",
  [-2]: "Usuário ou senha incorretos.",
  [-3]: "Token inválido ou ausente.",
  [-4]: "Sessão expirada.",
  [-5]: "Sensor inexistente.",
  [-6]: "Parâmetro inválido.",
  [-7]: "Erro interno do servidor.",
};

// ===================== TIPOS =====================

/** Parâmetros aceitos na query string. */
type Params = Record<string, string | number | boolean>;

/** Sensores configuráveis via /set: analógicos a1..a10 e digitais d1..d2. */
export type SensorConfigId =
  | "a1" | "a2" | "a3" | "a4" | "a5" | "a6" | "a7" | "a8" | "a9" | "a10"
  | "d1" | "d2";

/** Erro devolvido pelo protocolo (resposta -1 a -7) ou gerado localmente. */
export class ApiError extends Error {
  readonly codigo: number;

  constructor(codigo: number, mensagem?: string) {
    super(mensagem ?? ERROS_PROTOCOLO[codigo] ?? `Erro do servidor (${codigo}).`);
    this.name = "ApiError";
    this.codigo = codigo;
  }
}

// ===================== NÚCLEO =====================

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

/** Lança ApiError se a resposta for apenas um código entre -1 e -7. */
function verificarErro(texto: string): void {
  if (/^-[1-7]$/.test(texto)) {
    throw new ApiError(parseInt(texto, 10));
  }
}

/**
 * Requisição base (GET, resposta em texto plano).
 * Anexa o token automaticamente, exceto quando comToken = false (caso do /aut).
 */
function requisitar(rota: string, params: Params = {}, comToken = true): Promise<string> {
  const dados: Params = { ...params };

  if (comToken) {
    const token = getToken();
    if (!token) {
      return Promise.reject(new ApiError(-3));
    }
    dados["token"] = token;
  }

  return new Promise<string>((resolve, reject) => {
    $.ajax({
      url: BASE_URL + rota,
      method: "GET",
      data: dados,
      dataType: "text",
      timeout: TIMEOUT_MS,
    })
      .done((resposta: string) => {
        const texto = String(resposta).trim();
        try {
          verificarErro(texto);
          resolve(texto);
        } catch (e) {
          reject(e);
        }
      })
      .fail((_xhr, status) => {
        reject(new Error(`Falha de comunicação com o servidor (${status}).`));
      });
  });
}

// ===================== ENDPOINTS =====================

/** /aut — autentica e devolve o token em texto. */
export function apiAut(usuario: string, senha: string): Promise<string> {
  return requisitar("/aut", { usuario, senha }, false);
}

/**
 * Realiza login via /aut, salva o token retornado em sessionStorage ("meteo_token")
 * e devolve o token.
 */
export async function apiLogin(usuario: string, senha: string): Promise<string> {
  const token = await apiAut(usuario, senha);
  sessionStorage.setItem(TOKEN_KEY, token);
  return token;
}

/** /get — devolve a resposta bruta de um sensor (ex.: "v2048"). */
export function apiGet(sensorId: string): Promise<string> {
  return requisitar("/get", { sensor: sensorId });
}

/** /set — envia um par chave/valor de configuração. */
export function apiSet(chave: string, valor: string | number | boolean): Promise<string> {
  return requisitar("/set", { [chave]: valor });
}

/**
 * Nomes das chaves do /set para um sensor.
 * NÃO ALTERAR a capitalização (validada no servidor):
 *   analógicos: aXEnable / aXfreq   (Enable com E maiúsculo)
 *   digitais  : dXenable / dXfreq   (enable com e minúsculo)
 */
export function chavesConfig(sensorId: SensorConfigId): { enable: string; freq: string } {
  const ehAnalogico = sensorId.startsWith("a");
  return {
    enable: ehAnalogico ? `${sensorId}Enable` : `${sensorId}enable`,
    freq: `${sensorId}freq`,
  };
}

/** Habilita/desabilita um sensor e define sua frequência de amostragem (3 argumentos). */
export async function apiSetConfig(
  sensorId: SensorConfigId,
  habilitado: boolean,
  frequencia: number
): Promise<boolean>;

/** Envia um par chave/valor direto para /set (2 argumentos — usado por settings.ts). */
export async function apiSetConfig(
  chave: string,
  valor: string | number | boolean
): Promise<boolean>;

export async function apiSetConfig(
  sensorIdOuChave: SensorConfigId | string,
  habilitadoOuValor: boolean | string | number,
  frequencia?: number
): Promise<boolean> {
  try {
    if (typeof frequencia === "number") {
      const chaves = chavesConfig(sensorIdOuChave as SensorConfigId);
      await apiSet(chaves.enable, habilitadoOuValor ? 1 : 0);
      await apiSet(chaves.freq, frequencia);
    } else {
      await apiSet(sensorIdOuChave, habilitadoOuValor);
    }
    return true;
  } catch (e) {
    console.error("Falha ao enviar configuração via /set:", e);
    return false;
  }
}

/** /exit — encerra a sessão no servidor. */
export function apiExit(): Promise<string> {
  return requisitar("/exit");
}

/** Encerra a sessão no servidor e limpa o token local. */
export async function apiLogout(): Promise<void> {
  try {
    await apiExit();
  } finally {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}