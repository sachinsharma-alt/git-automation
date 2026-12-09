const { chromium } = require('playwright');

async function clickFirstVisible(page, locatorOrSelector, timeout = 20000) {
  const locator = typeof locatorOrSelector === 'string'
    ? page.locator(locatorOrSelector)
    : locatorOrSelector;

  const count = await locator.count();
  if (!count) return false;

  for (let i = 0; i < count; i++) {
    const item = locator.nth(i);
    try {
      await item.waitFor({ state: 'visible', timeout: 4000 });
      await item.click();
      return true;
    } catch {
      // continue
    }
  }

  return false;
}

async function fillIfVisible(page, locatorOrSelector, value) {
  const locator = typeof locatorOrSelector === 'string'
    ? page.locator(locatorOrSelector)
    : locatorOrSelector;

  if (!(await locator.count())) return false;
  try {
    await locator.first().waitFor({ state: 'visible', timeout: 5000 });
    await locator.first().fill(value);
    return true;
  } catch {
    return false;
  }
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });

  try {
    await page.goto('https://uat.beowned.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });

    console.log('Step 1: open seller flow');
    await page.getByRole('button', { name: 'Sell' }).click();

    console.log('Step 2: select property address');
    const addressBox = page.getByRole('combobox', { name: 'Property Address' });
    await addressBox.click();
    await addressBox.fill('Ananta Towers Phase 2 CIDCO');
    await page.keyboard.press('ArrowDown');
    await page.getByRole('option', { name: /Ananta Towers Phase 2 CIDCO/i }).first().click();
    await page.getByRole('button', { name: 'Search' }).click();

    console.log('Step 3: login');
    await page.getByText(/User Login/i).waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
    await page.getByRole('textbox', { name: /Email Id or mobile number/i }).fill('Sachin.sharma@beowned.com');
    await page.getByRole('textbox', { name: /Password/i }).fill('Sachin@2oo4');
    await page.getByText('Login', { exact: true }).click();

    console.log('Step 4: property type');
    await page.getByRole('button', { name: 'Next' }).first().click();
    await page.getByRole('radio', { name: 'Residential' }).check();
    await page.getByRole('button', { name: 'Next' }).click();

    console.log('Step 5: basic property details');
    await page.getByRole('button', { name: 'Select Apartment/Flat' }).click();
    await fillIfVisible(page, page.getByRole('textbox', { name: 'Property Name' }), 'Mahavir test');
    await fillIfVisible(page, page.getByRole('textbox', { name: 'Unit / Flat Number' }), '302');

    const selectActions = [
      ['#mui-component-select-bhk', 2],
      ['#mui-component-select-floorNumber', 0],
      ['#mui-component-select-totalFloors', 0],
      ['#mui-component-select-furnishing', 2],
      ['#mui-component-select-bathrooms', 0],
      ['#mui-component-select-propertyCondition', 0],
      ['#mui-component-select-balconies', 0],
      ['#mui-component-select-elevator', 0],
      ['#mui-component-select-gasPipeline', 0],
      ['#mui-component-select-builtYear', 0],
      ['#mui-component-select-waterSupply', 0],
      ['#mui-component-select-parking', 0],
      ['#mui-component-select-numberOfParking', 0],
      ['#mui-component-select-facing', 0],
      ['#mui-component-select-occupancyStatus', 0],
    ];

    for (const [selector, index] of selectActions) {
      const dropdown = page.locator(selector);
      try {
        await dropdown.waitFor({ state: 'visible', timeout: 5000 });
        await dropdown.click();
        await page.getByRole('option').nth(index).click();
      } catch (error) {
        console.log(`Could not select ${selector}; skipping. ${error.message}`);
      }
    }

    await fillIfVisible(page, 'input[name="builtupArea"]', '1210');
    await fillIfVisible(page, 'input[name="carpetArea"]', '968');
    await fillIfVisible(page, 'input[name="availableFrom"]', '2026-10-01');
    await fillIfVisible(page, 'input[name="description"]', 'Well-maintained property in Ananta Tower.');

    console.log('Step 6: next after basic details');
    await clickFirstVisible(page, page.getByRole('button', { name: 'Next' }));

    console.log('Step 7: amenities / extra details');
    const parkingCheckbox = page.locator('input[type="checkbox"], [role="checkbox"]').filter({ hasText: '2 Wheeler Parking' });
    const parkingCount = await parkingCheckbox.count();
    if (parkingCount) {
      await parkingCheckbox.first().check();
    }
    await clickFirstVisible(page, page.getByRole('button', { name: 'Next' }));

    console.log('Step 8: seller info');
    await clickFirstVisible(page, page.locator('#mui-component-select-isOwner'));
    await page.getByRole('option', { name: 'Yes', exact: true }).click();

    await clickFirstVisible(page, page.locator('#mui-component-select-sellingTimeline'));
    await page.getByRole('option', { name: 'Within 1 month', exact: true }).click();

    await clickFirstVisible(page, page.locator('#mui-component-select-sellingReason'));
    await page.getByRole('option', { name: 'Buying another property', exact: true }).click();

    await fillIfVisible(page, 'input[name="reraId"]', 'RERA123456');
    await fillIfVisible(page, 'textarea[name="additionalInformation"], input[name="additionalInformation"]', 'This is additional information about the property.');
    await clickFirstVisible(page, page.getByRole('button', { name: 'Next' }));

    console.log('Current URL after seller info step:', await page.url());
    console.log('Page title:', await page.title());
    console.log('Buttons:', await page.getByRole('button').allTextContents().then((list) => list.slice(0, 30)));

    await page.waitForTimeout(20000);
  } catch (error) {
    console.error('Script failed:', error);
    console.log('Current URL on failure:', await page.url());
    console.log('Visible body text sample:\n' + (await page.locator('body').innerText()).slice(0, 2000));
  } finally {
    console.log('Browser will stay open for inspection. Close it manually when you are done.');
    await page.waitForTimeout(20000);
    await browser.close();
  }
})();
