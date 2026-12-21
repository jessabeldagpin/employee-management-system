import CryptoJS from 'crypto-js'

const SECRET_KEY = (import.meta.env.VITE_PHONE_SECRET_KEY as string | undefined) || 'ems-secret-key-2026'

export function encryptPhone(plainPhone: string): string {
    return CryptoJS.AES.encrypt(plainPhone.trim(), SECRET_KEY).toString()
}

export function decryptPhone(cipherPhone: string): string {
    if (!cipherPhone) return ''
    try {
        const bytes = CryptoJS.AES.decrypt(cipherPhone, SECRET_KEY)
        const decrypted = bytes.toString(CryptoJS.enc.Utf8)
        return decrypted || cipherPhone
    } catch {
        return cipherPhone
    }
}
