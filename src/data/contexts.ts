import contexts from '../data/contexts.json'

/** The ten vProfile JSON-LD context classes, in landing-page order. */
export const contextClasses: string[] = contexts

export const contextUrl = (cls: string): string => `/jsonld/profile/${cls}`
