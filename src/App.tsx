import React from "react";
import SideBar from "./components/side-bar";
import Header from "./components/header";
import TaskList from "./components/task-list";
import { motion } from "motion/react";

const TodoApp: React.FC = () => {
	// const TASKS = useSelector((state: RootState) => state.tasks)

	return (
		<div className='flex h-screen bg-gray-50 font-sans text-slate-800 overflow-hidden'>
			{/* --- Sidebar Navigation --- */}
			<SideBar />

			{/* --- Main Content --- */}
			<main className='flex-1 flex flex-col h-full relative'>
				{/* Header */}
				<Header />

				{/* Task List Area */}
				<TaskList />

				{/* Input Bar (Sticky Bottom) - Optional if you prefer the list style above */}
			</main>
		</div>
	);
};

// --- Sub-Components for cleaner code ---

export const NavItem = ({
	icon,
	label,
	count,
	active,
	color,
}: {
	icon: React.ReactNode;
	label: string;
	count?: number;
	active?: boolean;
	color?: string;
}) => (
	<a
		href='#'
		className={`
    flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
    ${
		active
			? "bg-indigo-50 text-indigo-700"
			: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
	}
  `}
	>
		<span
			className={`mr-3 transition-colors ${
				active
					? "text-indigo-600"
					: color || "text-gray-400 group-hover:text-gray-500"
			}`}
		>
			{icon}
		</span>
		{label}
		{count && (
			<span
				className={`ml-auto py-0.5 px-2 rounded-full text-xs ${
					active
						? "bg-indigo-100 text-indigo-600"
						: "bg-gray-100 text-gray-500"
				}`}
			>
				{count}
			</span>
		)}
	</a>
);

export const CategoryItems = ({
	emoji,
	text,
	color,
	active,
}: {
	emoji: string;
	text: string;
	color: string;
	active: boolean;
}) => {
	return (
		<motion.a
			href='#'
			whileHover={{ backgroundColor: `${color}1A` }}
			transition={{ duration: 0.5, ease: "anticipate" }}
			className={` flex items-center  px-3 py-2.5 font-semibold rounded-lg text-sm transition-all  capitalize duration-200 group hover:bg-gray-50 hover:text-gray-900 ${color}0D`}
			style={{
				color: `${active ? `${"#fff"}` : `${color}`}`,
				backgroundColor: ` ${active ? `${color}AA` : `${color}0D`}`,
			}}
		>
			<span className={`mr-3 transition-colors `}>{emoji}</span>
			{text}
		</motion.a>
	);
};

export const Badge = ({
	category,
	color,
}: {
	category: string;
	color: string;
}) => {
	return (
		<span
			className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border`}
			style={{ color: color, backgroundColor: `${color}1A` }}
		>
			{category}
		</span>
	);
};

export default TodoApp;
