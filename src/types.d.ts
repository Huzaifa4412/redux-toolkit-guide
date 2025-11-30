export interface Task {
    id: string;
    title: string;
    category: Category;
    time: string;
    completed: boolean;
}

export interface Category {
    title: string;
    color: string;
    emoji: string;
}