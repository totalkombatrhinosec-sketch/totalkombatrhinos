if (!process.env.APP_ROOT_PATH) {
    process.env.APP_ROOT_PATH = process.cwd();
}

let handler;
try {
    const mod = require('./vercel.bundle.js');
    handler = mod.default || mod;
} catch (err) {
    console.error('Failed to load ./vercel.bundle.js:', err);
    handler = (req, res) => {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
            JSON.stringify({
                success: false,
                stage: 'module_load',
                error: err && err.message ? err.message : String(err),
                code: err && err.code ? err.code : undefined,
                cwd: process.cwd(),
                dirname: __dirname,
            })
        );
    };
}

module.exports = handler;
