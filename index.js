const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");


const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { createRemoteJWKSet, jwtVerify } = require("jose-cjs");
const app = express();
app.use(cors());
app.use(express.json());
dotenv.config();

// port
const port = process.env.PORT;

// MongoDB Connection String
const uri = process.env.MONGODB_URI;

// Create a MongoClient
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const JWKS = createRemoteJWKSet(
  new URL(`${process.env.CLIENT_URL}/api/auth/jwks`)
);

// ─── Middleware 1: Token Verify ────────────────────────────────────────────

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token" });
  }
  const token = authHeader.split(" ")[1];

  try {
    const { payload } = await jwtVerify(token, JWKS);
    
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

// ─── Middleware 2: Admin Verify 
const verifyAdmin = async (req, res, next) => {
  try {
    const userId = req.user?.sub; // JWT payload sub = user id
    if (!userId) {
      return res.status(403).json({ message: "Forbidden: No user ID" });
    }

    const db = client.db("wanderlust-database");
    const userCollection = db.collection("user"); // better-auth "user" collection

    // MongoDB- in find role
    const user = await userCollection.findOne({ id: userId });

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Admins only" });
    }

    next(); // role === "admin" 
  } catch (error) {
    console.error("Admin check error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
// Connect to MongoDB
const run = async () => {
  try {
    // Send a ping to confirm a successful connection
    // await client.connect();

    const admin = client.db("wanderlust-database");
    const adminCollection = admin.collection("admin");
    const bookingCollection = admin.collection("booking");

    //  BOOKING API
    app.post("/bookings", verifyToken, async (req, res) => {
      const data = req.body;
      console.log(data, "data");
      const result = await bookingCollection.insertOne(data);
      console.log(result, "result");
      res.send(result);
    });
    //  MY BOOKINGS API
    app.get("/bookings/:userId", verifyToken, async (req, res) => {
      const { userId } = req.params;
      const query = { userId: userId };
      const result = await bookingCollection.find(query).toArray();
      res.send(result);
    });

    // Delete booking
    app.delete("/bookings/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const result = await bookingCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });
    //  DESTINATION API
    app.get("/destinations", async (req, res) => {
      const result = await adminCollection.find().toArray();

      res.send(result);
    });
    // Details API
    app.get("/destinations/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await adminCollection.findOne(query);
      res.send(result);
    });
    // Update API — শুধু admin পারবে destination update করতে
    app.patch("/destinations/:id", verifyToken, verifyAdmin, async (req, res) => {
      const { id } = req.params;
      const updateData = req.body;
      console.log(updateData, "updateData");
      const result = await adminCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData },
      );
      res.send(result);
    });
    // Delete API — শুধু admin পারবে destination delete করতে
    app.delete("/destinations/:id", verifyToken, verifyAdmin, async (req, res) => {
      const id = req.params.id;
      const result = await adminCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    //  ADMIN CRUD — নতুন destination add — শুধু admin পারবে
    // verifyToken → Token valid? → verifyAdmin → role === "admin"? → তারপর add করতে দেবে
    app.post("/destinations", verifyToken, verifyAdmin, async (req, res) => {
      const data = req.body;
      console.log(data, "data");
      const result = await adminCollection.insertOne(data);
      console.log(result, "result");
      res.send(result);
    });

    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close();
  }
};
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("This is Wanderlust Travel App Server");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
