import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { Category, Task } from "../../types";
import { toast } from "react-toastify";

interface todoState {
    tasks: Task[],
    categories: Category[]
    filterBy:string
}
const initialState: todoState = {
    tasks: [],
    categories : [
        {title: 'work', color: "#0000FF", emoji: "🏢"},
        {title: 'personal', color: "#00FF00", emoji: "🏠"},
        {title: 'urgent', color: "#FF0000", emoji: "🔥"},
        {title: 'design', color: "#FF00FF", emoji: "🎨"},
        {title: 'other', color: "#FFA500", emoji: "💡"},
    ],
    filterBy: "all"
}

export const todoSlice = createSlice({
    name: "todos",
    initialState,
    reducers: {
        addTask: (state, action: PayloadAction<Partial<Task>>) => {
            const newTask: Task = {
                id: nanoid(),
                title: action.payload.title!,
                category: {
                    title:  action.payload.category!.title,
                    color: action.payload.category!.color,
                    emoji: action.payload.category!.emoji
                },
                time: action.payload.time!,
                completed: false
            }
            state.tasks.push(newTask)
            toast.success("Task Added Successfully")
            },
        delTask: ((state, action: PayloadAction<string>) => {
            state.tasks = state.tasks.filter((task) => task.id !== action.payload)
            toast.error("Task Deleted Successfully")
        }),
        toggleComplete: ((state, action: PayloadAction<string>) => {
            state.tasks = state.tasks.map((task) => task.id === action.payload ? {...task, completed: !task.completed} : task)
            toast.info("Task Toggled Successfully")
        }),
        editTask: ((state, action: PayloadAction<Partial<Task>>) => {
            state.tasks = state.tasks.map((task) => task.id === action.payload.id ? {...task, ...action.payload} : task)
            toast.success("Task Edited Successfully")
        }),
        addCategory: ((state, action: PayloadAction<Category>) => {
            state.categories.push(action.payload)
            toast.success("Category Added Successfully")
        }),
        setFilterBy: ((state, action: PayloadAction<string>) => {
            state.filterBy = action.payload
            toast.success("Filter tasks Successfully")
        })

    }
})
export const { addTask , delTask, toggleComplete, editTask, addCategory, setFilterBy} = todoSlice.actions
export default todoSlice.reducer