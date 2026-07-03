const { getDefaultConfig } = require("expo/metro-config");
const os = require("os");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Lower parallel worker count to avoid Metro OOM on memory-constrained machines.
config.maxWorkers = Math.max(1, Math.min(2, os.cpus().length - 1));

module.exports = config;
