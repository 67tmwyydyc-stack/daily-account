import {
  SECURITY_EVENT_CATALOG,
  type SecurityEventCode,
} from "./security-event-catalog";

export function prepareSecurityEvent(
  code: unknown,
  correlationId: unknown = null
) {
  if (
    typeof code !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      SECURITY_EVENT_CATALOG, code
    )
  ) {
    throw new Error("INVALID_SECURITY_EVENT");
  }

  if (
    correlationId !== null &&
    (
      typeof correlationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        correlationId
      )
    )
  ) {
    throw new Error("INVALID_CORRELATION_ID");
  }

  const eventCode = code as SecurityEventCode;
  const event = SECURITY_EVENT_CATALOG[eventCode];

  return {
    event_code: eventCode,
    severity: event.severity,
    source: event.source,
    correlation_id: correlationId,
  };
}
