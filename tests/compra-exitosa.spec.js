import * as allure from 'allure-js-commons';
import { test, expect } from '../fixtures/paginas.js';
import { generarUsuario, generarDatosCompra } from '../utils/generadorDatos.js';
import { PRODUCTOS } from '../data/productos.js';
import { MENSAJES } from '../data/mensajes.js';

test.describe('Escenario 1: Compra exitosa de múltiples productos', () => {
  test(
    'Usuario nuevo se registra, inicia sesión y compra un celular y un portátil',
    { tag: ['@e2e', '@camino-feliz'] },
    async ({ page, home, registro, login, producto, carrito, compra }) => {
      await allure.epic('Tienda virtual Demoblaze');
      await allure.feature('Flujo de compra');
      await allure.story('Compra exitosa de varios productos');
      await allure.severity('critical');

      // Datos nuevos en cada ejecución (ver utils/generadorDatos.js)
      const { usuario, clave } = generarUsuario();
      const datosCompra = generarDatosCompra();
      await allure.parameter('Usuario', usuario);
      await allure.attachment(
        'Datos de la compra',
        JSON.stringify(datosCompra, null, 2),
        'application/json',
      );

      const productosAgregados = [];
      let totalEsperado = 0;

      await home.abrir();

      await test.step('1. Registrarse y validar el mensaje', async () => {
        await home.abrirRegistro();
        const mensaje = await registro.registrar(usuario, clave);

        expect(mensaje, 'Mensaje de la alerta de registro').toBe(MENSAJES.registroExitoso);
        await expect(registro.modal).toBeHidden();
      });

      await test.step('2. Iniciar sesión y validar el login exitoso', async () => {
        await home.abrirLogin();
        await login.iniciarSesion(usuario, clave);

        await expect(home.usuarioLogueado).toHaveText(`Welcome ${usuario}`);
        await expect(home.linkLogout).toBeVisible();
        await expect(home.linkLogin).toBeHidden();
      });

      await test.step('3. Agregar al carrito un celular y un portátil', async () => {
        for (const { categoria, nombre } of [PRODUCTOS.celular, PRODUCTOS.portatil]) {
          await home.abrir();
          await home.filtrarPorCategoria(categoria);
          await home.abrirProducto(nombre);
          await expect(producto.nombre).toHaveText(nombre);

          const precio = await producto.obtenerPrecio();
          const mensaje = await producto.agregarAlCarrito();

          expect(mensaje, `Alerta al agregar ${nombre}`).toContain(MENSAJES.productoAgregado);
          productosAgregados.push({ nombre, precio });
        }
      });

      await test.step('4. Ingresar al carrito y verificar la suma de los productos', async () => {
        await carrito.abrir();
        await expect(carrito.filas).toHaveCount(productosAgregados.length);

        for (const { nombre, precio } of productosAgregados) {
          await expect(carrito.precioDe(nombre), `Precio de ${nombre} en el carrito`).toHaveText(
            String(precio),
          );
        }

        totalEsperado = productosAgregados.reduce((suma, { precio }) => suma + precio, 0);
        await expect(carrito.total, 'Total = suma de los precios de los productos').toHaveText(
          String(totalEsperado),
        );
      });

      await test.step('5. Realizar el pedido', async () => {
        await carrito.realizarPedido();

        await expect(compra.modal).toBeVisible();
        await expect(compra.total).toHaveText(`Total: ${totalEsperado}`);
      });

      await test.step('6. Diligenciar el formulario de compra', async () => {
        await compra.diligenciarFormulario(datosCompra);

        await expect(compra.inputNombre).toHaveValue(datosCompra.nombre);
        await expect(compra.inputTarjeta).toHaveValue(datosCompra.tarjeta);
      });

      await test.step('7. Finalizar la compra y validar el mensaje de confirmación', async () => {
        await compra.comprar();

        await expect(compra.tituloConfirmacion).toHaveText(MENSAJES.compraExitosa);
        await expect(compra.detalleConfirmacion).toContainText(`Amount: ${totalEsperado} USD`);
        await expect(compra.detalleConfirmacion).toContainText(
          `Card Number: ${datosCompra.tarjeta}`,
        );
        await expect(compra.detalleConfirmacion).toContainText(`Name: ${datosCompra.nombre}`);

        await allure.attachment('Confirmación de la compra', await page.screenshot(), 'image/png');
        await compra.cerrarConfirmacion();
      });
    },
  );
});
