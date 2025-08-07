from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()
    page.goto("http://localhost:3000/")

    # Wait for the app to load
    page.wait_for_selector('text=Select App')

    # Select the first app in the dropdown
    page.locator('label:has-text("Select App")').click()
    page.locator('li[data-value]:first-child').click()

    # Send a message
    page.locator('input[placeholder="Type a message..."]').fill("Hello, world!")
    page.locator('button:has-text("Send")').click()

    # Take a screenshot
    page.screenshot(path="jules-scratch/verification/verification.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
