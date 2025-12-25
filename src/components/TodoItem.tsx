import {
  ListItem,
  ListItemText,
  IconButton,
  Checkbox,
  Typography,
  Box,
  Paper,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import RefreshIcon from '@mui/icons-material/Refresh';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { Todo } from '../types/todo';
import useTimer from '../hooks/useTimer';
import { useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TodoItemProps {
  todo: Todo;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onUpdateTimer: (id: string, time: number, isRunning: boolean) => void;
  onTogglePin: (id: string) => void;
  onClick: (todo: Todo) => void;
}

export default function TodoItem({
  todo,
  onDelete,
  onToggle,
  onUpdateTimer,
  onTogglePin,
  onClick,
}: TodoItemProps) {
  const { time, isRunning, start, pause, reset, formatTime } = useTimer(
    todo.timer
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto',
  };

  // Sync internal timer state
  useEffect(() => {
     if (time !== todo.timer) {
        onUpdateTimer(todo.id, time, isRunning);
     }
  }, [time, isRunning, todo.id, onUpdateTimer, todo.timer]);

  const handleStart = (e: React.MouseEvent) => { e.stopPropagation(); start(); };
  const handlePause = (e: React.MouseEvent) => { e.stopPropagation(); pause(); };
  const handleReset = (e: React.MouseEvent) => { e.stopPropagation(); reset(); };

  return (
    <Paper 
      ref={setNodeRef}
      style={style}
      elevation={todo.isPinned ? 3 : 1} 
      sx={{ 
        mb: 1, 
        border: todo.isPinned ? '1px solid' : 'none', 
        borderColor: 'primary.main',
        bgcolor: todo.isPinned ? 'action.hover' : 'background.paper',
        cursor: 'default'
      }}
    >
      <ListItem
        secondaryAction={
          <Box display="flex" alignItems="center">
             <IconButton 
                edge="end" 
                aria-label="pin" 
                onClick={(e) => { e.stopPropagation(); onTogglePin(todo.id); }} 
                color={todo.isPinned ? "primary" : "default"}
                sx={{ mr: 1 }}
              >
                {todo.isPinned ? <PushPinIcon /> : <PushPinOutlinedIcon />}
              </IconButton>
              <IconButton 
                edge="end" 
                aria-label="delete" 
                onClick={(e) => { e.stopPropagation(); onDelete(todo.id); }} 
                color="error"
              >
                <DeleteIcon />
              </IconButton>
          </Box>
        }
        disablePadding
      >
        <Box 
          {...attributes} 
          {...listeners} 
          sx={{ display: 'flex', alignItems: 'center', pl: 1, cursor: 'grab', color: 'text.disabled', '&:active': { cursor: 'grabbing' } }}
        >
          <DragIndicatorIcon fontSize="small" />
        </Box>
        <Checkbox
          edge="start"
          checked={todo.completed}
          onChange={(e) => { e.stopPropagation(); onToggle(todo.id); }} 
          tabIndex={-1}
          disableRipple
          sx={{ ml: 0 }}
        />
        <ListItemText
          onClick={() => onClick(todo)}
          sx={{ cursor: 'pointer' }}
          primary={
            <Typography
              component="div"
              variant="body1"
              sx={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? 'text.secondary' : 'text.primary',
              }}
            >
              {todo.text}
            </Typography>
          }
          secondary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                {formatTime(time)}
              </Typography>
                {!isRunning ? (
                    <IconButton size="small" onClick={handleStart} color="primary">
                        <PlayArrowIcon fontSize="small" />
                    </IconButton>
                ) : (
                    <IconButton size="small" onClick={handlePause} color="warning">
                        <PauseIcon fontSize="small" />
                    </IconButton>
                )}
                <IconButton size="small" onClick={handleReset} sx={{opacity: 0.6}}>
                    <RefreshIcon fontSize="small" />
                </IconButton>
            </Box>
          }
          secondaryTypographyProps={{ component: 'div' }}
        />
      </ListItem>
    </Paper>
  );
}
