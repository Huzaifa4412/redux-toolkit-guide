import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export const selectTasks = (state: RootState) => state.tasks;
export const selectFilter = (state: RootState) => state.filterBy;

export const selectFilteredTasks = createSelector(
	[selectTasks, selectFilter],
	(tasks, filter) => {
		const today = new Date().toISOString().split("T")[0];
		const getDate = (d: string) => d.split("T")[0];

		let filtered = tasks;

		switch (filter) {
			case "completed":
				filtered = tasks.filter((t) => t.completed);
				break;

			case "uncompleted":
				filtered = tasks.filter((t) => !t.completed);
				break;

			case "today":
				filtered = tasks.filter((t) => getDate(t.time) === today);
				break;
			case "tomorrow": {
				const tomorrow = new Date(Date.now() + 86400000)
					.toISOString()
					.split("T")[0];

				filtered = tasks.filter((t) => getDate(t.time) === tomorrow);
				break;
			}

			case "all":
				filtered = tasks;
				break;

			default:
				filtered = tasks.filter((t) => t.category.title === filter);
				break;
		}

		// SORT APPLIED TO ALL
		return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
	}
);
