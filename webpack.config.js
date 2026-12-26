const path = require("path");

module.exports = (options) => {
  options.resolve = options.resolve || {};
  options.resolve.alias = {
    ...(options.resolve.alias || {}),
    "@app/core": path.resolve(__dirname, "libs/core/src"),
    "@app/database": path.resolve(__dirname, "libs/database/src"),
  };
  return options;
};
