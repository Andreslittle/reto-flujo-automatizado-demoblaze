import { fakerES_MX as faker } from '@faker-js/faker';

/**
 * Genera un usuario que no exista en Demoblaze.
 *
 * El sitio no deja registrar dos veces el mismo nombre ("This user already exist."),
 * así que al nombre que da Faker le pego la fecha en milisegundos y 4 números al azar.
 * Con eso la prueba se puede correr 100 veces seguidas, o en paralelo, sin chocar.
 */
export function generarUsuario() {
  const base = faker.internet
    .username()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12);

  return {
    usuario: `qa_${base}_${Date.now()}${faker.string.numeric(4)}`,
    clave: faker.internet.password({ length: 12 }),
  };
}

/** Datos aleatorios para el formulario de compra (Place order). */
export function generarDatosCompra() {
  return {
    nombre: faker.person.fullName(),
    pais: faker.location.country(),
    ciudad: faker.location.city(),
    tarjeta: faker.finance.creditCardNumber({ issuer: 'visa' }).replace(/\D/g, ''),
    mes: String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
    anio: String(faker.date.future({ years: 5 }).getFullYear()),
  };
}
