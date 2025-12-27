class FeatureFlags {
  constructor() {
    this.flags = {
      codeExecution: process.env.FEATURE_CODE_EXECUTION === 'true',
      realtimeCursor: process.env.FEATURE_REALTIME_CURSOR === 'true'
    };
  }

  isEnabled(flagName) {
    return this.flags[flagName] || false;
  }

  enable(flagName) {
    this.flags[flagName] = true;
  }

  disable(flagName) {
    this.flags[flagName] = false;
  }
}

module.exports = new FeatureFlags();