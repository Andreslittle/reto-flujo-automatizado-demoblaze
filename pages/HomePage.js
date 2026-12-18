import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class HomePage extends BasePage {
  constructor(page) {
    super(page);
    // Menú superior
    this.linkRegistro = page.getByRole('link', { name: 'Sign up' });
    this.linkLogin = page.getByRole('link', { name: 'Log in' });
    this.linkLogout = page.getByRole('link', { name: 'Log out' });
    // No tiene rol ni texto fijo ("Welcome <usuario>"), entonces uso el id
    this.usuarioLogueado = page.locator('#nameofuser');
    // Tarjetas del catálogo
    this.productos = page.locator('#tbodyid .card');
  }

  /** No espero el evento load (imágenes), lo que importa es que carguen los productos. */
  async abrir() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(this.productos.first()).toBeVisible();
  }

  async abrirRegistro() {
    await this.esperarCierreDeModales();
    await this.linkRegistro.click();
  }

  async abrirLogin() {
    await this.esperarCierreDeModales();
    await this.linkLogin.click();
  }

  /**
   * Después de registrarse, Demoblaze oculta el fondo oscuro del modal pero Bootstrap lo borra
   * unos milisegundos más tarde. Si en ese momento se abre otro modal, Bootstrap borra el fondo
   * nuevo y el modal nunca aparece. Por eso espero a que no quede ningún fondo.
   */
  async esperarCierreDeModales() {
    await expect(this.page.locator('.modal-backdrop')).toHaveCount(0);
  }

  /** Filtra el catálogo por categoría (Phones, Laptops, Monitors). */
  async filtrarPorCategoria(categoria) {
    await Promise.all([
      this.page.waitForResponse((respuesta) => respuesta.url().endsWith('/bycat')),
      this.page.getByRole('link', { name: categoria, exact: true }).click(),
    ]);
  }

  /**
   * exact: true para que "Sony vaio i5" no se confunda con otro producto parecido.
   * El detalle del producto llega por el servicio /view, así que espero esa respuesta.
   */
  async abrirProducto(nombre) {
    await Promise.all([
      this.page.waitForResponse((respuesta) => respuesta.url().endsWith('/view')),
      this.page.getByRole('link', { name: nombre, exact: true }).click(),
    ]);
  }
}
