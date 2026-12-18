import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

/** Modal "Sign up". */
export class RegistroModal extends BasePage {
  constructor(page) {
    super(page);
    this.modal = page.getByRole('dialog', { name: 'Sign up' });
    // Aquí los <label for="..."> sí apuntan a los inputs, así que getByLabel funciona
    this.inputUsuario = this.modal.getByLabel('Username:');
    this.inputClave = this.modal.getByLabel('Password:');
    this.btnRegistrar = this.modal.getByRole('button', { name: 'Sign up' });
  }

  /** Llena el formulario, da clic en Sign up y devuelve el mensaje de la alerta. */
  async registrar(usuario, clave) {
    await expect(this.modal).toBeVisible();
    await this.inputUsuario.fill(usuario);
    await this.inputClave.fill(clave);
    return this.aceptarAlerta(() => this.btnRegistrar.click());
  }
}
