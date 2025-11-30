import { Check, Clock, Edit, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../App'
import Modal from './Model';
import { type AppDispatch, type RootState } from '../redux/store';
import { useDispatch, useSelector } from 'react-redux';
import { delTask, toggleComplete } from '../redux/features/todosSlice';

const TaskList = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState<string | null>(null)
    const dispatch = useDispatch<AppDispatch>()

    const todos = useSelector((state: RootState) => state.tasks)
    const filterBy = useSelector((state: RootState) => state.filterBy)
    const filterTask = todos.filter((task) => filterBy === "all" ? true : task.category.title === filterBy)




    return (
        <>
            <Modal key={isEdit ? `edit-${isEdit}` : `new-${isModalOpen}`} isOpen={isModalOpen} isEdit={isEdit} onClose={() => { setIsModalOpen(false); setIsEdit(null); }} />
            <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
                {/* Content */}

                <div className="max-w-3xl mx-auto">
                    {/* Date Header */}
                    <div className="mb-8 animate-fade-in-down">
                        <h2 className="text-3xl font-bold text-gray-900">Good Morning, Huzaifa!</h2>
                        <p className="text-gray-500 mt-1">You have {filterTask.filter(t => !t.completed).length} incomplete tasks today.</p>
                    </div>

                    {/* Active Tasks */}
                    <div className="space-y-3">
                        {filterTask.map((task) => (
                            <div
                                key={task.id}
                                className={`
                    group flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm transition-all duration-200 cursor-pointer
                    hover:shadow-md hover:border-indigo-200 hover:-translate-y-0.5
                    ${task.completed ? 'bg-gray-50 border-gray-100' : 'border-gray-200'}
                `}
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    {/* Checkbox */}
                                    <div className={`
                    w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200
                    ${task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 group-hover:border-indigo-400'}
                    `}>
                                        <Check onClick={() => dispatch(toggleComplete(task.id))} className={`w-3.5 h-3.5 text-white transition-opacity duration-200 ${task.completed ? 'opacity-100' : 'opacity-0'}`} />
                                    </div>

                                    {/* Content */}
                                    <div className="flex flex-col">
                                        <span className={`font-medium capitalize text-base transition-all duration-200 ${task.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                                            {task.title}
                                        </span>
                                        <div className="flex items-center gap-3 mt-1">
                                            <Badge category={task.category.title} color={task.category.color} />
                                            {task.time && (
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> {new Date(task.time).toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions (Visible on Hover) */}
                                <div className="flex items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 gap-2">
                                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-lg transition-colors">
                                        <Trash2 onClick={() => dispatch(delTask(task.id))} className="w-4 h-4" />
                                    </button>
                                    <button className="p-2 text-gray-400 hover:text-green-500 hover:bg-green-100 rounded-lg transition-colors">
                                        <Edit onClick={() => { setIsModalOpen(true); setIsEdit(task.id); }} className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Add Task Button (Floating or Bottom) */}
                    <div className="mt-6">
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors font-medium px-2 py-2 rounded-lg hover:bg-gray-50 w-full border-2 border-dashed border-gray-200 hover:border-indigo-300">
                            <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                                <Plus className="w-4 h-4 text-white" />
                            </div>
                            <span>Add a new task</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default TaskList