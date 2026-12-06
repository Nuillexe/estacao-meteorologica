/*
    Arquivo responsável pela comunicação com o servidor
    da estação meteorológica.

    Centraliza as requisições HTTP utilizando jQuery (AJAX),
    organiza o envio de informações e trata as respostas
    recebidas do servidor Java.

    Também auxilia no tratamento de erros de comunicação
    e na organização dos dados retornados.
*/

/*
    Arquivo responsável pela comunicação com o servidor
    da estação meteorológica.

    Centraliza as requisições HTTP utilizando jQuery (AJAX),
    organiza o envio de informações e trata as respostas
    textuais recebidas do servidor Java.
*/

declare var $: any;

const BASE_URL = 'http://localhost:8080';

// Mapeamento dos códigos de erro retornados em texto plano pelo servidor Java
export const PROTOCOL_ERRORS: Record<string, string> = {
    '-1': 'Erro na autenticação: usuário ou senha inválidos.',
    '-2': 'Erro de sintaxe no comando enviado.',
    '-3': 'Dispositivo não autenticado ou sessão expirada.',
    '-4': 'ID de sensor inexistente.',
    '-5': 'O sensor informado está desabilitado.',
    '-6': 'Parâmetro de configuração inexistente.',
    '-7': 'Valor inválido para o parâmetro informado.'
};

/**
 * Realiza uma requisição GET para o servidor da estação meteorológica.
 * Espera respostas em texto plano (ex: "1", "TOKEN=...", "v1234", "-3").
 */
export function sendCommand(endpoint: string, params: Record<string, string | number> = {}): Promise<string> {
    return new Promise((resolve, reject) => {
        // Injeta o token automaticamente se existir na sessão e não for rota de login
        const token = sessionStorage.getItem('meteo_token');
        if (token && endpoint !== 'aut' && !params.token) {
            params.token = token;
        }

        $.ajax({
            url: `${BASE_URL}/${endpoint}`,
            method: 'GET',
            data: params,
            dataType: 'text', // Força o jQuery a tratar a resposta como texto plano
            success: (response: string) => {
                const cleanResponse = response.trim();

                // Verifica se o servidor retornou algum código de erro negativo
                if (PROTOCOL_ERRORS[cleanResponse]) {
                    // Se não autenticado (-3), limpa a sessão local
                    if (cleanResponse === '-3') {
                        sessionStorage.removeItem('meteo_token');
                    }
                    reject(new Error(PROTOCOL_ERRORS[cleanResponse]));
                    return;
                }

                resolve(cleanResponse);
            },
            error: (_xhr: any, status: string, error: string) => {
                reject(new Error(`Falha de comunicação com o servidor (${status}): ${error || 'Servidor offline'}`));
            }
        });
    });
}

/**
 * Autentica o usuário na estação (/aut)
 */
export async function apiLogin(usuario: string, senha: string): Promise<string> {
    const response = await sendCommand('aut', { usuario, senha });
    // Formato esperado: "1\nTOKEN=XXXXXXXX"
    const lines = response.split('\n');
    const tokenLine = lines.find(line => line.startsWith('TOKEN='));
    
    if (tokenLine) {
        const token = tokenLine.replace('TOKEN=', '').trim();
        sessionStorage.setItem('meteo_token', token);
        return token;
    }
    throw new Error('Token não encontrado na resposta do servidor.');
}

/**
 * Lê o valor atual de um sensor (/get)
 */
export async function apiGetSensor(sensorId: string): Promise<number> {
    const response = await sendCommand('get', { sensor: sensorId });
    // Formato esperado: "v1234"
    if (response.startsWith('v')) {
        return parseFloat(response.substring(1));
    }
    throw new Error(`Formato de leitura inesperado: ${response}`);
}

/**
 * Altera um parâmetro de configuração na estação (/set)
 */
export async function apiSetConfig(parametro: string, valor: string | number): Promise<boolean> {
    const response = await sendCommand('set', { parametro, valor });
    return response === '1';
}

/**
 * Encerra a sessão atual (/exit)
 */
export async function apiLogout(): Promise<void> {
    try {
        await sendCommand('exit');
    } finally {
        sessionStorage.removeItem('meteo_token');
    }
}