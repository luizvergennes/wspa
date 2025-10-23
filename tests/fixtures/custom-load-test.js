/**
 * Custom Playwright load test example
 * This script demonstrates how to create custom user journey tests
 */

const { chromium } = require("playwright");

/**
 * Execute a custom load test with Playwright
 * @param {string} url - Base URL to test
 * @param {number} concurrency - Number of concurrent browsers
 * @param {number} duration - Test duration in seconds
 * @returns {Promise<Array>} Array of test results
 */
async function runTest(url, concurrency, duration) {
	const results = [];
	const startTime = Date.now();
	const endTime = startTime + duration * 1000;

	console.log(
		`Starting custom Playwright test: ${url} with ${concurrency} browsers for ${duration}s`
	);

	// Run concurrent browser sessions
	const browserPromises = [];

	for (let i = 0; i < concurrency; i++) {
		browserPromises.push(runBrowserSession(url, endTime, results));
	}

	await Promise.all(browserPromises);

	console.log(`Custom test completed: ${results.length} page loads`);
	return results;
}

/**
 * Run a single browser session
 */
async function runBrowserSession(url, endTime, results) {
	const browser = await chromium.launch({ headless: true });
	const context = await browser.newContext();
	const page = await context.newPage();

	try {
		while (Date.now() < endTime) {
			const startTime = performance.now();

			try {
				// Navigate to the page
				const response = await page.goto(url, {
					waitUntil: "domcontentloaded",
					timeout: 10000,
				});

				const responseTime = performance.now() - startTime;

				results.push({
					success: response.ok(),
					responseTime,
					statusCode: response.status(),
				});
			} catch (error) {
				const responseTime = performance.now() - startTime;

				results.push({
					success: false,
					responseTime,
					statusCode: 0,
					error: error.message,
				});
			}

			// Small delay between requests
			await page.waitForTimeout(1000);
		}
	} finally {
		await browser.close();
	}
}

module.exports = { runTest };
