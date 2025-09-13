import { app } from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

const port = env.PORT;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`API server ready on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  });
