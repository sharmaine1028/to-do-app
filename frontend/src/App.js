import "./instrumentation";
import { useEffect, useState } from "react";

function App() {
    const [todos, setTodos] = useState([]);
    const [title, setTitle] = useState("");

    const fetchTodos = async () => {
        try {
            const res = await fetch("/api/todos");
            const data = await res.json();
            setTodos(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    const addTodo = async () => {
        try {
            await fetch("/api/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
            });

            setTitle("");
            await fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    const toggle = async (id) => {
        try {
            await fetch(`/api/todos/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
            });

            await fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    const remove = async (id) => {
        try {
            await fetch(`/api/todos/${id}`, {
                method: "DELETE",
            });

            await fetchTodos();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <h1 style={styles.title}>📝 To-Do App</h1>

                <div style={styles.inputRow}>
                    <input
                        style={styles.input}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Add a new task..."
                    />
                    <button style={styles.addButton} onClick={addTodo}>
                        Add
                    </button>
                </div>

                <div>
                    {todos.map((todo) => (
                        <div key={todo.id} style={styles.todoItem}>
                            <div
                                onClick={() => toggle(todo.id)}
                                style={{
                                    ...styles.checkbox,
                                    backgroundColor: todo.completed ? "#4CAF50" : "transparent",
                                    borderColor: todo.completed ? "#4CAF50" : "#bbb",
                                    color: "white",
                                }}
                            >
                                {todo.completed && "✓"}
                            </div>

                            <span
                                style={{
                                    ...styles.todoText,
                                    textDecoration: todo.completed ? "line-through" : "none",
                                    opacity: todo.completed ? 0.5 : 1,
                                }}
                            >
                                {todo.title}
                            </span>

                            <button
                                style={styles.deleteButton}
                                onClick={() => remove(todo.id)}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        paddingTop: "40px",
        fontFamily: "Arial, sans-serif",
    },
    container: {
        width: "400px",
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    },
    checkbox: {
        width: "22px",
        height: "22px",
        borderRadius: "50%",
        border: "2px solid #bbb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginRight: "12px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "bold",
        userSelect: "none",
        transition: "all 0.2s ease",
    },
    title: {
        textAlign: "center",
        marginBottom: "20px",
    },
    inputRow: {
        display: "flex",
        gap: "10px",
        marginBottom: "20px",
    },
    input: {
        flex: 1,
        padding: "10px",
        borderRadius: "8px",
        border: "1px solid #ddd",
    },
    addButton: {
        padding: "10px 15px",
        border: "none",
        borderRadius: "8px",
        background: "#4CAF50",
        color: "white",
        cursor: "pointer",
    },
    todoItem: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px",
        borderBottom: "1px solid #eee",
    },
    todoText: {
        cursor: "pointer",
    },
    deleteButton: {
        background: "transparent",
        border: "none",
        color: "red",
        fontSize: "16px",
        cursor: "pointer",
    },
};

export default App;
