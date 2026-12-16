// The fingerprint (the runtime version, docs/adr/0064) leaves out google-services.json
// (docs/adr/0101). It comes from an EAS file variable that exists only on the build server, so an
// update made elsewhere would otherwise never match an Android build that has it. The file holds
// the Firebase project's public identifiers, not JavaScript, so leaving it out is safe.
/** @type {import('@expo/fingerprint').Config} */
const config = {
  ignorePaths: ['**/google-services.json'],
};
module.exports = config;
