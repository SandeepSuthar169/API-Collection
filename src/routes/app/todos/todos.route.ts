import express from "express";
import  { FWrateLimiter, FXlimiter }  from "@/limiter/fixedWindow";
import { SLlimiter, SLrateLimiter } from "@/limiter/SlidingWindow";
import {
    getAllTodos,
    getTodoById,
    createTodo,
    deleteTodo,
    toggleTodo,
    updateTodo
} from "@/controllers/app/todos/todo.controller";



const router = express.Router();

router
    .route("/")
    .get(SLlimiter, getAllTodos)            // e.g. http://localhost:PORT/api/v1/todos?page=1&limit=10
    .post(FXlimiter, createTodo);           // e.g. http://localhost:PORT/api/v1/todos/

router
    .route("/:id")
    .get(SLlimiter, getTodoById)           // e.g.  http://localhost:PORT/api/v1/todos/e50499a748-49d8-8160-a0b91d7ac3a8
    .delete(FXlimiter, deleteTodo)         // e.g.  http://localhost:PORT/api/v1/todos/bbafc0-4c4f-487a-97b0-0fb6168dd31e
    .patch(FXlimiter ,updateTodo)          // e.g.  http://localhost:PORT/api/v1/todos/7d7005-7c73-4829-b498-1c1a49a7498a

router
    .route("/toggle/status/:id")
    .patch(FXlimiter, toggleTodo)          // e.g.  http://localhost:PORT/api/v1/todos/toggle/status/cd184d-c03b-4033-b0c5-e4fad5f3e9c0



export default router;