import React, { useState, useCallback, useEffect } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import TaskColumn from "../components/TaskColumn";
import AddTaskModal from "../components/AddTaskModal";
import { Button } from "@/components/ui/button";

function Board() {
  const [tasks, setTasks] = useState(() => {
  const savedTasks = localStorage.getItem("tasks");
  return savedTasks
    ? JSON.parse(savedTasks)
    : {
        todo: [],
        inProgress: [],
        done: [],
      };
});
useEffect(() => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}, [tasks]);


  const [isModalOpen, setIsModalOpen] = useState(false);

  // ADD TASK (memoized) ---
  const addTask = useCallback((title, priority = "medium") => {
  const newTask = {
    id: Date.now().toString(),
    title,
    priority,
  };

  setTasks((prev) => ({
    ...prev,
    todo: [...prev.todo, newTask],
  }));
}, []);


  const editTask = useCallback((taskId, newTitle, column) => {
  setTasks((prev) => ({
    ...prev,
    [column]: prev[column].map((task) =>
      task.id === taskId ? { ...task, title: newTitle } : task
    ),
  }));
}, []);

const deleteTask = useCallback((taskId, column) => {
  setTasks((prev) => ({
    ...prev,
    [column]: prev[column].filter((task) => task.id !== taskId),
  }));
}, []);



  // DRAG END HANDLER
  const handleDragEnd = useCallback((result) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceCol = source.droppableId;
    const destCol = destination.droppableId;

    const sourceItems = [...tasks[sourceCol]];
    const destItems = [...tasks[destCol]];

    const [movedTask] = sourceItems.splice(source.index, 1);
    destItems.splice(destination.index, 0, movedTask);

    setTasks((prev) => ({
      ...prev,
      [sourceCol]: sourceItems,
      [destCol]: destItems,
    }));
  }, [tasks]);

    const [filter, setFilter] = useState("all");
    const filteredTasks = React.useMemo(() => {
  if (filter === "all") return tasks;

  return {
    todo: tasks.todo.filter((task) => task.priority === filter),
    inProgress: tasks.inProgress.filter((task) => task.priority === filter),
    done: tasks.done.filter((task) => task.priority === filter),
  };
}, [tasks, filter]);

 return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-100 to-indigo-100 flex flex-col">
    {/* Header */}
    <div className="flex items-center justify-between px-8 py-4 bg-white border-b shadow-sm">
  <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">
    Task Board
  </h1>

  <Button
  onClick={() => setIsModalOpen(true)}
  className="bg-blue-600 hover:bg-blue-700 text-white"
>
  Add Task
</Button>

</div>
    <div className="flex gap-2 mb-4">
  {["all", "high", "medium", "low"].map((level) => (
    <button
      key={level}
      onClick={() => setFilter(level)}
      className={`px-3 py-1 rounded border ${
        filter === level ? "bg-black text-white" : "bg-white"
      }`}
    >
      {level}
    </button>
  ))}
</div>

     {/* Kanban area */}
    <DragDropContext onDragEnd={handleDragEnd}>
  <div className="w-full flex justify-center">
    <div className="flex gap-6 p-6 items-start max-w-6xl">


        <TaskColumn title="To Do" tasks={filteredTasks.todo} columnId="todo" onEditTask={editTask} onDeleteTask={deleteTask}/>
        <TaskColumn title="In Progress" tasks={filteredTasks.inProgress} columnId="inProgress" onEditTask={editTask} onDeleteTask={deleteTask}/>
        <TaskColumn title="Done" tasks={filteredTasks.done} columnId="done" onEditTask={editTask} onDeleteTask={deleteTask}/>
      </div>
      </div>
    </DragDropContext>

    <AddTaskModal
  open={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  onAdd={addTask}
/>

  </div>
);



}

export default Board;
