// Encrypts a secret the database must hold, such as a provider key saved on the platform page.
// Keyed by `SETTINGS_SECRET_KEY`, never `AUTH_SECRET`: rotating one must not break the other.
export abstract class SecretCipher {
  public abstract encrypt(plaintext: string): string;

  public abstract decrypt(ciphertext: string): string;
}
