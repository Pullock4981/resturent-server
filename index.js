const express = require('express')
const cors = require('cors');
const app = express()
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// database connection


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.8gi6a.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        // find resturant collection
        const resturantCollection = client.db("resturentManagement").collection("foods");

        // get opertion for find all foods
        app.get('/foods', async (req, res) => {
            const query = {};
            const cursor = resturantCollection.find(query);
            const foods = await cursor.toArray();
            res.send(foods);
        });

        // post option for add a food
        app.post('/foods', async (req, res) => {
            const food = req.body;
            const result = await resturantCollection.insertOne(food);
            res.send(result);
        });

        // get operation for find a food by id
        app.get('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const food = await resturantCollection.findOne(query);
            res.send(food);
        });

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Food is cooking!')
})

app.listen(port, () => {
    console.log(`Resturant is opening on port ${port}`)
})