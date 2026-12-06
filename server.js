
const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");
const app = express();
app.use(express.json());
const filePath = path.join(__dirname, "users.json");

async function readUsers() {
    const data = await fs.readFile(filePath, "utf8");
    return JSON.parse(data);
}

async function writeUsers(users) {
    await fs.writeFile(filePath, JSON.stringify(users, null, 2));
}

//Q1 ==============================

app.post("/user", async (req, res) => {
    try {
        const { name, age, email } = req.body;

        const users = await readUsers();

        for (const id in users) {
            if (users[id].email === email) {
                return res.status(400).json({
                    message: "Email already exists"
                });
            }
        }

        const id = Date.now().toString();

        users[id] = {
            id,
            name,
            age,
            email
        };

        await writeUsers(users);

        res.status(201).json({
            message: "User added successfully",
            user: users[id]
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//Q2 ==============================

app.patch("/user/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const users = await readUsers();

        if (!users[id]) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const { name, age, email } = req.body;

        if (email !== undefined) {
            for (const userId in users) {
                if (
                    users[userId].email === email &&
                    userId !== id
                ) {
                    return res.status(400).json({
                        message: "Email already exists"
                    });
                }
            }
        }

        if (name !== undefined) {
            users[id].name = name;
        }

        if (age !== undefined) {
            users[id].age = age;
        }

        if (email !== undefined) {
            users[id].email = email;
        }

        await writeUsers(users);

        res.json({
            message: "User updated successfully",
            user: users[id]
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//Q3 ==============================

app.delete("/user/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const users = await readUsers();

        if (!users[id]) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        delete users[id];

        await writeUsers(users);

        res.json({
            message: "User deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//Q4 ==============================

app.get("/user/getByName", async (req, res) => {
    try {
        const { name } = req.query;

        const users = await readUsers();

        let foundUser = null;

        for (const id in users) {
            if (
                users[id].name.toLowerCase() ===
                String(name).toLowerCase()
            ) {
                foundUser = users[id];
                break;
            }
        }

        if (!foundUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(foundUser);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//Q5 ==============================

app.get("/user", async (req, res) => {
    try {
        const users = await readUsers();

        res.json(users);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Q6==============================

app.get("/user/filter", async (req, res) => {
    try {
        const minAge = Number(req.query.minAge);

        if (
            req.query.minAge === undefined ||
            !Number.isFinite(minAge)
        ) {
            return res.status(400).json({
                message: "Please provide a valid minAge"
            });
        }

        const users = await readUsers();

        const filteredUsers = {};

        for (const id in users) {
            if (Number(users[id].age) >= minAge) {
                filteredUsers[id] = users[id];
            }
        }

        res.json(filteredUsers);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

//َQ7 ==============================

app.get("/user/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const users = await readUsers();

        if (!users[id]) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(users[id]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


app.listen(3000, () => {
    console.log("Server running on port 3000");
});
