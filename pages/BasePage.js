/**
 * Clase base de los Page Objects.
 * Aquí va lo que comparten todas las páginas, por ahora el manejo de las alertas
 * nativas del navegador, que Demoblaze usa para casi todos sus mensajes.
 */
export class BasePage {
  constructor(page) {
    this.page = page;
  }

  /**
   * Ejecuta la acción que dispara un alert(), lo acepta y devuelve el texto.
   * Si no escucho el evento 'dialog', Playwright cierra la alerta solo y no alcanzo a leerla.
   *
   * La alerta se acepta apenas aparece y no después del clic: en "Purchase" el alert() sale
   * dentro del mismo clic, y el clic no termina hasta que alguien cierre la alerta.
   */
  async aceptarAlerta(accion) {
    const mensaje = this.page.waitForEvent('dialog').then(async (alerta) => {
      const texto = alerta.message();
      await alerta.accept();
      return texto;
    });
    await accion();
    return mensaje;
  }
}
