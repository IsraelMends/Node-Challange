// CRIAÇÃO, LISTAGEM CO FILTROS POR TÍTULO E DESCRIÇÃO, ATUALIZAÇÃO, REMOÇÃO E MARCAÇÃO DE TAREFAS COMO CONCLUÍDAS

import randomUUID from "node:crypto";
import { Database } from "../database/index.js";
import { buildRoutePath } from "../utils/build-routes-path.js";
import { readCSV } from "../utils/read-csv.js";

const database = new Database();

export const routes = [
  {
    method: "POST",
    path: buildRoutePath("/tasks"),
    handler: async (req, res) => {
      const { title, description } = req.body || {};

      // Lê tasks do CSV e insere cada uma delas no banco
      try {
        const tasksFromCSV = await readCSV("./src/dados.csv");

        if (Array.isArray(tasksFromCSV)) {
          tasksFromCSV.forEach((taskCSV) => {
            database.insert("tasks", {
              ...taskCSV,
              id: taskCSV.id || randomUUID(),
              createdAt: taskCSV.created_at
                ? new Date(taskCSV.created_at)
                : new Date(),
              completedAt: taskCSV.complete === "true" ? new Date() : null,
              updatedAt: taskCSV.updated_at
                ? new Date(taskCSV.updated_at)
                : null,
            });
          });
        }
      } catch (error) {
        console.error("Erro ao ler o CSV e inserir as tasks:", error);
        return res
          .writeHead(500)
          .end(JSON.stringify({ error: "Erro ao importar tasks do CSV." }));
      }

      // Se não há title e description no body, retorna as tasks do CSV
      if (!title || !description) {
        const allTasks = database.select("tasks");
        return res.writeHead(200).end(JSON.stringify(allTasks));
      }

      // Adiciona a nova task enviada pelo body da requisição
      const task = {
        id: randomUUID(),
        title,
        description,
        createdAt: new Date(),
        completedAt: null,
        updatedAt: null,
      };

      database.insert("tasks", task);

      return res.writeHead(201).end(JSON.stringify(task));
    },
  },
  {
    method: "GET",
    path: buildRoutePath("/tasks"),
    handler: (req, res) => {
      const search = req.query?.search?.toLowerCase() || "";

      const tasks = database.select(
        "tasks",
        search
          ? {
              title: search,
              description: search,
            }
          : null
      );

      return res.writeHead(200).end(JSON.stringify(tasks));
    },
  },
  {
    method: "PUT",
    path: buildRoutePath("/tasks/:id"),
    handler: (req, res) => {
      const { id } = req.params;
      const { title, description } = req.body || {};

      const existingTask = database.select("tasks", { id });

      if (!existingTask) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task not found." }));
      }

      database.update("tasks", id, {
        title,
        description,
        updatedAt: new Date(),
      });

      return res.writeHead(204).end();
    },
  },
  {
    method: "DELETE",
    path: buildRoutePath("/tasks/:id"),
    handler: (req, res) => {
      const { id } = req.params;

      const existingTask = database.select("tasks", { id });

      if (!existingTask) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task not found." }));
      }

      database.delete("tasks", id);
      return res.writeHead(204).end();
    },
  },
  {
    method: "PATCH",
    path: buildRoutePath("/tasks/:id/completed"),
    handler: (req, res) => {
      const { id } = req.params;

      const existingTask = database.select("tasks", { id });

      if (!existingTask) {
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task not found." }));
      }

      database.update("tasks", id, { completed: true });
      return res.writeHead(204).end();
    },
  },
];
