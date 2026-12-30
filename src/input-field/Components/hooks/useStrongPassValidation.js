function passValidation(password, passLength = 12, uppercase = false, lowercase = false, number = false, specialChar = false) {
  // Shorter than the minimum length (the check was `!password?.length >= passLength`, always false).
  if ((password?.length || 0) < passLength) {
    return false
  }
  if (lowercase) {
    if (!/[a-z]/.test(password) && lowercase) {
      return false
    }
  }
  if (uppercase) {
    if (!/[A-Z]/.test(password) && uppercase) {
      return false
    }
  }
  if (number) {
    if (!/[0-9]/.test(password) && number) {
      return false
    }
  }
  if (specialChar) {
    if (!/[^a-zA-Z0-9]/.test(password) && specialChar) {
      return false
    }
  }
  return true;
}

export default passValidation;