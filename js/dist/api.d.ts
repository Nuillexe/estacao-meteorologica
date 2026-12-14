export declare const PROTOCOL_ERRORS: Record<string, string>;
/**
 * Realiza uma requisição GET para o servidor da estação meteorológica.
 * Espera respostas em texto plano (ex: "1", "TOKEN=...", "v1234", "-3").
 */
export declare function sendCommand(endpoint: string, params?: Record<string, string | number>): Promise<string>;
/**
 * Autentica o usuário na estação (/aut)
 */
export declare function apiLogin(usuario: string, senha: string): Promise<string>;
/**
 * Lê o valor atual de um sensor (/get)
 */
export declare function apiGetSensor(sensorId: string): Promise<number>;
/**
 * Altera um parâmetro de configuração na estação (/set)
 */
export declare function apiSetConfig(parametro: string, valor: string | number): Promise<boolean>;
/**
 * Encerra a sessão atual (/exit)
 */
export declare function apiLogout(): Promise<void>;
//# sourceMappingURL=api.d.ts.map