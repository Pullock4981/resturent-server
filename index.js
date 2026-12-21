require('dotenv').config();
const express = require('express')
const cors = require('cors');
const app = express()

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const admin = require("firebase-admin");
const serviceAccount = require("./resturant-management-app-service-key-from-fbase.json");


admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const port = process.env.PORT || 3000;

// middlewere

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

// function for varify firebase token
const verifyJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    console.log(authHeader);
    if (!authHeader && !authHeader.startsWith("Bearer ")) {
        return res.status(401).send({ message: "Unauthorized access" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = await admin.auth().verifyIdToken(token);
        console.log("decoded token:", decoded);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).send({ message: "Forbidden access" });
    }
};

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();

        // find resturant collection
        const resturantCollection = client.db("resturentManagement").collection("foods");

        // find order collection
        const orderCollection = client.db("resturentManagement").collection("orders");

        // find users collection
        const collection = client.db("resturentManagement").collection("users");

        // get opertion for find all foods
        // app.get('/foods', async (req, res) => {
        //     const query = {};
        //     const cursor = resturantCollection.find(query);
        //     const foods = await cursor.toArray();
        //     res.send(foods);
        // });

        app.get('/foods', async (req, res) => {
            const query = {};
            const cursor = resturantCollection.find(query);
            const foods = await cursor.toArray();

            // 🧠 Bubble Sort: Highest purchasedCount → Lowest
            for (let i = 0; i < foods.length - 1; i++) {
                for (let j = 0; j < foods.length - i - 1; j++) {
                    const current = foods[j].purchasedCount || 0;
                    const next = foods[j + 1].purchasedCount || 0;

                    if (current > next) {
                        // Swap
                        [foods[j], foods[j + 1]] = [foods[j + 1], foods[j]];
                    }
                }
            }

            res.send(foods);
        });

        // get operation for find a food by id to see details
        app.get('/foods/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const food = await resturantCollection.findOne(query);
            res.send(food);
        });


        // Get foods added by the logged-in user via query param
        app.get('/foodsEmail', verifyJWT, async (req, res) => {
            const email = req.query.email;

            if (!email) {
                return res.status(400).send({ message: "User email is required" });
            }

            // email access chacking
            if (req.user.email !== email) {
                return res.status(403).send({ message: "Forbidden access" });
            }

            try {
                const query = { email }; // match foods where email matches user
                const foods = await resturantCollection.find(query).toArray();
                res.send(foods);
            } catch (error) {
                console.error("Error fetching foods by email:", error);
                res.status(500).send({ message: "Failed to fetch foods" });
            }
        });



        // ✅ Add new food by logged-in user
        app.post('/foods', verifyJWT, async (req, res) => {
            const food = req.body;
            food.price = parseInt(food.price);

            if (!food.email) {
                return res.status(400).send({ message: "Email is required to add food" });
            }

            try {
                const result = await resturantCollection.insertOne(food);
                res.send(result);
            } catch (err) {
                console.error("Failed to add food:", err);
                res.status(500).send({ message: "Adding food failed" });
            }
        });

        // post for store user data
        app.post('/users', async (req, res) => {
            try {
                const { email } = req.body;

                if (!email) {
                    return res.status(400).json({ message: 'Email is required' });
                }

                const result = await collection.insertOne({ email });

                res.status(201).json({
                    message: 'User inserted successfully',
                    userId: result.insertedId,
                });
            } catch (error) {
                console.error('Insert error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        });

        // put operation for store purchase food data

        app.put('/purchaseFood', async (req, res) => {
            const { name, email, quantity } = req.body;
            console.log("1")

            if (!name) {
                return res.status(400).json({ message: 'Product name is required' });
            }
            console.log("2")

            try {
                const product = await resturantCollection.findOne({ foodName: name });
                console.log("3")

                if (!product) {
                    return res.status(404).json({ message: 'Product not found' });
                }
                console.log("4")

                if (product.availabilityCount <= 0) {
                    return res.status(400).json({ message: 'Product is out of stock' });
                }
                console.log("5")

                const result = await resturantCollection.updateOne(
                    { foodName: name },
                    {
                        $inc: {
                            purchaseCount: quantity,
                            availabilityCount: -1
                        },
                    }
                );

                console.log("6")
                const food = await resturantCollection.findOne({ foodName: name });
                console.log("7")

                if (!food) {
                    return res.status(404).json({ message: 'Food not found' });
                }
                console.log("8")


                const { _id, ...restFood } = food;
                await orderCollection.insertOne({ ...restFood, email });
                console.log("9")

                res.status(200).json({ message: 'Product updated successfully', result });
            } catch (error) {
                console.error('Update error:', error);
                res.status(500).json({ message: 'Server error' });
            }
        });

        // get operation for find logged in user ordered foods
        app.get('/orderedFoods', verifyJWT, async (req, res) => {
            const email = req.query.email;

            if (!email) {
                return res.status(400).json({ message: 'Email is required' });
            }

            try {
                const orderedFoods = await orderCollection.find({ email }).toArray();
                res.status(200).json(orderedFoods);
            } catch (error) {
                console.error('Error fetching ordered foods:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        });

        // put operation for update a food
        app.put('/foods/:id', verifyJWT, async (req, res) => {
            const id = req.params.id;
            const food = req.body;
            food.price = parseInt(food.price);

            const filter = { _id: new ObjectId(id) };
            const options = { upsert: true }; // ⚠️ optional, see note below
            const updateDoc = {
                $set: {
                    foodName: food.foodName,
                    foodImage: food.foodImage,
                    category: food.category,
                    quantity: food.quantity,
                    price: food.price,
                    foodOrigin: food.origin,
                    description: food.description,
                    name: food.name,
                    email: food.email
                }
            };

            const result = await resturantCollection.updateOne(filter, updateDoc, options);
            res.send(result);
        });


        // Order a food (POST)
        // app.post('/orders', async (req, res) => {
        //     const order = req.body;
        //     order.orderDate = new Date(); // auto add date
        //     try {
        //         const result = await orderCollection.insertOne(order);
        //         res.send(result);
        //     } catch (err) {
        //         res.status(500).send({ message: "Order creation failed" });
        //     }
        // });

        // Order a food (POST)
        // app.post('/orders', async (req, res) => {
        //     const order = req.body;
        //     order.orderDate = new Date();

        //     if (!order || !order.foodId || !order.buyerEmail) {
        //         return res.status(400).send({ message: "Missing required order info" });
        //     }

        //     try {
        //         const foodId = new ObjectId(order.foodId);
        //         const food = await resturantCollection.findOne({ _id: foodId });

        //         if (!food) {
        //             return res.status(404).send({ message: "Food item not found" });
        //         }

        //         // Rule 1: Cannot buy own food
        //         if (food.email === order.buyerEmail) {
        //             return res.status(403).send({ message: "You cannot purchase your own added food" });
        //         }

        //         // Rule 2: Must have enough quantity
        //         if (food.quantity < order.quantity) {
        //             return res.status(400).send({ message: `Only ${food.quantity} items available` });
        //         }

        //         // 1. Create the order
        //         const insertResult = await orderCollection.insertOne(order);

        //         // 2. Update the food quantity
        //         await resturantCollection.updateOne(
        //             { _id: foodId },
        //             { $inc: { quantity: -order.quantity } }
        //         );

        //         res.send(insertResult);
        //     } catch (err) {
        //         console.error("Order error:", err);
        //         res.status(500).send({ message: "Order creation failed" });
        //     }
        // });

        // ✅ POST: Place an order
        app.post('/orders', async (req, res) => {
            const order = req.body;

            // ✅ Auto-add order date
            order.orderDate = new Date();

            // ✅ Validate required fields
            if (!order || !order.foodId || !order.buyerEmail || !order.quantity) {
                return res.status(400).send({ message: "Missing required order info" });
            }

            // ✅ Ensure quantity is a number
            order.quantity = parseInt(order.quantity);
            if (isNaN(order.quantity) || order.quantity <= 0) {
                return res.status(400).send({ message: "Invalid quantity" });
            }

            try {
                const foodId = new ObjectId(order.foodId);
                const food = await resturantCollection.findOne({ _id: foodId });

                // ❌ Food not found
                if (!food) {
                    return res.status(404).send({ message: "Food item not found" });
                }

                // ❌ User trying to buy their own food
                if (food.email === order.buyerEmail) {
                    return res.status(403).send({ message: "You cannot purchase your own added food" });
                }

                // ❌ Not enough quantity available (or 0)
                if (food.quantity <= order.quantity) {
                    return res.status(400).send({ message: `Only ${food.quantity} item(s) available` });
                }

                // ✅ Step 1: Create order
                const insertResult = await orderCollection.insertOne(order);

                // ✅ Step 2: Decrease food quantity
                await resturantCollection.updateOne(
                    { _id: foodId },
                    { $inc: { quantity: -order.quantity } }
                );

                // ✅ Respond success
                res.send(insertResult);

            } catch (err) {
                console.error("Order error:", err);
                res.status(500).send({ message: "Order creation failed" });
            }
        });



        // Get orders by logged-in user's email
        app.get('/orders', verifyJWT, async (req, res) => {
            const buyerEmail = req.query.email;

            if (!buyerEmail) return res.status(400).send({ message: "Email is required" });

            try {
                const orders = await orderCollection
                    .find({ buyerEmail })
                    .sort({ orderDate: -1 })
                    .toArray();
                res.send(orders);
            } catch (err) {
                res.status(500).send({ message: "Fetching orders failed" });
            }
        });

        // ✅ Get number of orders for a specific foodId
        app.get('/orders/count/:foodId', async (req, res) => {
            const foodId = req.params.foodId;
            if (!foodId) return res.status(400).send({ message: "foodId is required" });

            try {
                const count = await orderCollection.countDocuments({ _id: foodId });
                res.send({ count });
            } catch (err) {
                console.error("Order count error:", err);
                res.status(500).send({ message: "Failed to get order count" });
            }
        });


        // Delete an order by ID
        app.delete('/orders/:id', async (req, res) => {
            const id = req.params.id;

            try {
                const result = await orderCollection.deleteOne({ foodId: id });
                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Failed to delete order" });
            }
        });


        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    }
    finally {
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

module.exports = app;