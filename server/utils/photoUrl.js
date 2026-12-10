/**
 * Validates and normalizes an optional photograph URL.
 * Rejects Base64 data URIs and non-HTTP/relative schemes to keep DB/socket payloads compact.
 */
const sanitizePhotoUrl = (rawUrl) => {
    const trimmed = String(rawUrl ?? '').trim();
    if (!trimmed) return '';
    if (/^data:/i.test(trimmed)) {
        const err = new Error('Base64 image data is not supported. Please provide a photograph URL.');
        err.status = 400;
        throw err;
    }
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) {
        const err = new Error('Photograph URL must start with http://, https://, or /.');
        err.status = 400;
        throw err;
    }
    return trimmed;
};

module.exports = { sanitizePhotoUrl };
