import app from './app.js';

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`BraFom server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
