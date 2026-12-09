import { apiLogin, apiLogout } from './api.js';

export function initLogin() {
    const form = document.querySelector('#login-form');
    const usuario = document.querySelector('#usuario');
    const senha = document.querySelector('#senha');
    const message = document.querySelector('#login-message');
    const submitButton = document.querySelector('.login-submit');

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

export function initProtectedPage() {
    const page = document.querySelector('[data-protected-page]');

    if (!page) {
        return;
    }

    if (!sessionStorage.getItem('meteo_token')) {
        window.location.replace('login.html');
        return;
    }

    page.hidden = false;

    const logoutButton = page.querySelector('[data-logout]');
    const message = page.querySelector('[data-auth-message]');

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
            if (message) {
                message.textContent = error instanceof Error
                    ? `A sessão local foi encerrada, mas não foi possível avisar a estação: ${error.message}`
                    : 'A sessão local foi encerrada, mas não foi possível avisar a estação.';
            }
            logoutButton.disabled = false;
        }
    });
}

initLogin();
initProtectedPage();
