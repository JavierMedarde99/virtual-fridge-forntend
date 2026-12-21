import { expect, test, type Page } from '@playwright/test';

async function addPantryItem(page: Page, name: string, amount: string, unit: string) {
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Añadir producto' })).toBeVisible();

  await dialog.getByLabel('Nombre', { exact: true }).fill(name);
  await dialog.getByLabel('Cantidad', { exact: true }).fill(amount);
  await dialog.getByLabel('Unidad', { exact: true }).selectOption(unit);
  await dialog.getByRole('button', { name: 'Guardar', exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
}

test('registro → nevera → receta → faltantes a la lista', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto('/register');
  await page.getByLabel('Nombre').fill('Usuario E2E');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña').fill('secreto123');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();

  await expect(page).toHaveURL(/\/pantry$/);
  await expect(page.getByRole('heading', { name: 'Mi nevera' })).toBeVisible();

  await addPantryItem(page, 'Huevo', '2', 'ud');
  await addPantryItem(page, 'Harina', '500', 'g');

  await page.getByRole('link', { name: 'Recetas', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Recetas' })).toBeVisible();
  await page.getByRole('link', { name: 'Nueva receta' }).click();
  await expect(page.getByRole('heading', { name: 'Nueva receta' })).toBeVisible();

  await page.getByLabel('Nombre de la receta').fill('Tortilla');
  await page.getByLabel('Ingrediente 1', { exact: true }).fill('Huevo');
  await page.getByLabel('Cantidad 1', { exact: true }).fill('4');
  await page.getByLabel('Unidad 1', { exact: true }).selectOption('ud');
  await page.getByRole('button', { name: 'Añadir ingrediente' }).click();
  await page.getByLabel('Ingrediente 2', { exact: true }).fill('Harina');
  await page.getByLabel('Cantidad 2', { exact: true }).fill('750');
  await page.getByLabel('Unidad 2', { exact: true }).selectOption('g');
  await page.getByLabel('Paso 1', { exact: true }).fill('Batir los huevos con la harina y cocinar');
  await page.getByRole('button', { name: 'Guardar receta' }).click();

  await expect(page).toHaveURL(/\/recipes\/[\w-]+$/);
  await expect(page.getByRole('heading', { name: 'Tortilla' })).toBeVisible();

  await page.getByRole('button', { name: 'Cocinar', exact: true }).click();
  const cookDialog = page.getByRole('dialog');
  await expect(cookDialog.getByRole('heading', { name: 'Cocinar Tortilla' })).toBeVisible();
  await expect(cookDialog.getByText('Falta: 2 ud de huevo')).toBeVisible();
  await expect(cookDialog.getByText('Falta: 250 g de harina')).toBeVisible();

  await cookDialog.getByRole('button', { name: 'Añadir a la lista' }).click();
  await expect(cookDialog.getByText('2 ingredientes añadidos')).toBeVisible();

  await cookDialog
    .getByRole('button', { name: 'Cerrar', exact: true })
    .filter({ hasText: 'Cerrar' })
    .click();
  await expect(cookDialog).toBeHidden();

  await page.getByRole('link', { name: 'Lista', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Lista de la compra' })).toBeVisible();

  const huevoCheckbox = page.getByRole('checkbox', { name: 'Huevo' });
  const harinaCheckbox = page.getByRole('checkbox', { name: 'Harina' });
  await expect(huevoCheckbox).toBeVisible();
  await expect(harinaCheckbox).toBeVisible();

  const huevoLine = page.locator('li').filter({ has: huevoCheckbox });
  await expect(huevoLine).toContainText('2 ud');
  await expect(huevoLine).toContainText('De una receta');

  const harinaLine = page.locator('li').filter({ has: harinaCheckbox });
  await expect(harinaLine).toContainText('250 g');
  await expect(harinaLine).toContainText('De una receta');
});
