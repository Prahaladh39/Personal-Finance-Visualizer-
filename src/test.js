const http = require("http");
const fs = require("fs").promises; // Use the Promise version of fs
const { MongoClient } = require("mongodb");

// Configuration
const MONGO_URI = "mongodb://127.0.0.1:27017";
const DB_NAME = "eventloop_demo";
const PORT = 3000;

// Global DB Client
const client = new MongoClient(MONGO_URI);
let db = null;

// --- FUNCTION 1: Connect to Database ---
async function connectToDatabase() {
  try {
    await client.connect();
    db = client.db(DB_NAME);
    console.log("✅ MongoDB Connected successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
    console.log("this is another test")// Stop app if DB fails
  }
}

// --- FUNCTION 2: Read File (Business Logic) ---
async function readSampleFile() {
  try {
    const data = await fs.readFile("sample.txt", "utf8");
    return data;
  } catch (error) {
    throw new Error("Failed to read file"); // Re-throw to be caught in main handler
  }
}

// --- FUNCTION 3: Log to Database (Business Logic) ---
async function logRequestToDB(message) {
  if (!db) throw new Error("Database not ready");
  
  const logEntry = {
    message: message,
    timestamp: new Date()
  };
  
  await db.collection("logs").insertOne(logEntry);
}

// --- FUNCTION 4: Request Handler (Controller) ---
async function handleTask2(req, res) {
  try {
    // Step 1: Read the file
    const fileData = await readSampleFile();

    // Step 2: Log to DB
    await logRequestToDB("File read completed");

    // Step 3: Send Response
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain");
    res.end(`Task 2 Completed.\nFile Content: ${fileData}`);

  } catch (error) {
    console.error("Error in Task 2:", error.message);
    
    // Handle specific errors differently if needed
    res.statusCode = 500;
    res.end(error.message || "Internal Server Error");
  }
}

// --- MAIN SERVER FUNCTION ---
function startServer() {
  const server = http.createServer((req, res) => {
    
    // Router Logic
    if (req.method === "GET" && req.url === "/task2") {
      handleTask2(req, res);
    } else {
      res.statusCode = 404;
      res.end("Not Found");
    }
    console.log("this is another test name")

  });

  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

// --- INITIALIZATION ---
// Connect to DB first, then start server
connectToDatabase().then(() => {
  startServer();
});
