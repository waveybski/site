/**
 * Build Script - Minify CSS/JS for Production
 * Run: node build.js
 */

const fs = require('fs');
const path = require('path');

// Simple minification (no external deps)
function minifyJS(code) {
    return code
        // Remove single-line comments (but not URLs)
        .replace(/(?<!:)\/\/(?![^\n]*['"`]).*$/gm, '')
        // Remove multi-line comments
        .replace(/\/\*[\s\S]*?\*\//g, '')
        // Remove extra whitespace
        .replace(/\s+/g, ' ')
        // Remove whitespace around operators
        .replace(/\s*([{};,:=+\-*/<>!&|?])\s*/g, '$1')
        // Remove leading/trailing whitespace
        .trim();
}

function minifyCSS(code) {
    return code
        // Remove comments
        .replace(/\/\*[\s\S]*?\*\//g, '')
        // Remove extra whitespace
        .replace(/\s+/g, ' ')
        // Remove whitespace around special chars
        .replace(/\s*([{};:,>+~])\s*/g, '$1')
        // Remove last semicolon before }
        .replace(/;}/g, '}')
        // Trim
        .trim();
}

// Files to minify
const jsFiles = [
    'js/auth.js',
    'js/data.js',
    'js/notifications.js',
    'js/lazy-loader.js',
    'js/pagination.js',
    'js/ai-cache.js',
    'js/offline-sync.js',
    'js/rbac.js',
    'js/branding.js'
];

const cssFiles = [
    'css/style.css',
    'css/dashboard.css',
    'css/professional.css',
    'css/chat.css',
    'css/mobile-optimizations.css'
];

// Create dist directory
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

// Minify JS
console.log('\n📦 Minifying JavaScript...\n');
jsFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        const original = fs.readFileSync(filePath, 'utf8');
        const minified = minifyJS(original);
        const savings = ((1 - minified.length / original.length) * 100).toFixed(1);
        
        const outPath = path.join(distDir, file.replace('.js', '.min.js'));
        const outDir = path.dirname(outPath);
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
        }
        fs.writeFileSync(outPath, minified);
        
        console.log(`  ✓ ${file} → ${savings}% smaller`);
    } else {
        console.log(`  ✗ ${file} not found`);
    }
});

// Minify CSS
console.log('\n📦 Minifying CSS...\n');
cssFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        const original = fs.readFileSync(filePath, 'utf8');
        const minified = minifyCSS(original);
        const savings = ((1 - minified.length / original.length) * 100).toFixed(1);
        
        const outPath = path.join(distDir, file.replace('.css', '.min.css'));
        const outDir = path.dirname(outPath);
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
        }
        fs.writeFileSync(outPath, minified);
        
        console.log(`  ✓ ${file} → ${savings}% smaller`);
    } else {
        console.log(`  ✗ ${file} not found`);
    }
});

// Bundle critical JS
console.log('\n📦 Creating bundles...\n');

const criticalJS = [
    'js/lazy-loader.js',
    'js/offline-sync.js'
];

let criticalBundle = '/* Critical Bundle - Load First */\n';
criticalJS.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        criticalBundle += `\n/* ${file} */\n`;
        criticalBundle += minifyJS(fs.readFileSync(filePath, 'utf8'));
        criticalBundle += '\n';
    }
});
fs.writeFileSync(path.join(distDir, 'js', 'critical.bundle.min.js'), criticalBundle);
console.log('  ✓ js/critical.bundle.min.js');

// Bundle dashboard JS
const dashboardJS = [
    'js/data.js',
    'js/notifications.js',
    'js/pagination.js',
    'js/rbac.js'
];

let dashboardBundle = '/* Dashboard Bundle */\n';
dashboardJS.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        dashboardBundle += `\n/* ${file} */\n`;
        dashboardBundle += minifyJS(fs.readFileSync(filePath, 'utf8'));
        dashboardBundle += '\n';
    }
});
fs.writeFileSync(path.join(distDir, 'js', 'dashboard.bundle.min.js'), dashboardBundle);
console.log('  ✓ js/dashboard.bundle.min.js');

// Bundle all CSS
let cssBundle = '/* CSS Bundle */\n';
cssFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        cssBundle += minifyCSS(fs.readFileSync(filePath, 'utf8'));
        cssBundle += '\n';
    }
});
fs.writeFileSync(path.join(distDir, 'css', 'bundle.min.css'), cssBundle);
console.log('  ✓ css/bundle.min.css');

// Summary
console.log('\n✅ Build complete!\n');
console.log('Production files are in the /dist folder.');
console.log('Update HTML files to use minified versions:\n');
console.log('  <link rel="stylesheet" href="/dist/css/bundle.min.css">');
console.log('  <script src="/dist/js/critical.bundle.min.js"></script>');
console.log('  <script src="/dist/js/dashboard.bundle.min.js" defer></script>\n');
