/* global WorkerGlobalScope */

export function addBrowser(fn) {
    if (typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) {
        /**
         * Because killing a worker does directly stop the excution
         * of the code, our only chance is to overwrite the close function
         * which could work some times.
         * @link https://stackoverflow.com/q/72903255/3443137
         */
        const oldClose = self.close.bind(self);
        self.close = () => {
            fn();
            return oldClose();
        };
    } else {

        /**
         * if we are on react-native, there is no window.addEventListener
         * @link https://github.com/pubkey/unload/issues/6
         */
        if (typeof window.addEventListener !== 'function') {
            return;
        }

        /**
         * For normal browser-windows and iframes, we use the pagehide-event.
         * The unload-event is not used: Chrome no longer fires it by default
         * and blocks it under Permissions-Policy.
         * The beforeunload-event is not used: it also fires for navigations that
         * end in the back/forward cache, so the function would run for a page
         * that can be restored and keep running.
         * A pagehide with event.persisted set means the page enters the
         * back/forward cache, so the function is not run then.
         * @link https://developer.chrome.com/docs/web-platform/deprecating-unload
         * @link https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
         */
        window.addEventListener('pagehide', (event) => {
            if (!event.persisted) {
                fn();
            }
        }, true);
    }
}
