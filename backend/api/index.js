if (!process.env.APP_ROOT_PATH) {
    process.env.APP_ROOT_PATH = process.cwd();
}
const mod = require('../dist/vercel.bundle.js');
module.exports = mod.default || mod;
