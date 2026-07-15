/**
 * Renders a JSON-LD <script> tag. Pass any schema object (or array of objects)
 * from lib/jsonld.ts. Server component — the script is present in the initial
 * HTML so search engines see it without running JavaScript.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // Structured data must be a raw JSON string inside the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
