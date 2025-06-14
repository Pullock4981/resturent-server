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

        // find order collection
        const orderCollection = client.db("resturentManagement").collection("orders");

        // get opertion for find all foods
        app.get('/foods', async (req, res) => {
            const query = {};
            const cursor = resturantCollection.find(query);
            const foods = await cursor.toArray();
            res.send(foods);
        });

        // get operation for find a food by id
        app.get('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const food = await resturantCollection.findOne(query);
            res.send(food);
        });

        // get operation for find foods by logged in user email
        // app.get('/foods', async (req, res) => {
        //     const email = req.query.email;
        //     // const query = email ? { email: email } : {};
        //     const query = {
        //         foods: email
        //     };
        //     const cursor = resturantCollection.find(query);
        //     const foods = await cursor.toArray();
        //     res.send(foods);
        // });

        // ✅ Get all foods added by the logged-in user
        app.get('/foods', async (req, res) => {
            const email = req.query.email;

            const query = email ? { email: email } : {};

            try {
                const foods = await resturantCollection.find(query).toArray();
                res.send(foods);
            } catch (error) {
                console.error("Error fetching foods:", error);
                res.status(500).send({ message: "Internal server error" });
            }
        });

        // post option for add a food
        app.post('/foods', async (req, res) => {
            const food = req.body;
            const result = await resturantCollection.insertOne(food);
            res.send(result);
        });

        // put operation for update a food
        app.put('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const food = req.body;

            const filter = { _id: new ObjectId(id) };
            const options = { upsert: true };
            const updateDoc = {
                $set: {
                    foodName: food.foodName,
                    foodImage: food.foodImage,
                    category: food.category,
                    quantity: food.quantity,
                    price: food.price,
                    foodOrigin: food.foodOrigin,
                    description: food.description,
                    name: food.name,
                    email: food.email
                }
            };

            const result = await resturantCollection.updateOne(filter, updateDoc, options);
            res.send(result);
        });

        // Order a food (POST)
        app.post('/orders', async (req, res) => {
            const order = req.body;
            order.orderDate = new Date(); // auto add date
            try {
                const result = await orderCollection.insertOne(order);
                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Order creation failed" });
            }
        });

        app.post('/orders', async (req, res) => {
            try {
                const order = req.body;
                const result = await orderCollection.insertOne(order);
                res.send(result);
            } catch (err) {
                console.error(err);
                res.status(500).send({ message: 'Order failed' });
            }
        });


        // Get orders by logged-in user's email
        app.get('/orders', async (req, res) => {
            const buyerEmail = req.query.email;

            if (!buyerEmail) return res.status(400).send({ message: "Email is required" });

            try {
                const orders = await orderCollection
                    .find({ buyerEmail })
                    .sort({ orderDate: -1 }) // latest first
                    .toArray();
                res.send(orders);
            } catch (err) {
                res.status(500).send({ message: "Fetching orders failed" });
            }
        });

        // Delete an order by ID
        app.delete('/orders/:id', async (req, res) => {
            const id = req.params.id;

            try {
                const result = await orderCollection.deleteOne({ _id: new ObjectId(id) });
                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Failed to delete order" });
            }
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