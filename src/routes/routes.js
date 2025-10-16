// CRIAÇÃO, LISTAGEM CO FILTROS POR TÍTULO E DESCRIÇÃO, ATUALIZAÇÃO, REMOÇÃO E MARCAÇÃO DE TAREFAS COMO CONCLUÍDAS

import randomUUID from 'node:crypto'
import { Database } from '@/databaase'
import { buildRoutePath } from '@/utils/build-route-path'

const database = new Database()

export const routes = [
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { title, description } = req.body

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required.' })
      }

      const task = {
        id: randomUUID(),
        title,
        description,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      database.insert('tasks', task)
      return res.status(201).json(task)
    }
  },
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const search = req.query?.search?.toLowerCase() || ''

      const tasks = database.select('tasks', search ? {
        title: search,
        description: search
      } : null)

      return res.status(200).json(tasks)
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params
      const { title, description } = req.body

      const existingTask = database.select('tasks', { id })

      if (!existingTask) {
        return res.status(404).json({ error: 'Task not found.' })
      }

      database.update('tasks', id, {
        title,
        description,
        updatedAt: new Date()
      })

      return res.status(204).end()
    }
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params

      const existingTask = database.select('tasks', { id })

      if (!existingTask) {
        return res.status(404).json({ error: 'Task not found.' })
      }

      database.delete('tasks', id)
      return res.status(204).end()
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
      const { id } = req.params

      const existingTask = database.select('tasks', { id })

      if (!existingTask) {
        return res.status(404).json({ error: 'Task not found.' })
      }

      database.updateAll('tasks', id, { completed: true })
      return res.status(204).end()
    }
  }
]