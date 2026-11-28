type Translate = (key: string) => string

let translate: Translate = (key) => key

/** Registered by <ToastTranslatorBridge/> inside the next-intl provider. */
export const setToastTranslator = (fn: Translate) => {
  translate = fn
}

export const translateToast = (key: string) => translate(key)
