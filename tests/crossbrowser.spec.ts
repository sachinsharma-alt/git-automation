import { test, expect, Page } from '@playwright/test';

// Scopes to a single accordion panel (via aria-controls) and waits for it to be
// fully expanded before interacting. Fixes Firefox's "element intercepts pointer
// events" failures caused by clicking a section while a sibling panel is still
// mid collapse/expand animation.
async function fillFurnishingSection(page: Page, sectionName: string, value: string) {
  const sectionButton = page.getByRole('button', { name: sectionName, exact: true });
  await sectionButton.click();
  await expect(sectionButton).toHaveAttribute('aria-expanded', 'true');

  const panelId = await sectionButton.getAttribute('aria-controls');
  const panel = panelId ? page.locator(`#${panelId}`) : page; // fallback if attribute isn't present

  await expect(panel.getByText('+ Add another item').first()).toBeVisible();
  await panel.getByText('+ Add another item').first().click();

  const typeInput = panel.getByPlaceholder('Type').first();
  await typeInput.click();
  await typeInput.fill(value);
}

test('test', async ({ page }) => {
  await page.goto('https://uat.beowned.com/');
  await page.getByRole('button', { name: 'Sell' }).click();
  await page.getByRole('combobox', { name: 'Property Address' }).click();
  await page.getByRole('combobox', { name: 'Property Address' }).fill('ananta tower');

  // Wait for the option to actually render before relying on ArrowDown/click,
  // since keyboard-driven selection is more timing-sensitive in WebKit.
  const addressOption = page.getByRole('option', { name: 'Ananta Towers Phase 2 CIDCO' });
  await addressOption.waitFor({ state: 'visible' });
  await page.getByRole('combobox', { name: 'Property Address' }).press('ArrowDown');
  await addressOption.click();

  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByText('User LoginHey! Login to your existing account.PasswordOTP LoginEmail Id or').click();
  await page.getByRole('textbox', { name: 'Email Id or mobile number' }).click();
  await page.getByRole('textbox', { name: 'Email Id or mobile number' }).fill('Sachin.sharma@beowned.com');
  await page.getByRole('textbox', { name: 'Password Show password' }).click();
  await page.getByRole('textbox', { name: 'Password Show password' }).fill('Sachin@2oo4');
  await page.getByRole('button', { name: 'Show password' }).click();
  await page.getByText('Login', { exact: true }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'Residential' }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Select Apartment/Flat' }).click();
  await page.getByRole('textbox', { name: 'Property Name' }).click();
  await page.getByRole('textbox', { name: 'Property Name' }).fill('24th sep test');
  await page.getByRole('textbox', { name: 'Unit / Flat Number' }).click();
  await page.getByRole('textbox', { name: 'Unit / Flat Number' }).fill('302');

  // 3. BHK
  await page.locator('#mui-component-select-bhk').click();
  await page.getByRole('option').nth(2).click();

  // 4. Floor Number
  await page.locator('#mui-component-select-floorNumber').click();
  await page.getByRole('option').first().click();

  // 5. Total Floors
  await page.locator('#mui-component-select-totalFloors').click();
  await page.getByRole('option').first().click();

  // 6. Furnishing
  await page.locator('#mui-component-select-furnishing').click();
  await page.getByRole('option').nth(0).click();

  // 7. Number Of Bathroom(s)
  await page.locator('#mui-component-select-bathrooms').click();
  await page.getByRole('option').first().click();

  // 8. Built-up Area
  await page.locator('input[name="builtupArea"]').fill('1210');

  // 9. Carpet Area
  await page.locator('input[name="carpetArea"]').fill('968');

  // 10. Property Condition
  await page.locator('#mui-component-select-propertyCondition').click();
  await page.getByRole('option').first().click();

  // 11. Number of Balconies
  await page.locator('#mui-component-select-balconies').click();
  await page.getByRole('option').first().click();

  // 12. Lift/Elevator
  await page.locator('#mui-component-select-elevator').click();
  await page.getByRole('option').first().click();

  // 13. Gas Pipeline
  await page.locator('#mui-component-select-gasPipeline').click();
  await page.getByRole('option').first().click();

  // 14. Built Year
  await page.locator('#mui-component-select-builtYear').click();
  await page.getByRole('option').first().click();

  // 15. Water Supply
  await page.locator('#mui-component-select-waterSupply').click();
  await page.getByRole('option').first().click();

  // 16. Parking Type
  await page.locator('#mui-component-select-parking').click();
  await page.getByRole('option').first().click();

  // 17. Number of Parking
  await page.locator('#mui-component-select-numberOfParking').click();
  await page.getByRole('option').first().click();

  // 18. Facing
  await page.locator('#mui-component-select-facing').click();
  await page.getByRole('option').first().click();

  // 19. Occupancy Status
  await page.locator('#mui-component-select-occupancyStatus').click();
  await page.getByRole('option').first().click();

  // 20. Available From
  await page.locator('input[name="availableFrom"]').fill('2026-10-01');

  // 21. Description
  await page.locator('input[name="description"]').fill('Well-maintained property in Ananta Tower.');

  await page.getByRole('button', { name: 'Next' }).click();

  // --- WebKit fix: verify the checkbox state actually took before moving on,
  // and verify the next screen actually loaded, instead of failing 30s later
  // on an unrelated locator.
  const parkingCheckbox = page.getByRole('checkbox', { name: '2 Wheeler Parking' });
  await parkingCheckbox.check();
  await expect(parkingCheckbox).toBeChecked();

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('#mui-component-select-isOwner')).toBeVisible({ timeout: 15000 });

  // 1. Are You The Owner?
  await page.locator('#mui-component-select-isOwner').click();
  await page.getByRole('option', { name: 'Yes', exact: true }).click();

  // When Are You Selling?
  await page.locator('#mui-component-select-sellingTimeline').click();
  await page.getByRole('option', { name: 'Within 1 month', exact: true }).click();

  // Why Are You Selling?
  await page.locator('#mui-component-select-sellingReason').click();
  await page.getByRole('option', { name: 'Buying another property', exact: true }).click();

  // RERA ID
  await page.locator('input[name="reraId"]').fill('RERA123456');

  // Additional Information
  await page.locator('input[name="additionalInformation"]').fill('This is additional information about the property.');
  await page.getByRole('button', { name: 'Next' }).click();

  await page.getByText('Skip For Now').click();
  await page.getByText('Skip For Now').click();

  await page.getByRole('textbox', { name: 'Price' }).click();
  await page.getByRole('textbox', { name: 'Price' }).fill('₹9,00,0000');
  await page.getByRole('checkbox', { name: 'Price negotiable' }).check();
  await page.getByRole('checkbox', { name: 'Including taxes' }).check();
  await page.getByRole('checkbox', { name: 'Excluding taxes' }).check();

  // TODO: this locator is not tied to any role/text/test-id and is fragile in
  // every browser, not just Firefox/WebKit. Inspect the DOM at this step
  // (error-context.md or `npx playwright codegen`) and replace with a real
  // locator (role, label, or data-testid) once you know what it's meant to hit.
  await page.locator('div').nth(4).click();

  await page.getByRole('checkbox', { name: 'I agree to pay additional' }).check();
  await page.getByRole('checkbox', { name: 'I agree to Terms & Condition' }).check();
  await page.getByRole('button', { name: 'Next' }).click();

  // --- Firefox fix: each section is now scoped to its own accordion panel via
  // aria-controls and waits for aria-expanded="true" before interacting, so a
  // slower Firefox expand/collapse transition can't cause a click to land on a
  // still-animating sibling panel.
  await fillFurnishingSection(page, 'Living Room', 'Sofa');
  await fillFurnishingSection(page, 'Bedroom', 'TV ,Bed');
  await fillFurnishingSection(page, 'Kitchen', 'Fridge');
  await fillFurnishingSection(page, 'Bathroom', 'mirror');
  await fillFurnishingSection(page, 'Balcony', 'PLANTS');
  await fillFurnishingSection(page, 'Other', 'paintings');

  await page.getByRole('textbox', { name: 'Furnish Description' }).fill('TV, Fridge, Washing Machine, AC');
  await page.getByRole('button', { name: 'Next' }).click();

  // The current listing flow routes to the property documentation step before
  // the final listing confirmation screen. Skip it so the test can reach the
  // final My Listings CTA.
  await page.getByRole('button', { name: 'Skip For Now' }).click();

  const myListingLink = page.getByRole('link', { name: /Go to My ?Listing/i });
  await expect(myListingLink).toBeVisible({ timeout: 30000 });
  await myListingLink.click();
});