const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix for web MIME type issues
config.resolver.assetExts.push('json');
config.transformer.minifierConfig = {
  mangle: {
    keep_fnames: true,
  },
  output: {
    comments: false,
  },
};

module.exports = config; 