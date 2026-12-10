/**
 * Copies text to the clipboard using the Async Clipboard API when available
 * in a secure context, with an `execCommand('copy')` fallback for HTTP origins
 * (such as local `.test` domains) and browsers that restrict Clipboard API.
 *
 * When a modal/dialog with a focus trap (e.g. Radix Dialog) is active, the
 * fallback `<textarea>` is mounted inside that dialog so focus is not stolen
 * back before the copy command runs.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return false;
    }

    if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function' &&
        window.isSecureContext
    ) {
        try {
            await navigator.clipboard.writeText(text);

            return true;
        } catch {
            // Fall through to execCommand fallback if Clipboard API fails.
        }
    }

    const previouslyFocused =
        document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
    const activeDialog =
        previouslyFocused?.closest<HTMLElement>(
            '[role="dialog"], [data-slot="dialog-content"]',
        ) ??
        document.querySelector<HTMLElement>(
            '[role="dialog"][data-state="open"], [data-slot="dialog-content"][data-state="open"]',
        );
    const container = activeDialog ?? document.body;

    if (!container) {
        return false;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.tabIndex = -1;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.padding = '0';
    textarea.style.border = '0';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';

    const selection = document.getSelection();
    const previousRange =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    container.appendChild(textarea);

    let copied = false;

    try {
        textarea.focus({ preventScroll: true });
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    } finally {
        if (textarea.parentNode === container) {
            container.removeChild(textarea);
        }

        if (selection && previousRange) {
            selection.removeAllRanges();
            selection.addRange(previousRange);
        }

        if (previouslyFocused && document.contains(previouslyFocused)) {
            previouslyFocused.focus({ preventScroll: true });
        }
    }

    return copied;
}
