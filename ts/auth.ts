/*
    Arquivo responsável pelo gerenciamento da autenticação.

    Implementa as funcionalidades de login e logout,
    controle de acesso e gerenciamento do token de autenticação.

    Trabalha em conjunto com o módulo api.ts para realizar
    a comunicação com o servidor.
*/

import { apiLogin } from './api.js';

export function initLogin(): void {
    const form = document.querySelector<HTMLFormElement>('#login-form');
    const usuario = document.querySelector<HTMLInputElement>('#usuario');
    const senha = document.querySelector<HTMLInputElement>('#senha');
    const message = document.querySelector<HTMLElement>('#login-message');
    const submitButton = document.querySelector<HTMLButtonElement>('.login-submit');

    if (!form || !usuario || !senha || !message || !submitButton) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        message.textContent = '';
        submitButton.disabled = true;

        try {
            await apiLogin(usuario.value.trim(), senha.value);
            window.location.assign('index.html');
        } catch (error) {
            message.textContent = error instanceof Error
                ? error.message
                : 'Não foi possível realizar o login.';
        } finally {
            submitButton.disabled = false;
        }
    });
}

initLogin();