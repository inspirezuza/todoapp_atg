import { useState } from 'react';
import { Paper, TextField, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export default function AddTodo({ onAdd }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim());
      setText('');
    }
  };

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      sx={{ p: 2, display: 'flex', gap: 2, mb: 4 }}
      elevation={3}
    >
      <TextField
        fullWidth
        variant="outlined"
        placeholder="What needs to be done?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        size="small"
      />
      <Button
        type="submit"
        variant="contained"
        startIcon={<AddIcon />}
        disabled={!text.trim()}
      >
        Add
      </Button>
    </Paper>
  );
}
