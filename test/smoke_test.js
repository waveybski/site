const puppeteer = require('puppeteer');
const { spawn } = require('child_process');

let server;

async function startServer() {
    return new Promise((resolve) => {
        server = spawn('node', ['server.js'], {
            cwd: __dirname + '/..',
            stdio: 'ignore'
        });
        setTimeout(resolve, 4000);
    });
}

async function stopServer() {
    if (server) server.kill();
}


async function runTest() {
    const browser = await puppeteer.launch({ headless: true });
    
    try {
        const page = await browser.newPage();
        console.log('[1] Starting HTTP server...');
        await startServer();
        
        console.log('[2] Navigating to login page...');
        await page.goto('http://localhost:8000', { waitUntil: 'domcontentloaded', timeout: 30000 });
        
        // Login (use sample staff user)
        console.log('[3] Logging in as staff user...');
        await page.type('input[id="username"]', 'staff', { delay: 50 });
        await page.type('input[id="password"]', 'pass', { delay: 50 });
        await page.click('button[type="submit"]');
        await page.waitForNavigation({ waitUntil: 'networkidle0' });
        
        // Navigate to staff dashboard
        console.log('[4] Verifying staff dashboard loaded...');
        await page.waitForSelector('.dashboard-container');
        
        // Open checklist modal
        console.log('[5] Opening visit checklist modal...');
        const checklistBtn = await page.$('[onclick="openChecklistModal()"]');
        if (checklistBtn) {
            await checklistBtn.click();
            await page.waitForSelector('#visit-checklist-modal.active', { timeout: 2000 });
        }
        
        // Fill form
        console.log('[6] Filling checklist form...');
        await page.click('input[name="tasks"][value="Bathing"]');
        await page.select('#activity', 'Personal Hygiene');
        await page.click('input[name="mood"][value="Happy"]');
        await page.type('textarea[name="notes"]', 'Visit completed successfully', { delay: 50 });
        
        // Submit
        console.log('[7] Submitting form...');
        const submitBtn = await page.$('[onclick="handleChecklistSubmit(event)"]');
        if (submitBtn) {
            await submitBtn.click();
            await page.waitForTimeout(1000);
        } else {
            // Try form submission
            await page.evaluate(() => {
                const form = document.querySelector('#visit-checklist-form');
                if (form) form.dispatchEvent(new Event('submit'));
            });
            await page.waitForTimeout(1000);
        }
        
        // Verify localStorage
        console.log('[8] Verifying visit saved to localStorage...');
        const data = await page.evaluate(() => {
            const raw = localStorage.getItem('legacyHomeCareData');
            return raw ? JSON.parse(raw) : null;
        });
        
        if (data && data.visitLogs && data.visitLogs.length > 0) {
            console.log('[SUCCESS] Visit saved to localStorage!');
            console.log('Total visits in system:', data.visitLogs.length);
            process.exit(0);
        } else {
            console.log('[FAILED] No visit logs found in localStorage');
            process.exit(1);
        }
        
    } catch (error) {
        console.log('[ERROR]', error.message);
        process.exit(1);
    } finally {
        await browser.close();
        await stopServer();
    }
}

// Run test
runTest().catch((error) => {
    console.log('[CRITICAL ERROR]', error);
    process.exit(1);
});
