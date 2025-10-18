export async function json(req, res) {
  if (req.method === "GET" || req.method === "DELETE") {
    req.body = {};
    return;
  }

  const buffers = [];
  for await (const chunk of req) {
    buffers.push(chunk);
  }

  try {
    const body = Buffer.concat(buffers).toString();
    req.body = body ? JSON.parse(body) : {};
  } catch (error) {
    console.error("Erro ao fazer parse do JSON:", error);
    req.body = {};
  }

  res.setHeader("Content-Type", "application/json");
}
