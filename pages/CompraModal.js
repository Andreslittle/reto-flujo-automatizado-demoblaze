import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

/** Modal "Place order" y el mensaje de confirmación que sale al comprar. */
export class CompraModal extends BasePage {
  constructor(page) {
    super(page);
    this.modal = page.getByRole('dialog', { name: 'Place order' });
    this.total = page.locator('#totalm');
    this.inputNombre = this.modal.getByLabel('Name:');
    this.inputPais = this.modal.getByLabel('Country:');
    this.inputCiudad = this.modal.getByLabel('City:');
    this.inputTarjeta = this.modal.getByLabel('Credit card:');
    this.inputMes = this.modal.getByLabel('Month:');
    this.inputAnio = this.modal.getByLabel('Year:');
    this.btnComprar = this.modal.getByRole('button', { name: 'Purchase' });

    // La confirmación es un SweetAlert: no tiene id, la busco por su clase y adentro por rol
    this.confirmacion = page.locator('.sweet-alert');
    this.tituloConfirmacion = this.confirmacion.getByRole('heading');
    this.detalleConfirmacion = this.confirmacion.locator('p.lead');
    this.btnOk = this.confirmacion.getByRole('button', { name: 'OK' });
  }

  async diligenciarFormulario(datos) {
    await expect(this.modal).toBeVisible();
    await this.inputNombre.fill(datos.nombre);
    await this.inputPais.fill(datos.pais);
    await this.inputCiudad.fill(datos.ciudad);
    await this.inputTarjeta.fill(datos.tarjeta);
    await this.inputMes.fill(datos.mes);
    await this.inputAnio.fill(datos.anio);
  }

  async comprar() {
    await this.btnComprar.click();
  }

  /** Para el caso negativo: se da clic en Purchase y se devuelve el texto de la alerta. */
  async comprarEsperandoAlerta() {
    return this.aceptarAlerta(() => this.btnComprar.click());
  }

  /**
   * Al dar OK, Demoblaze vuelve al inicio.
   * El SweetAlert le pone la clase "visible" medio segundo después de aparecer; si se da OK
   * antes, se cierra sin ejecutar la redirección. Por eso espero esa clase.
   */
  async cerrarConfirmacion() {
    await expect(this.confirmacion).toHaveClass(/visible/);
    await this.btnOk.click();
    await this.page.waitForURL('**/index.html');
  }
}
