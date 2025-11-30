import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTask, editTask } from "../redux/features/todosSlice";
import type { AppDispatch, RootState } from "../redux/store";
import { X } from "lucide-react";
import type { Category, Task } from "../types";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    isEdit: string | null;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, isEdit }) => {

    const taskToEdit: Task | undefined = useSelector((state: RootState) => state.tasks.find((task) => task.id === isEdit))
    const categories = useSelector((state: RootState) => state.categories)

    const [input, setInput] = useState(
        isEdit && taskToEdit
            ? {
                title: taskToEdit.title,
                category: {
                    title: taskToEdit.category.title,
                    color: taskToEdit.category.color,
                    emoji: taskToEdit.category.emoji
                },
                time: taskToEdit.time
            }
            : {
                title: "",
                category: {
                    title: "",
                    color: "",
                    emoji: ""
                },
                time: ""
            })

    const dispatch = useDispatch<AppDispatch>()


    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log(input)
        onClose();
        if (isEdit !== null) {
            dispatch(editTask({ id: isEdit, ...input }))
        } else {
            dispatch(addTask(input))
        }
        setInput({
            title: "",
            category: {
                title: "",
                color: "",
                emoji: ""
            },
            time: ""
        })
    };


    const onChange = (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLSelectElement>) => {
        if (e.target.name === "category.title") {
            const selectedCategory: Category | undefined = categories.find(cat => cat.title === e.target.value);
            setInput({
                ...input,
                category: selectedCategory || { title: "", color: "", emoji: "" }
            });
        } else {
            setInput({
                ...input,
                [e.target.name]: e.target.value
            });
        }
    }
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-lg animate-fadeIn">

                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">{isEdit ? "Edit Task" : "Add New title"}</h2>
                    <button onClick={onClose} className="text-2xl font-bold text-gray-600">
                        {/* &times; */}
                        <X className="w-6 h-6 cursor-pointer hover:text-indigo-800 font-semibold! duration-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">

                        <div>
                            <label className="block text-gray-700 mb-1">Title</label>
                            <input
                                type="text"
                                placeholder="Enter title name..."
                                className="w-full px-3 py-2 border rounded-lg outline-indigo-500"
                                onChange={onChange}
                                required={!isEdit}
                                name="title"
                                value={input.title} />
                        </div>

                        <div>
                            <label className="block text-gray-700 mb-1">Category</label>

                            <select required={!isEdit} name="category.title" className="w-full px-3 py-2 border rounded-lg outline-indigo-500" id="" onChange={onChange} value={input.category.title}>
                                <option disabled value="">Select Category</option>
                                {categories.map((category: Category, idx: number) => (
                                    <option key={idx} className="capitalize" value={category.title} style={{ backgroundColor: `${category.color}1A`, color: `${category.color}` }}>
                                        {category.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-gray-700 mb-1">Date & Time</label>
                            <input
                                type="datetime-local"
                                className="w-full px-3 py-2 border rounded-lg outline-indigo-500"
                                onChange={onChange}
                                required={!isEdit}
                                name="time"
                                value={input.time}
                            />
                        </div>

                        <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">
                            Save Task
                        </button>

                    </div>
                </form>

            </div >
        </div >
    );
};

export default Modal;
