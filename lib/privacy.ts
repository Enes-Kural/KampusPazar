export const PRIVACY_NOTICE_VERSION = '2026-12-03';

export function getPrivacyControllerDetails() {
  return {
    name: process.env.KVKK_DATA_CONTROLLER?.trim() || null,
    email: process.env.KVKK_CONTACT_EMAIL?.trim() || null,
    address: process.env.KVKK_DATA_CONTROLLER_ADDRESS?.trim() || null,
  };
}
