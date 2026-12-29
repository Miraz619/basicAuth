import express from "express";
import "dotenv/config";
const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "oksf",
  });
});

app.listen(PORT, () => {
  console.log(`Server  sf running on port ${PORT}`);
});