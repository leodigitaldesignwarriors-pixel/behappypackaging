/**
 * Renders one or more JSON-LD graphs. Server component — the script lands in the
 * static HTML, so crawlers that do not run JavaScript still see it.
 */
export default function JsonLd({ schema }: { schema: object | object[] }) {
  const graphs = Array.isArray(schema) ? schema : [schema];
  return (
    <>
      {graphs.map((graph, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
        />
      ))}
    </>
  );
}
