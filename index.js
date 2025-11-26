const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 4000;

const uri = process.env.URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Next games!");
});

async function run() {
  try {
    // await client.connect();

    const db = client.db("nextGamesDB");
    const gamesCollection = db.collection("gamesCollection");

    app.post("/addGames", async (req, res) => {
      const newGames = req.body;
      console.log(newGames);
      const result = await gamesCollection.insertOne(newGames);
      res.send(result);
    });

    app.get("/games", async (req, res) => {
      const { email } = req.query;
      const query = {};
        if(email){
            query.user_email = email;
        }
        
      const cursor = gamesCollection.find(query);
      const result = await cursor.toArray()
      res.send(result)
    });
    app.get("/latestGames", async (req, res) => {

      const cursor = gamesCollection.find().limit(8).sort({created_at: -1});
      const result = await cursor.toArray()
      res.send(result)
    });

    app.get("/games/:id", async(req, res)=>{
        const id = req.params.id
        const query = {_id: new ObjectId(id)}
        const result = await gamesCollection.findOne(query)
        res.send(result)
    })

    app.delete('/deleteGame/:id', async(req, res)=>{
        const id = req.params.id;
        const filter = {_id: new ObjectId(id)}
        const result = await gamesCollection.deleteOne(filter)
        res.send(result)
    })

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error

  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Next Games server listening on port ${port}`);
});
