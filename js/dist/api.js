const BASE_URL = 'http://localhost:8080';

export const PROTOCOL_ERRORS = {
    '-1': 'Erro na autenticação: usuário ou senha inválidos.',
    '-2': 'Erro de sintaxe no comando enviado.',
    '-3': 'Dispositivo não autenticado ou sessão expirada.',
    '-4': 'ID de sensor inexistente.',
    '-5': 'O sensor informado está desabilitado.',
    '-6': 'Parâmetro de configuração inexistente.',
    '-7': 'Valor inválido no parâmetro informado.'
};

export function sendCommand(endpoint, params = {}) {
    return new Promise((resolve, reject) => {
        const token = sessionStorage.getItem('meteo_token');
        if (token && endpoint !== 'aut' && !params.token) {
            params.token = token;
        }

        $.ajax({
            url: `${BASE_URL}/${endpoint}`,
            method: 'GET',
            data: params,
            dataType: 'text',
            success: (response) => {
                const cleanResponse = response.trim();

                if (PROTOCOL_ERRORS[cleanResponse]) {
                    if (cleanResponse === '-3') {
                        sessionStorage.removeItem('meteo_token');
                    }
                    reject(new Error(PROTOCOL_ERRORS[cleanResponse]));
                    return;
                }

                resolve(cleanResponse);
            },
            error: (_xhr, status, error) => {
                reject(new Error(`Falha de comunicação com o servidor (${status}): ${error || 'Servidor offline'}`));
            }
        });
    });
}

export async function apiLogin(usuario, senha) {
    const response = await sendCommand('aut', { usuario, senha });
    const lines = response.split('\n');
    const tokenLine = lines.find((line) => line.startsWith('TOKEN='));

    if (tokenLine) {
        const token = tokenLine.replace('TOKEN=', '').trim();
        sessionStorage.setItem('meteo_token', token);
        return token;
    }

    throw new Error('Token não encontrado na resposta do servidor.');
}

export async function apiLogout() {
    try {
        await sendCommand('exit');
    } finally {
        sessionStorage.removeItem('meteo_token');
    }
}
