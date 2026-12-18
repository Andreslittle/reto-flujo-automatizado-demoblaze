import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { RegistroModal } from '../pages/RegistroModal.js';
import { LoginModal } from '../pages/LoginModal.js';
import { ProductoPage } from '../pages/ProductoPage.js';
import { CarritoPage } from '../pages/CarritoPage.js';
import { CompraModal } from '../pages/CompraModal.js';

/**
 * Extiendo el test de Playwright para que cada prueba reciba los page objects ya creados.
 * Así los tests no hacen "new HomePage(page)" una y otra vez.
 */
export const test = base.extend({
  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  registro: async ({ page }, use) => {
    await use(new RegistroModal(page));
  },
  login: async ({ page }, use) => {
    await use(new LoginModal(page));
  },
  producto: async ({ page }, use) => {
    await use(new ProductoPage(page));
  },
  carrito: async ({ page }, use) => {
    await use(new CarritoPage(page));
  },
  compra: async ({ page }, use) => {
    await use(new CompraModal(page));
  },
});

export { expect };
