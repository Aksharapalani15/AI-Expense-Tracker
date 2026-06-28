const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
    console.log("Register API called");
    console.log(req.body);

    const { fullName, email, password } = req.body;

    try {

        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email],
            async (err, result) => {

                if (err) {
                    return res.status(500).json({
                        message: err.message
                    });
                }

                if (result.length > 0) {
                    return res.status(400).json({
                        message: "Email already exists"
                    });
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    "INSERT INTO users(full_name,email,password) VALUES(?,?,?)",
                    [fullName, email, hashedPassword],
                    (err) => {

                        if (err) {
                            return res.status(500).json({
                                message: err.message
                            });
                        }

                        res.status(201).json({
                            message: "User Registered Successfully"
                        });

                    }
                );

            }
        );

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
const loginUser = (req, res) => {

    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (result.length === 0) {
                return res.status(400).json({
                    message: "User not found"
                });
            }

            const user = result[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({
                    message: "Invalid Password"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                "expensetrackersecret",
                {
                    expiresIn: "1d"
                }
            );

            res.json({
                message: "Login Successful",
                token,
                user: {
                    id: user.id,
                    fullName: user.full_name,
                    email: user.email
                }
            });

        }
    );

};
const updateProfile = (req, res) => {

    const {

        id,

        fullName,

        phone,

        currency,

        budgetLimit

    } = req.body;

    db.query(

        `UPDATE users
        SET
            full_name = ?,
            phone = ?,
            currency = ?,
            budget_limit = ?
        WHERE id = ?`,

        [

            fullName,

            phone,

            currency,

            budgetLimit,

            id

        ],

        (err) => {

            if (err) {

                return res.status(500).json({
                    message: err.message
                });

            }

            res.json({
                message: "Profile Updated Successfully"
            });

        }

    );

};

module.exports = {
    registerUser,
    loginUser,
    updateProfile
};