/** Google signs these addresses in by itself. Any other needs a password created in QuadraLivre. */
export const isGmail = (email = '') => /@(gmail|googlemail)\.com$/i.test(email.trim())
