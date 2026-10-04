/**
 * Safely copies text to the user's clipboard using the modern Clipboard API
 * with a fallback for insecure / legacy environments.
 * @param {string} text 
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
    if (!text) return false;

    // Modern asynchronous clipboard API
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Fall through to legacy copy
        }
    }

    // Legacy fallback using temporary element
    if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);

        try {
            textarea.select();
            textarea.setSelectionRange(0, 99999);
            const successful = document.execCommand('copy');
            return successful;
        } catch {
            return false;
        } finally {
            document.body.removeChild(textarea);
        }
    }

    return false;
}
