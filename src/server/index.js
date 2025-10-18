import http from "node:http";
import { json } from "../middlewares/index.js";
import { routes } from "../routes/routes.js";
import { extractQuerysParams } from "../utils/extract-query-params.js";

// Cria o servidor HTTP
const server = http.createServer(async (req, res) => {
  try {
    // Desestrutura o método (GET, POST, etc) e a URL da requisição
    const { method, url } = req;

    // Aguarda o middleware que faz o parse do body JSON da requisição
    await json(req, res);

    // Busca uma rota que combine método e path usando regex
    const route = routes.find((route) => {
      return route.method === method && route.path.test(url);
    });

    // Se a rota for encontrada...
    if (route) {
      // Extrai os parâmetros da URL de acordo com o regex da rota
      const routeParams = req.url.match(route.path);

      // Desestrutura os parâmetros de query e o resto dos parâmetros da rota
      const { query, ...params } = routeParams.groups;

      // Adiciona os parâmetros da rota à requisição
      req.params = params;

      // Adiciona os parâmetros de query (ou objeto vazio se não houver)
      req.query = query ? extractQuerysParams(query) : {};

      // Executa o handler da rota correspondente
      return route.handler(req, res);
    }

    // Se não achar rota, responde com 404
    return res.writeHead(404).end("Not Found");
  } catch (error) {
    console.error("Erro no servidor:", error);
    return res.writeHead(500).end("Internal Server Error");
  }
});

// Inicia o servidor na porta 3334
const PORT = 3334;