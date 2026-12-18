import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

/** Detalle de un producto (prod.html). */
export class ProductoPage extends BasePage {
  constructor(page) {
    super(page);
    this.nombre = page.locator('#tbodyid .name');
    this.precio = page.locator('#tbodyid .price-container');
    this.btnAgregar = page.getByRole('link', { name: 'Add to cart' });
  }

  /** El precio sale como "$360 *includes tax", me quedo solo con el número. */
  async obtenerPrecio() {
    await expect(this.precio).toContainText('$');
    const texto = await this.precio.innerText();
    return Number(texto.match(/\$(\d+)/)[1]);
  }

  /** Agrega el producto y devuelve el mensaje de la alerta ("Product added."). */
  async agregarAlCarrito() {
    const respuesta = this.page.waitForResponse((r) => r.url().endsWith('/addtocart'));
    const mensaje = await this.aceptarAlerta(() => this.btnAgregar.click());
    await respuesta;
    return mensaje;
  }
}
