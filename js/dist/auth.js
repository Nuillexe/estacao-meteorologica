import { apiLogin } from './api.js';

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

initLogin();
