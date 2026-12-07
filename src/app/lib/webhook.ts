export function webhookErrorHint(status: number, path: string): string {
  switch (status) {
    case 401:
    case 403:
      return "Revisá la autenticación del nodo Webhook y las credenciales de Ajustes.";
    case 404:
      return path.trim().replace(/^\/+/, "").startsWith("webhook-test/")
        ? "En n8n, pulsá Listen for test event antes de cada prueba. Verificá la ruta y el método POST."
        : "Publicá el workflow en n8n y verificá la URL de producción y el método POST.";
    case 429:
      return "Se alcanzó el límite de solicitudes. Esperá antes de volver a ejecutar.";
    default:
      return status >= 500
        ? "Revisá las ejecuciones y los logs de n8n para ver dónde falló la solicitud."
        : "Revisá el cuerpo de la respuesta para ver el detalle del error.";
  }
}
