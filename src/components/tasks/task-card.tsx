"use client"

import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { type Task } from "@/server/db/schema"
import { api } from "@/lib/trpc-client"
import { TaskDialog } from "./task-dialog"

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const utils = api.useUtils()

  const toggleMutation = api.task.toggleComplete.useMutation({
    onSuccess: () => {
      utils.task.getAll.invalidate()
    },
  })

  const deleteMutation = api.task.delete.useMutation({
    onSuccess: () => {
      utils.task.getAll.invalidate()
    },
  })

  const handleToggle = () => {
    toggleMutation.mutate({ id: task.id })
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteMutation.mutate({ id: task.id })
    }
  }

  return (
    <>
      <Card className={task.completed ? "opacity-75" : ""}>
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="flex items-start space-x-3">
            <Checkbox
              checked={task.completed}
              onCheckedChange={handleToggle}
              disabled={toggleMutation.isPending}
              className="mt-1"
            />
            <div className="space-y-1">
              <CardTitle
                className={cn(
                  "text-base",
                  task.completed && "line-through text-muted-foreground"
                )}
              >
                {task.title}
              </CardTitle>
              {task.description && (
                <p className="text-sm text-muted-foreground">
                  {task.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditOpen(true)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">
            Created: {new Date(task.createdAt).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>

      <TaskDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        task={task}
      />
    </>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
