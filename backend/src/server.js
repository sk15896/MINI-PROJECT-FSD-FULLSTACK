import app, { connectDB } from './app.js';

// Port 5000 is commonly reserved by macOS Control Center/AirPlay.
const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
