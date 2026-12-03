import { useState } from 'react';

const STARTING_TASKS = [
  { id: 1, text: 'Read the Playwright docs', done: false },
  { id: 2, text: 'Finish the React lab', done: false },
];

const FILTERS = ['All', 'Active', 'Done'];

export default function App() {
  const [tasks, setTasks] = useState(STARTING_TASKS);
  const [newTask, setNewTask] = useState('');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  function handleSubmit(event) {
    event.preventDefault();
    const text = newTask.trim();
    if (text === '') {
      setError('Task cannot be empty.');
      return;
    }
    setTasks([...tasks, { id: Date.now(), text, done: false }]);
    setNewTask('');
    setError('');
  }

  function toggleTask(id) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function deleteTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'Active') return !t.done;
    if (filter === 'Done') return t.done;
    return true;
  });

  const tasksLeft = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <h1>Class To-Do List</h1>

      <form onSubmit={handleSubmit} className="add-form">
        <label htmlFor="new-task">New task</label>
        <div className="add-row">
          <input
            id="new-task"
            type="text"
            value={newTask}
            onChange={(e) => {
              setNewTask(e.target.value);
              setError('');
            }}
            placeholder="What needs doing?"
          />
          <button type="submit">Add</button>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </form>

      <div className="filters" role="group" aria-label="Filter tasks">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <p className="empty">Nothing to do. Nice work.</p>
      ) : visibleTasks.length === 0 ? (
        <p className="empty">No tasks match this filter.</p>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />
                {task.text}
              </label>
              <button
                type="button"
                className="delete"
                aria-label={`Delete ${task.text}`}
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="count">
        {tasksLeft} {tasksLeft === 1 ? 'task' : 'tasks'} left
      </p>
    </main>
  );
}
