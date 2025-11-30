import { useState } from "react"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "./ui/dialog"
import { Plus } from "lucide-react"
import type { Category } from "../types"
import { useDispatch } from "react-redux"
import { addCategory } from "../redux/features/todosSlice"

export function AddCategories() {
    const dispatch = useDispatch()

    const [input, setInput] = useState<Category>({
        title: "",
        emoji: "",
        color: ""
    })
    const changeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput({ ...input, [e.target.name]: e.target.value })
    }
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        dispatch(addCategory(input))
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Plus className="size-4 bg-green-100 text-green-500 p-1 box-content rounded-full" />
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add Category</DialogTitle>
                    <DialogDescription>
                        Add new category
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-2 w-full">
                    <form className="w-full" onSubmit={(e) => handleSubmit(e)}>
                        <div className="space-y-4">

                            <div>
                                <label className="block text-gray-700 mb-1">Category Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    placeholder="Enter category name..."
                                    className="w-full px-3 py-2 border rounded-lg outline-indigo-500"
                                    required
                                    name="title"
                                    value={input.title}
                                    onChange={(e) => changeHandler(e)}

                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-1">Add Category Emoji 😅 <span className="text-red-500"
                                >*</span></label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-lg outline-indigo-500"
                                    placeholder="Enter Emoji or Any Icon"
                                    required
                                    name="emoji"
                                    value={input.emoji}
                                    onChange={(e) => changeHandler(e)}
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-1">Add Category Color <span className="text-red-500">*</span></label>
                                <input
                                    type="color"
                                    className="w-[100px] mx-auto border rounded-lg outline-indigo-500"
                                    required
                                    name="color"
                                    value={input.color}
                                    onChange={(e) => changeHandler(e)}
                                />
                            </div>
                        </div>
                        <DialogFooter className="sm:justify-start">
                            <DialogClose asChild>
                                <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">
                                    Save Category
                                </button>
                            </DialogClose>
                        </DialogFooter>
                    </form>

                </div>
            </DialogContent>
        </Dialog>
    )
}
