/*
    Arquivo responsável pelo gerenciamento da autenticação.

    Implementa as funcionalidades de login e logout,
    controle de acesso e gerenciamento do token de autenticação.

    Trabalha em conjunto com o módulo api.ts para realizar
    a comunicação com o servidor.
*/

import { apiLogin, apiLogout } from './api.js';

const LOGOUT_NOTICE_KEY = 'meteo_logout_notice';

export function initLogin(): void {
    const form = document.querySelector<HTMLFormElement>('#login-form');
    const usuario = document.querySelector<HTMLInputElement>('#usuario');
    const senha = document.querySelector<HTMLInputElement>('#senha');
    const message = document.querySelector<HTMLElement>('#login-message');
    const submitButton = document.querySelector<HTMLButtonElement>('.login-submit');

    if (!form || !usuario || !senha || !message || !submitButton) {
        return;
    }

    const logoutNotice = sessionStorage.getItem(LOGOUT_NOTICE_KEY);
    if (logoutNotice) {
        message.textContent = logoutNotice;
        sessionStorage.removeItem(LOGOUT_NOTICE_KEY);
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

export function initProtectedPage(): void {
    const page = document.querySelector<HTMLElement>('[data-protected-page]');

    if (!page) {
        return;
    }

    if (!sessionStorage.getItem('meteo_token')) {
        window.location.replace('login.html');
        return;
    }

    page.hidden = false;

    const logoutButton = page.querySelector<HTMLButtonElement>('[data-logout]');
    const message = page.querySelector<HTMLElement>('[data-auth-message]');

    logoutButton?.addEventListener('click', async () => {
        if (logoutButton.disabled) {
            return;
        }

        logoutButton.disabled = true;
        if (message) {
            message.textContent = '';
        }

        try {
            await apiLogout();
            window.location.replace('login.html');
        } catch (error) {
            const detail = error instanceof Error
                ? `: ${error.message}`
                : '.';
            sessionStorage.setItem(
                LOGOUT_NOTICE_KEY,
                `A sessão local foi encerrada, mas não foi possível avisar a estação${detail}`
            );
            window.location.replace('login.html');
        }
    });
}

initLogin();
initProtectedPage();