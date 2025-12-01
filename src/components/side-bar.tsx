import { useState } from "react";
import { CategoryItems, NavItem } from "../App";
import { Calendar, Check, LayoutList, Star, X } from "lucide-react";
import { AddCategories } from "./add-categories";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { setFilterBy } from "../redux/features/todosSlice";

const SideBar = () => {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const categories = useSelector((state: RootState) => state.categories);
	const [active, setActive] = useState("today");
	const dispatch = useDispatch();
	return (
		<>
			{/* --- Mobile Sidebar Overlay --- */}
			{isSidebarOpen && (
				<div
					className='fixed inset-0 bg-black/20 backdrop-blur-sm z-20 lg:hidden'
					onClick={() => setIsSidebarOpen(false)}
				/>
			)}
			<aside
				className={`
                fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
                lg:relative lg:translate-x-0
                ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
              `}
			>
				<div className='flex flex-col h-full'>
					{/* Brand */}
					<div className='h-16 flex items-center px-6 border-b border-gray-100'>
						<div className='w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-indigo-200 shadow-lg'>
							<Check
								className='text-white w-5 h-5'
								strokeWidth={3}
							/>
						</div>
						<span className='font-bold text-xl tracking-tight text-slate-900'>
							TaskFlow
						</span>
						<button
							className='ml-auto lg:hidden text-gray-500'
							onClick={() => setIsSidebarOpen(false)}
						>
							<X className='w-6 h-6 cursor-pointer' />
						</button>
					</div>

					{/* Navigation Links */}
					<div className='flex-1 py-6 px-4 space-y-8 overflow-y-auto'>
						{/* Main Section */}
						<div>
							<p className='px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2'>
								Menu
							</p>
							<nav className='space-y-1'>
								<div
									onClick={() => {
										dispatch(setFilterBy("today"));
										setActive("Today");
									}}
								>
									<NavItem
										icon={<Star className='w-5 h-5' />}
										label='Today'
										active={
											active == "Today" ? true : false
										}
									/>
								</div>
								<div
									onClick={() => {
										dispatch(setFilterBy("tomorrow"));
										setActive("Tomorrow");
									}}
								>
									<NavItem
										icon={<Calendar className='w-5 h-5' />}
										label='Tomorrow'
										active={
											active == "Tomorrow" ? true : false
										}
									/>
								</div>
								<div
									onClick={() => {
										dispatch(setFilterBy("completed"));
										setActive("Completed");
									}}
								>
									<NavItem
										icon={<Check className='w-5 h-5' />}
										label='Completed'
										active={
											active == "Completed" ? true : false
										}
									/>
								</div>
								<div
									onClick={() => {
										dispatch(setFilterBy("uncompleted"));
										setActive("In Completed");
									}}
								>
									<NavItem
										icon={
											<LayoutList className='w-5 h-5' />
										}
										label='In Completed'
										active={
											active == "In Completed"
												? true
												: false
										}
									/>
								</div>
							</nav>
						</div>

						{/* Categories Section */}
						<div>
							<div className='flex items-center gap-2 justify-between'>
								<p className='px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-6'>
									Projects
								</p>
								<AddCategories />
							</div>
							<nav className='space-y-1'>
								{categories.map((category, idx) => (
									<div
										onClick={() => {
											dispatch(
												setFilterBy(category.title)
											);
											setActive(category.title);
										}}
									>
										<CategoryItems
											key={idx}
											emoji={category.emoji}
											text={category.title}
											color={category.color}
											active={
												active == category.title
													? true
													: false
											}
										/>
									</div>
								))}
								<div
									onClick={() => dispatch(setFilterBy("all"))}
								>
									<div className='text bg-zinc-200 px-3 py-2 rounded-lg hover:bg-indigo-700 duration-500 ease-out hover:text-white text-center font-semibold text-sm cursor-pointer'>
										Clear Filter
									</div>
								</div>
							</nav>
						</div>
					</div>

					{/* User Profile (Bottom Sidebar) */}
					<div className='p-4 border-t border-gray-100'>
						<div className='flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer'>
							<img
								src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
								alt='User'
								className='w-10 h-10 rounded-full border-2 border-white shadow-sm'
							/>
							<div className='flex-1 min-w-0'>
								<p className='text-sm font-semibold text-gray-900 truncate'>
									Huzaifa Mukhtar
								</p>
								<p className='text-xs text-gray-500 truncate'>
									Pro Plan
								</p>
							</div>
						</div>
					</div>
				</div>
			</aside>
		</>
	);
};

export default SideBar;
