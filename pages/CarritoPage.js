import { BasePage } from './BasePage.js';

/** Carrito de compras (cart.html). */
export class CarritoPage extends BasePage {
  constructor(page) {
    super(page);
    // exact: true porque en la página del producto también existe el link "Add to cart"
    this.linkCarrito = page.getByRole('link', { name: 'Cart', exact: true });
    this.filas = page.locator('#tbodyid tr');
    this.total = page.locator('#totalp');
    this.btnRealizarPedido = page.getByRole('button', { name: 'Place Order' });
  }

  /** Abre el carrito y espera a que el servicio devuelva los productos. */
  async abrir() {
    await Promise.all([
      this.page.waitForResponse((respuesta) => respuesta.url().endsWith('/viewcart')),
      this.linkCarrito.click(),
    ]);
  }

  filaDe(producto) {
    return this.filas.filter({ hasText: producto });
  }

  /** Columnas de la tabla: Pic | Title | Price | x. El precio es la tercera. */
  precioDe(producto) {
    return this.filaDe(producto).getByRole('cell').nth(2);
  }

  async realizarPedido() {
    await this.btnRealizarPedido.click();
  }
}
