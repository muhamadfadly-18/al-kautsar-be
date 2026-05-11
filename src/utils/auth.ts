import crypto from "crypto";

const SCRYPT_KEY_LENGTH = 64;

const toBase64Url = (value: Buffer | string) =>
    Buffer.from(value)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/g, "");

export const hashPassword = async (password: string) => {
    const salt = crypto.randomBytes(16).toString("hex");

    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
        crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (err, key) => {
            if (err) {
                reject(err);
                return;
            }

            resolve(key as Buffer);
        });
    });

    return `${salt}:${derivedKey.toString("hex")}`;
};

export const verifyPassword = async (
    password: string,
    storedHash: string
) => {
    const [salt, hashedPassword] = storedHash.split(":");

    if (!salt || !hashedPassword) {
        return false;
    }

    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
        crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (err, key) => {
            if (err) {
                reject(err);
                return;
            }

            resolve(key as Buffer);
        });
    });

    const hashedBuffer = Buffer.from(hashedPassword, "hex");

    if (hashedBuffer.length !== derivedKey.length) {
        return false;
    }

    return crypto.timingSafeEqual(hashedBuffer, derivedKey);
};

export const signToken = (payload: Record<string, unknown>) => {
    const secret = process.env.JWT_SECRET || "dev-secret-change-me";
    const header = {
        alg: "HS256",
        typ: "JWT"
    };

    const encodedHeader = toBase64Url(JSON.stringify(header));
    const encodedPayload = toBase64Url(JSON.stringify(payload));
    const signature = crypto
        .createHmac("sha256", secret)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest();

    return `${encodedHeader}.${encodedPayload}.${toBase64Url(signature)}`;
};
