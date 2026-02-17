package com.pyro.todo_backend.service;

import com.pyro.todo_backend.model.Todo;
import com.pyro.todo_backend.repository.TodoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    // Create Todo
    public Todo createTodo(Todo todo) {
        return todoRepository.save(todo);
    }

    // Get all Todos (optional filter by completed status)
    public List<Todo> getTodos(Boolean completed) {
        if (completed == null) {
            return todoRepository.findAll();
        }
        return todoRepository.findByCompleted(completed);
    }

    // Get Todo by ID
    public Optional<Todo> getTodoById(Long id) {
        return todoRepository.findById(id);
    }

    // Update Todo
    public Todo updateTodo(Long id, Todo updatedTodo) {
        Todo existing = todoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Todo not found with id: " + id));

        if (updatedTodo.getTitle() != null && !updatedTodo.getTitle().isBlank()) {
            existing.setTitle(updatedTodo.getTitle());
        }
        if (updatedTodo.getDescription() != null) {
            existing.setDescription(updatedTodo.getDescription());
        }
        existing.setCompleted(updatedTodo.isCompleted());

        return todoRepository.save(existing);
    }

    // Delete Todo
    public void deleteTodo(Long id) {
        if (!todoRepository.existsById(id)) {
            throw new RuntimeException("Todo not found with id: " + id);
        }
        todoRepository.deleteById(id);
    }
}