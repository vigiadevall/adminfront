"use client";

// Script en línea que corre antes del primer pintado. En el cliente se renderiza
// como text/plain para que React no avise "Encountered a script tag while
// rendering React component" (patrón de la guía de Next "Preventing Flash").
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
