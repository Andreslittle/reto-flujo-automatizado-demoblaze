import * as allure from 'allure-js-commons';
import { test, expect } from '../fixtures/paginas.js';
import { generarUsuario } from '../utils/generadorDatos.js';
import { PRODUCTOS } from '../data/productos.js';
import { MENSAJES } from '../data/mensajes.js';

/*
 * Demoblaze no tiene usuarios "bloqueados" como tal (no hay un usuario de prueba bloqueado
 * como en otras tiendas de práctica). Lo más parecido es que el sitio le niegue la entrada
 * al usuario, así que el escenario 2 lo armé con los casos en que el sistema debe bloquear
 * la acción: contraseña errada, usuario que no existe, registro repetido y compra sin datos.
 */
test.describe('Escenario 2: Validación de usuario bloqueado (escenarios negativos)', () => {
  test.beforeEach(async ({ home }) => {
    await allure.epic('Tienda virtual Demoblaze');
    await home.abrir();
  });

  test(
    'Usuario registrado con contraseña incorrecta queda bloqueado en el login',
    { tag: ['@negativo', '@login'] },
    async ({ home, registro, login }) => {
      await allure.feature('Inicio de sesión');
      await allure.story('Usuario bloqueado');
      await allure.severity('critical');
      const { usuario, clave } = generarUsuario();
      await allure.parameter('Usuario', usuario);

      await test.step('Precondición: registrar un usuario nuevo', async () => {
        await home.abrirRegistro();
        expect(await registro.registrar(usuario, clave)).toBe(MENSAJES.registroExitoso);
      });

      await test.step('Intentar iniciar sesión con una contraseña errada', async () => {
        await home.abrirLogin();
        const mensaje = await login.iniciarSesionConError(usuario, `${clave}X`);

        expect(mensaje, 'Mensaje de la alerta de login').toBe(MENSAJES.claveIncorrecta);
      });

      await test.step('Validar que el usuario no quedó con la sesión iniciada', async () => {
        await expect(home.usuarioLogueado).toBeHidden();
        await expect(home.linkLogout).toBeHidden();
        await expect(login.modal).toBeVisible();
      });
    },
  );

  test(
    'Usuario que no existe no puede iniciar sesión',
    { tag: ['@negativo', '@login'] },
    async ({ home, login }) => {
      await allure.feature('Inicio de sesión');
      await allure.story('Usuario bloqueado');
      await allure.severity('normal');
      // Usuario generado al azar y nunca registrado
      const { usuario, clave } = generarUsuario();
      await allure.parameter('Usuario', usuario);

      await home.abrirLogin();
      const mensaje = await login.iniciarSesionConError(usuario, clave);

      expect(mensaje, 'Mensaje de la alerta de login').toBe(MENSAJES.usuarioNoExiste);
      await expect(home.usuarioLogueado).toBeHidden();
    },
  );

  test(
    'No se puede registrar un usuario que ya existe',
    { tag: ['@negativo', '@registro'] },
    async ({ home, registro }) => {
      await allure.feature('Registro');
      await allure.story('Usuario duplicado');
      await allure.severity('normal');
      const { usuario, clave } = generarUsuario();
      await allure.parameter('Usuario', usuario);

      await test.step('Precondición: registrar el usuario por primera vez', async () => {
        await home.abrirRegistro();
        expect(await registro.registrar(usuario, clave)).toBe(MENSAJES.registroExitoso);
        await expect(registro.modal).toBeHidden();
      });

      await test.step('Intentar registrar el mismo usuario otra vez', async () => {
        await home.abrirRegistro();
        const mensaje = await registro.registrar(usuario, clave);

        expect(mensaje, 'Mensaje de la alerta de registro').toBe(MENSAJES.usuarioYaExiste);
      });
    },
  );

  test(
    'No se puede finalizar la compra con el formulario vacío',
    { tag: ['@negativo', '@compra'] },
    async ({ home, producto, carrito, compra }) => {
      await allure.feature('Flujo de compra');
      await allure.story('Formulario de compra incompleto');
      await allure.severity('critical');

      await test.step('Precondición: agregar un celular al carrito', async () => {
        await home.filtrarPorCategoria(PRODUCTOS.celular.categoria);
        await home.abrirProducto(PRODUCTOS.celular.nombre);
        expect(await producto.agregarAlCarrito()).toContain(MENSAJES.productoAgregado);
      });

      await test.step('Abrir el formulario de compra desde el carrito', async () => {
        await carrito.abrir();
        await expect(carrito.filas).toHaveCount(1);
        await carrito.realizarPedido();
        await expect(compra.modal).toBeVisible();
      });

      await test.step('Dar clic en Purchase sin llenar nombre ni tarjeta', async () => {
        const mensaje = await compra.comprarEsperandoAlerta();

        expect(mensaje, 'Mensaje de la alerta de compra').toBe(MENSAJES.formularioIncompleto);
      });

      await test.step('Validar que la compra no se realizó', async () => {
        await expect(compra.confirmacion).toBeHidden();
        await expect(compra.modal).toBeVisible();
      });
    },
  );
});
