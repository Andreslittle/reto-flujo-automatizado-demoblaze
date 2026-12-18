# Reto práctico: flujo automatizado de compra en Demoblaze

[![Pruebas E2E Demoblaze](https://github.com/Andreslittle/reto-flujo-automatizado-demoblaze/actions/workflows/pruebas-e2e.yml/badge.svg)](https://github.com/Andreslittle/reto-flujo-automatizado-demoblaze/actions/workflows/pruebas-e2e.yml)

Suite de pruebas automatizadas para el flujo crítico de compra de la tienda de práctica [Demoblaze](https://www.demoblaze.com/index.html). La hice con **Playwright + JavaScript**, el patrón **Page Object Model (POM)** y el reporte en **Allure**.

**Reporte Allure en línea:** https://andreslittle.github.io/reto-flujo-automatizado-demoblaze/
(lo genera GitHub Actions en cada push a `main`)

**Evidencias:** [evidencias/](evidencias/README.md), con capturas del reporte y el resultado de las 100 ejecuciones.

## Tareas del reto

| Tarea | Cómo la resolví |
|-------|-----------------|
| 1. Entregar el flujo en un repositorio público | Este repositorio |
| 2. Datos aleatorios en el registro para correr 100 veces sin que falle por "usuario ya existe" | [utils/generadorDatos.js](utils/generadorDatos.js): Faker + fecha en milisegundos. En GitHub Actions corrió [100 de 100 veces sin fallar](https://github.com/Andreslittle/reto-flujo-automatizado-demoblaze/actions/runs/50321256641) |
| 3. Reporte de los tests con Allure | `allure-playwright` guarda los resultados y `allure-commandline` arma el reporte. También queda publicado en GitHub Pages |
| 4. Suite del flujo de compra con POM, aserciones claras, código limpio y localizadores del framework (máximo 5 tests) | 5 tests: 1 camino feliz y 4 negativos (ver tabla de escenarios) |

## Herramientas

| Herramienta | Versión | Para qué |
|-------------|---------|----------|
| Node.js | 24 o superior | Entorno de ejecución |
| @playwright/test | 1.66 | Framework de pruebas E2E |
| allure-playwright | 3.16 | Guarda los resultados en formato Allure |
| allure-commandline | 2.46 | Genera y abre el reporte (necesita Java 8 o superior) |
| @faker-js/faker | 10.6 | Datos aleatorios |

## Estructura

```
├── data/
│   ├── productos.js          # celular y portátil que se compran
│   └── mensajes.js           # textos esperados de las alertas
├── fixtures/
│   └── paginas.js            # le entrega a cada test los page objects listos
├── pages/                    # Page Objects: una clase por página o modal
│   ├── BasePage.js           #   manejo de alertas del navegador
│   ├── HomePage.js           #   menú, categorías y catálogo
│   ├── RegistroModal.js      #   modal Sign up
│   ├── LoginModal.js         #   modal Log in
│   ├── ProductoPage.js       #   detalle del producto
│   ├── CarritoPage.js        #   tabla del carrito y total
│   └── CompraModal.js        #   formulario Place order y confirmación
├── tests/
│   ├── compra-exitosa.spec.js        # Escenario 1 (1 test)
│   └── escenarios-negativos.spec.js  # Escenario 2 (4 tests)
├── utils/
│   └── generadorDatos.js     # usuario y datos de compra aleatorios
├── .github/workflows/pruebas-e2e.yml  # CI: corre las pruebas y publica el reporte
└── playwright.config.js
```

Los page objects solo tienen localizadores y acciones. Las validaciones del negocio quedan en los tests, para que al leer un test se vea claro qué se está comprobando.

## Escenarios automatizados

| # | Test | Tipo | Qué valida |
|---|------|------|------------|
| 1 | Usuario nuevo se registra, inicia sesión y compra un celular y un portátil | Positivo | Los 7 pasos del reto: mensaje "Sign up successful.", "Welcome &lt;usuario&gt;", alerta al agregar cada producto, precio de cada producto y total del carrito igual a la suma, total del formulario, mensaje "Thank you for your purchase!" con monto, tarjeta y nombre |
| 2 | Usuario registrado con contraseña incorrecta queda bloqueado en el login | Negativo | Alerta "Wrong password." y que no quede la sesión iniciada |
| 3 | Usuario que no existe no puede iniciar sesión | Negativo | Alerta "User does not exist." |
| 4 | No se puede registrar un usuario que ya existe | Negativo | Alerta "This user already exist." |
| 5 | No se puede finalizar la compra con el formulario vacío | Negativo | Alerta "Please fill out Name and Creditcard." y que no salga la confirmación |

Cada test de Playwright está dividido en `test.step()`, por eso en Allure se ven los pasos con el mismo nombre del enunciado (1. Registrarse y validar el mensaje, 2. Iniciar sesión..., etc.).

**Sobre el escenario 2 (usuario bloqueado):** Demoblaze no tiene usuarios bloqueados como otras tiendas de práctica. Lo más cercano es que el sitio no deje entrar al usuario, entonces lo armé con los casos en que el sistema tiene que bloquear la acción: contraseña errada, usuario inexistente, registro repetido y compra sin datos.

## Localizadores

Seguí el orden que recomienda Playwright: primero lo que ve el usuario (rol, texto, label) y CSS solo cuando el HTML no da otra opción.

| Elemento | Localizador | Por qué |
|----------|-------------|---------|
| Menú (Sign up, Log in, Log out, Cart) | `getByRole('link', { name })` | Es lo que ve el usuario |
| Categorías y productos | `getByRole('link', { name, exact: true })` | Con `exact` "Cart" no choca con "Add to cart" |
| Modales | `getByRole('dialog', { name: 'Sign up' })` | Tienen `role="dialog"` y `aria-labelledby` |
| Campos de registro y de compra | `getByLabel('Username:')`, `getByLabel('Credit card:')`... | Los `label for` apuntan bien a los inputs |
| Campos del login | `#loginusername`, `#loginpassword` | Los labels apuntan a `log-name` y `log-pass`, que no existen, entonces `getByLabel` no los encuentra |
| Bienvenida, total, filas del carrito | `#nameofuser`, `#totalp`, `#tbodyid tr` | No tienen rol ni texto fijo |
| Confirmación de compra | `.sweet-alert` y adentro `getByRole('heading')` | Es una librería externa sin id |

## Datos aleatorios

Cada ejecución crea un usuario nuevo con Faker, por ejemplo `qa_jimenacazare_17976052103633006`. Al nombre le pego la fecha en milisegundos y 4 números al azar, así no se repite aunque las pruebas corran en paralelo. Los datos del formulario de compra (nombre, país, ciudad, tarjeta, mes y año) también son aleatorios. En Allure se puede ver qué usuario usó cada ejecución (parámetro "Usuario").

Para comprobar que aguanta 100 ejecuciones seguidas:

```bash
npm run test:100
```

En GitHub Actions lo corrí con el workflow *Prueba de 100 ejecuciones*, sin reintentos: **100 de 100 exitosas y 100 usuarios distintos**. El detalle y la lista de usuarios están en [evidencias/](evidencias/README.md).

## Cómo ejecutarlo

Necesitas Node.js 24 o superior y Java 8 o superior (solo para el reporte de Allure).

```bash
npm ci
npx playwright install chromium

npm test                 # corre los 5 tests
npm run reporte          # genera el reporte Allure y lo abre en el navegador
```

Otros comandos:

| Comando | Qué hace |
|---------|----------|
| `npm run test:headed` | Corre los tests viendo el navegador |
| `npm run test:compra` | Solo el escenario 1 |
| `npm run test:negativos` | Solo el escenario 2 |
| `npm run test:100` | Repite el camino feliz 100 veces |
| `npm run allure:generar` | Genera el reporte en `allure-report/` |
| `npm run allure:abrir` | Abre el reporte ya generado |

Si alguna prueba falla, Playwright guarda captura, video y trace, y quedan adjuntos en el reporte de Allure.

## Cosas que encontré en el camino

- **Modales que no abren.** Al registrarse, el sitio oculta el fondo oscuro del modal, pero Bootstrap lo borra unos milisegundos después. Si en ese momento se abre otro modal, Bootstrap borra el fondo nuevo y el modal nunca aparece. Antes de abrir un modal espero a que no quede ningún `.modal-backdrop`.
- **Clic en Purchase que se quedaba pegado.** Con el formulario vacío el `alert()` sale dentro del mismo clic, y el clic no termina hasta que se cierre la alerta. Por eso la alerta se acepta apenas aparece.
- **El OK de la confirmación no redirigía.** El SweetAlert solo ejecuta la acción del botón cuando ya tiene la clase `visible` (medio segundo después de aparecer). Si se da OK antes, se cierra sin volver al inicio.
- **"Product added" con y sin punto.** Con sesión iniciada sale `Product added.` y como invitado `Product added`. La validación usa `toContain` para que sirva en los dos casos.
- **Posible bug del sitio:** la fecha del comprobante sale con un mes menos, porque el código usa `getMonth()`, que empieza en 0.
- **El sitio a veces está lento.** Por eso los tiempos de espera son más altos de lo normal y en CI hay un reintento.
