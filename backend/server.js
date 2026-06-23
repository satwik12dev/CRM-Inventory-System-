const app = require("./src/app")
const conn = require("./src/db/db")
conn()
app.listen(3000, (req,res) => {
    console.log("Server running on port 3000")
})