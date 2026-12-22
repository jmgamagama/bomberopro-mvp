/**
 * Avisos de revisión por tema: el texto de la fuente puede no ser el vigente y no se ha podido comprobar.
 * Se muestran en la lista de recuerdo, en las fichas y en el material del tema (AvisoRevisionTema).
 *
 * T5: las fichas salen del texto único del RRI del CPEI (BOP de Badajoz nº 149, 06/08/2012, anuncio 5370/2012).
 * El Consejo de Administración aprobó inicialmente el 21/06/2022 una modificación puntual (BOP nº 145, 01/08/2022,
 * anuncio 3393/2022) sin publicar su texto; revisados los BOP de 02/08/2022 a 02/11/2026 sin aprobación definitiva
 * publicada (docs/REVISION_T5_RRI_2026-11-02.md). Decisión de José (02/11/2026): abrir con la base de 2012 y este aviso.
 */
export const AVISOS_REVISION_TEMA: Readonly<Record<number, string>> = {
  5: 'Texto de 2012 (BOP nº 149, 6/8/2012). El Consejo de Administración del CPEI aprobó el 21/06/2022 una modificación puntual (BOP nº 145, 1/8/2022) cuyo texto no se ha publicado: pendiente de revisión',
};

export function avisoRevisionTema(tema: number | undefined): string | undefined {
  return tema === undefined ? undefined : AVISOS_REVISION_TEMA[tema];
}
