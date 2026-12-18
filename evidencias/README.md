# Evidencias

## Suite completa (5 tests)

Reporte Allure en línea, que se actualiza con cada push: https://andreslittle.github.io/reto-flujo-automatizado-demoblaze/

Las capturas de esta sección son de una ejecución en mi máquina (los 5 tests pasaron en 34 s).

![Resumen del reporte Allure](allure-resumen.png)

### Escenario 1: compra exitosa de un celular y un portátil

Se ven los 7 pasos del enunciado, el usuario aleatorio que se usó (parámetro "Usuario") y los datos de la compra adjuntos.

![Escenario 1 en Allure](allure-caso-compra.png)

### Escenario 2: usuario bloqueado por contraseña incorrecta

![Usuario bloqueado en Allure](allure-caso-bloqueado.png)

### Escenario 2: compra con el formulario vacío

![Compra sin datos en Allure](allure-caso-formulario.png)

## Prueba de 100 ejecuciones

Para la tarea 2 del reto corrí el camino feliz 100 veces seguidas en GitHub Actions, con el workflow `Prueba de 100 ejecuciones`. Lo corrí sin reintentos, para que si en algún momento se repetía un usuario la prueba fallara de verdad, y con 4 navegadores en paralelo.

| Ejecuciones | Exitosas | Fallidas | Usuarios distintos | Duración |
|-------------|----------|----------|--------------------|----------|
| 100 | 100 | 0 | 100 | 4 min 48 s |

- Ejecución en GitHub Actions: https://github.com/Andreslittle/reto-flujo-automatizado-demoblaze/actions/runs/50321256641
- Lista de los 100 usuarios que se registraron: [usuarios-100-ejecuciones.txt](usuarios-100-ejecuciones.txt)

![Reporte Allure de las 100 ejecuciones](allure-100-resumen.png)
