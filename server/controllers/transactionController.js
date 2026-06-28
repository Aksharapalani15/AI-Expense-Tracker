const db = require("../config/db");

const addTransaction = (req, res) => {

    const {
        user_id,
        type,
        category,
        amount,
        date,
        notes
    } = req.body;

    const sql = `
    INSERT INTO transactions
    (user_id,type,category,amount,date,notes)
    VALUES(?,?,?,?,?,?)
    `;

    db.query(
        sql,
        [user_id, type, category, amount, date, notes],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.status(201).json({
                message: "Transaction Added Successfully"
            });

        }
    );

};
const getTransactions = (req, res) => {

    const user_id = req.params.user_id;

    db.query(
        "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC",
        [user_id],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json(result);

        }
    );

};

module.exports = {
    addTransaction,
    getTransactions
};