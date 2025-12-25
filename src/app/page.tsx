'use client';

import { useState, useEffect, useMemo } from 'react';
import { Container, Typography, Box, List, IconButton, FormControlLabel, Switch } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import AddTodo from '@/components/AddTodo';
import TodoItem from '@/components/TodoItem';
import TaskDetailsDialog from '@/components/TaskDetailsDialog';
import { Todo } from '@/types/todo';
import { useThemeContext } from '@/context/ThemeContextProvider';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { mode, toggleTheme } = useThemeContext();
  
  const [showCompleted, setShowCompleted] = useState(true);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const saved = localStorage.getItem('todos');
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse todos', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('todos', JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      timer: 0,
      isTimerRunning: false,
      isPinned: false,
      createdAt: Date.now(),
    };
    setTodos([newTodo, ...todos]);
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id 
          ? { 
              ...todo, 
              completed: !todo.completed,
              completedAt: !todo.completed ? Date.now() : undefined 
            } 
          : todo
      )
    );
  };
  
  const togglePin = (id: string) => {
     setTodos(prev => prev.map(t => 
         t.id === id ? { ...t, isPinned: !t.isPinned } : t
     ));
  };

  const updateTimer = (id: string, time: number, isRunning: boolean) => {
     setTodos(prev => prev.map(t => 
         t.id === id ? { ...t, timer: time, isTimerRunning: isRunning } : t
     ));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setTodos((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const visibleTodos = useMemo(() => {
      let filtered = showCompleted ? todos : todos.filter(t => !t.completed);
      return [...filtered].sort((a, b) => {
          // Pinned items always on top
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          // Then respect index order (DnD)
          // Since arrayMove mutates the 'todos' array order, we just return them as is,
          // assuming 'todos' itself holds the canonical order.
          return 0; 
      });
  }, [todos, showCompleted]);

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <FormControlLabel
            control={<Switch checked={showCompleted} onChange={(e) => setShowCompleted(e.target.checked)} />}
            label="Show Completed"
          />
         <IconButton onClick={toggleTheme} color="inherit">
            {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
         </IconButton>
      </Box>

      <Typography variant="h1" align="center" gutterBottom sx={{ mb: 4, background: 'linear-gradient(45deg, #6366f1 30%, #8b5cf6 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Task Master
      </Typography>
      
      <AddTodo onAdd={addTodo} />
      
      <Box>
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={visibleTodos.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <List>
              {visibleTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onDelete={deleteTodo}
                  onToggle={toggleTodo}
                  onUpdateTimer={updateTimer}
                  onTogglePin={togglePin}
                  onClick={setSelectedTodo}
                />
              ))}
            </List>
          </SortableContext>
        </DndContext>

        {todos.length === 0 && (
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mt: 4 }}>
                No tasks yet. Add one above!
            </Typography>
        )}
      </Box>

      <TaskDetailsDialog 
        open={!!selectedTodo}
        todo={selectedTodo}
        onClose={() => setSelectedTodo(null)}
      />
    </Container>
  );
}
