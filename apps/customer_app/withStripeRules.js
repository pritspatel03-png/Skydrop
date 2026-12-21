const { withDangerousMod } = require('expo/config-plugins');
const { appendFile, readFile } = require('node:fs/promises');
const { join } = require('node:path');

// Stripe's React Native bridge probes this optional card-issuing SDK at runtime.
// SkyDrop accepts payments but does not issue cards or provision them in wallets.
module.exports = function withStripeRules(config) {
  return withDangerousMod(config, ['android', async (mod) => {
    const path = join(mod.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
    const rule = '-dontwarn com.stripe.android.pushProvisioning.**';
    if (!(await readFile(path, 'utf8')).includes(rule)) {
      await appendFile(path, '\n' + rule + '\n');
    }
    return mod;
  }]);
};
