/**
 * api.ts — Membro 3 (Comunicação HTTP)
 *
 * Centraliza TODAS as requisições jQuery AJAX (dataType 'text') ao servidor Java,
 * anexa o token da sessão e trata os códigos de erro do protocolo (-1 a -7).
 *
 * Requer: npm i -D @types/jquery (e jQuery carregado antes deste script no HTML)
 */
export declare const BASE_URL = "http://localhost:8080";
/** Chave do token no sessionStorage (padronizada no projeto). */
export declare const TOKEN_KEY = "meteo_token";
/**
 * Mensagens dos códigos de erro do protocolo.
 * Confirme o significado exato de cada código no EstacaoMeteorologicaServer.java.
 */
export declare const ERROS_PROTOCOLO: Readonly<Record<number, string>>;
/** Sensores configuráveis via /set: analógicos a1..a10 e digitais d1..d2. */
export type SensorConfigId = "a1" | "a2" | "a3" | "a4" | "a5" | "a6" | "a7" | "a8" | "a9" | "a10" | "d1" | "d2";
/** Erro devolvido pelo protocolo (resposta -1 a -7) ou gerado localmente. */
export declare class ApiError extends Error {
    readonly codigo: number;
    constructor(codigo: number, mensagem?: string);
}
export declare function getToken(): string | null;
/** /aut — autentica e devolve o token em texto. */
export declare function apiAut(usuario: string, senha: string): Promise<string>;
/**
 * Realiza login via /aut, salva o token retornado em sessionStorage ("meteo_token")
 * e devolve o token.
 */
export declare function apiLogin(usuario: string, senha: string): Promise<string>;
/** /get — devolve a resposta bruta de um sensor (ex.: "v2048"). */
export declare function apiGet(sensorId: string): Promise<string>;
/** /set — envia um par chave/valor de configuração. */
export declare function apiSet(chave: string, valor: string | number | boolean): Promise<string>;
/**
 * Nomes das chaves do /set para um sensor.
 * NÃO ALTERAR a capitalização (validada no servidor):
 *   analógicos: aXEnable / aXfreq   (Enable com E maiúsculo)
 *   digitais  : dXenable / dXfreq   (enable com e minúsculo)
 */
export declare function chavesConfig(sensorId: SensorConfigId): {
    enable: string;
    freq: string;
};
/** Habilita/desabilita um sensor e define sua frequência de amostragem (3 argumentos). */
export declare function apiSetConfig(sensorId: SensorConfigId, habilitado: boolean, frequencia: number): Promise<boolean>;
/** Envia um par chave/valor direto para /set (2 argumentos — usado por settings.ts). */
export declare function apiSetConfig(chave: string, valor: string | number | boolean): Promise<boolean>;
/** /exit — encerra a sessão no servidor. */
export declare function apiExit(): Promise<string>;
/** Encerra a sessão no servidor e limpa o token local. */
export declare function apiLogout(): Promise<void>;
//# sourceMappingURL=api.d.ts.map