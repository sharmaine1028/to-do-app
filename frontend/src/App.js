import "./instrumentation";
import { useEffect, useState } from "react";
import { trace, SpanKind, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("frontend.web.prod");

function App() {
    const [todos, setTodos] = useState([]);
    const [title, setTitle] = useState("");

    const fetchTodos = async (parentSpan) => {
        // Use parentSpan or create a new context from it
        const ctx = parentSpan ? trace.setSpan(trace.getActiveSpan(), parentSpan) : undefined;
        return tracer.startActiveSpan("GET /fetchTodos", { kind: SpanKind.SERVER }, ctx,
            async (span) => {
                try {
                    span.setAttribute("http.target", "/fetchTodos");
                    span.setAttribute("http.method", "GET");
                    span.setAttribute("http.route", "/api/todos");

                    const res = await fetch("/api/todos");
                    const data = await res.json();

                    span.setAttribute("http.status_code", res.status);
                    span.setAttribute("todo.count", data?.length ?? 0);

                    setTodos(data);
                    span.setStatus({ code: SpanStatusCode.OK })
                } catch (err) {
                    span.recordException(err);
                    span.setStatus({ code: SpanStatusCode.ERROR }); // ERROR
                } finally {
                    span.end();
                }
            });
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    const addTodo = async () => {
        return tracer.startActiveSpan("POST /createTodo", { kind: SpanKind.SERVER }, async (span) => {

            try {
                span.setAttribute("http.target", "/createTodo");
                span.setAttribute("http.method", "POST");
                span.setAttribute("http.route", "/api/todos");
                span.setAttribute("action", "create_todo");
                span.setAttribute("todo.length", title.length);
                span.setAttribute("todo.item", title);

                const res = await fetch("/api/todos", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title }),
                });

                span.setAttribute("http.status_code", res.status);

                setTitle("");

                await fetchTodos();
                span.setStatus({ code: SpanStatusCode.OK })
            } catch (err) {
                span.recordException(err);
                span.setStatus({ code: SpanStatusCode.ERROR });
            } finally {
                span.end();
            }
        })
    }

    // Toggle todo
    const toggle = async (id) => {
        return tracer.startActiveSpan("PUT /toggleTodo", { kind: SpanKind.SERVER }, async (span) => {
            try {

                span.setAttribute("http.target", "/toggleTodo");
                span.setAttribute("http.method", "PUT");
                span.setAttribute("http.route", "/api/todos");
                span.setAttribute("todo.id", id);
                span.setAttribute("action", "toggle");

                const res = await fetch(`/api/todos/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                });

                span.setAttribute("http.status_code", res.status);

                await fetchTodos();
                span.setStatus({ code: SpanStatusCode.OK })
            } catch (err) {
                span.recordException(err);
                span.setStatus({ code: SpanStatusCode.ERROR });
            } finally {
                span.end();
            }
        })
    }


    // Remove todo
    const remove = async (id) => {
        return tracer.startActiveSpan("GET /removeTodo", { kind: SpanKind.SERVER }, async (span) => {

            try {
                span.setAttribute("http.target", "/removeTodo");
                span.setAttribute("http.method", "GET");
                span.setAttribute("http.route", "/api/todos");
                span.setAttribute("todo.id", id);

                const res = await fetch(`/api/todos/${id}`, {
                    method: "DELETE",
                });

                span.setAttribute("http.status_code", res.status);

                await fetchTodos();
                span.setStatus({ code: SpanStatusCode.OK })
            } catch (err) {
                span.recordException(err);
                span.setStatus({ code: SpanStatusCode.ERROR });
            } finally {
                span.end();
            }
        });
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
                            {/* Toggle circle */}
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

                            {/* Text */}
                            <span
                                style={{
                                    ...styles.todoText,
                                    textDecoration: todo.completed ? "line-through" : "none",
                                    opacity: todo.completed ? 0.5 : 1,
                                }}
                            >
                                {todo.title}
                            </span>

                            {/* Delete */}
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

