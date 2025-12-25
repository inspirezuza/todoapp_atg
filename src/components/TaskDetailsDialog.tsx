import {
    Dialog,
    DialogTitle,
    DialogContent, DialogActions,
    Button,
    Typography,
    Box
} from '@mui/material';
import { Todo } from '../types/todo';

interface TaskDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  todo: Todo | null;
}

export default function TaskDetailsDialog({
  open,
  onClose,
  todo,
}: TaskDetailsDialogProps) {
  if (!todo) return null;

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'Not available';
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Task Details</DialogTitle>
      <DialogContent>
        <Typography variant="h6" gutterBottom>
          {todo.text}
        </Typography>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Created At:
          </Typography>
          <Typography variant="body2" gutterBottom>
            {formatDate(todo.createdAt)}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
            Status:
          </Typography>
          <Typography variant="body2" color={todo.completed ? 'success.main' : 'text.primary'} gutterBottom>
            {todo.completed ? 'Completed' : 'In Progress'}
          </Typography>

          {todo.completed && (
            <>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
                Completed At:
              </Typography>
              <Typography variant="body2" gutterBottom>
                {formatDate(todo.completedAt)}
              </Typography>
            </>
          )}

          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
            Time Spent:
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {formatDuration(todo.timer)}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} autoFocus>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
