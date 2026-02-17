import React, { useState, useEffect } from 'react';
import TodoList from './components/TodoList';
import TodoForm from './components/TodoForm';
import TodoEditModal from './components/TodoEditModal';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState(null); // null = all, true = completed, false = incomplete
  const [editingTodo, setEditingTodo] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const API_URL = 'http://localhost:8080/api/todos';

  // Fetch todos from API
  const fetchTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = API_URL;
      if (filter !== null) {
        url += `?completed=${filter}`;
      }
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load todos on mount and when filter changes
  useEffect(() => {
    fetchTodos();
  }, [filter]);

  // Create new todo
  const handleCreateTodo = async (title, description) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          completed: false,
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to create todo');
      }
      const newTodo = await response.json();
      setTodos([...todos, newTodo]);
    } catch (err) {
      setError(err.message);
    }
  };

  // Update todo
  const handleUpdateTodo = async (id, updatedTodo) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedTodo),
      });
      if (!response.ok) {
        throw new Error('Failed to update todo');
      }
      const updated = await response.json();
      setTodos(todos.map((todo) => (todo.id === id ? updated : todo)));
      setShowModal(false);
      setEditingTodo(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // Toggle complete status
  const handleToggleComplete = async (todo) => {
    await handleUpdateTodo(todo.id, {
      title: todo.title,
      description: todo.description,
      completed: !todo.completed,
    });
  };

  // Delete todo
  const handleDeleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  // Open edit modal
  const handleEditClick = (todo) => {
    setEditingTodo(todo);
    setShowModal(true);
  };

  // Close edit modal
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTodo(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Todo Application</h1>
      </header>
      
      <main className="app-main">
        <div className="filter-section">
          <label>Filter: </label>
          <select value={filter === null ? '' : filter} onChange={(e) => {
            const value = e.target.value;
            setFilter(value === '' ? null : value === 'true');
          }}>
            <option value="">All</option>
            <option value="false">Incomplete</option>
            <option value="true">Completed</option>
          </select>
        </div>

        <TodoForm onSubmit={handleCreateTodo} />

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <TodoList
            todos={todos}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTodo}
            onEdit={handleEditClick}
          />
        )}
      </main>

      {showModal && editingTodo && (
        <TodoEditModal
          todo={editingTodo}
          onSave={handleUpdateTodo}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default App;
