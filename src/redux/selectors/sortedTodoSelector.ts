import { createSelector } from "@reduxjs/toolkit";
import { selectTasks, selectFilter } from "./todoSelector";

export const selectSortedTasks = createSelector(
    [selectTasks, selectFilter],
    (tasks, filterBy) => {
        switch (filterBy) {
            case "all":
                return tasks;
            case "title":
                return tasks.sort((a,b) => a.title.localeCompare(b.title));
            case "category":
                return tasks.sort((a,b) => a.category.title.localeCompare(b.category.title));
            case "date":
                return tasks.sort((a,b) => new Date(a.time).getTime() - new Date(b.time).getTime());
            default:
                return tasks;
        }
    }
)