import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

/** Modal "Log in". */
export class LoginModal extends BasePage {
  constructor(page) {
    super(page);
    this.modal = page.getByRole('dialog', { name: 'Log in' });
    // En este modal los label tienen for="log-name" y for="log-pass", pero los inputs se llaman
    // loginusername y loginpassword. Como no quedan asociados, getByLabel no sirve y uso el id.
    this.inputUsuario = page.locator('#loginusername');
    this.inputClave = page.locator('#loginpassword');
    this.btnIngresar = this.modal.getByRole('button', { name: 'Log in' });
  }

  async llenarCredenciales(usuario, clave) {
    await expect(this.modal).toBeVisible();
    await this.inputUsuario.fill(usuario);
    await this.inputClave.fill(clave);
  }

  /** Login que debe funcionar. Cuando entra, Demoblaze hace location.reload() y espero esa recarga. */
  async iniciarSesion(usuario, clave) {
    await this.llenarCredenciales(usuario, clave);
    await Promise.all([this.page.waitForEvent('domcontentloaded'), this.btnIngresar.click()]);
  }

  /** Login que debe fallar: devuelve el texto de la alerta de error. */
  async iniciarSesionConError(usuario, clave) {
    await this.llenarCredenciales(usuario, clave);
    return this.aceptarAlerta(() => this.btnIngresar.click());
  }
}
