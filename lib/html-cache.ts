// Prevent the edge from injecting analytics into HTML. Do not relax any cache directives.
export function preserveHtml(response: Response): Response {
  const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (type !== "text/html") return response;
  const current = response.headers.get("Cache-Control");
  if (current?.split(",").some(token => token.trim().toLowerCase() === "no-transform")) return response;
  const result = new Response(response.body, response);
  result.headers.append("Cache-Control", "no-transform");
  return result;
}
