require('dotenv').config()
const express = require("express")
const pool = require("./config/pool")
const app = express()
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generatetoken = require("./utils/jwt")
const authenticate = require('./middleware/auth');
const cors = require('cors');
const nodemailer = require("nodemailer");
const upload = require("./middleware/multer")
const addProduct = require("./controller/add.product")

app.use(express.json())
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))


const otpStore = {}; 
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * GET used to get the user full profile
 * endpoints => /inventory/user_profile
 * In this we have to send the authentication bearer token
  */
app.get('/inventory/user_profile', authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, email FROM users WHERE id = ?',
            [req.user.id]
        );

        res.status(200).json(rows[0]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

/**
 * GET request to fetch the user
 * endpoints => /inventory/all_users
 */

app.get("/inventory/all_users", async (req,res) => {
    const [rows] = await pool.query(
        'SELECT * FROM users',
    )

    res.status(201).json({
        message : "Users Fetched successfully",
        rows: rows
    })
})

/**
 * POST to add user in database
 * enpoints => /inventory/add_users
 * Important paramaters => name, email, password are required by the user
 * Use for Signup process
 */
app.post("/inventory/signup", async (req,res) => {
    try {
        const {name, email, password_hash} = req.body
        //check if user exists
        const [existing] = await pool.query(
            'SELECT * FROM users WHERE email=?',
            [email]
        )
        if(existing.length>0){
            return res.status(400).json({
                message:"Email is already registered"
            })
        }
        const hashpassword = await bcrypt.hash(password_hash,10)

        const [result] = await pool.query(
            'INSERT INTO users (name,email,password_hash) VALUES (?,?,?)',
            [name,email,hashpassword]
        )
        res.status(201).json({
            message:"Signup Successfully",
            userID: result.insertId
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
})

/**
 * PATCH to update the detail of the user
 * endpoints => /inventory/update_user_detail/:id
 */
app.patch("/inventory/update_users/:id", async (req,res) => {
    try {
        const {name,email} = req.body
        const {id} = req.params;

        if(name){
            await pool.query(
            'UPDATE users SET name=? WHERE id =?',
            [name,id]
        )
        }
       if(email){
        await pool.query(
            'UPDATE users SET email = ? WHERE id=?',
            [email,id]
        )
        }
        
        res.status(201).json({
            message: "User updated successfully"
        })
    } catch (error) {
        res.status(500).json({
            error:error.message
        })
    }
})

/**
 * PATCH to update the password of the user
 * endpoints => /inventory/forgot_password
 */
app.post("/inventory/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const [users] = await pool.query(
      "SELECT id,email FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = users[0];

    const resetToken = jwt.sign(
      { id: user.id },
      process.env.JWT_TOKEN,
      { expiresIn: "5m" }
    );

    const resetLink =`${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      html: `
        <h2>Reset Password</h2>
        <p>Click the button below to reset your password.</p>

        <a href="${resetLink}"
           style="
            background:#007bff;
            color:white;
            padding:10px 20px;
            text-decoration:none;
            border-radius:5px;
           ">
          Reset Password
        </a>

        <p>This link expires in 5 minutes.</p>
      `,
    });

    res.status(200).json({
      message: "Password reset link sent successfully",
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * PATCH use to reset the password of the user
 * endpoints => /inventory/reser-password/:token
 */
app.patch("/inventory/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password_hash } = req.body;

    if (!password_hash) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_TOKEN
    );

    const hashedPassword = await bcrypt.hash(
      password_hash,
      10
    );

    const [result] = await pool.query(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [hashedPassword, decoded.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Password updated successfully",
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid or expired token",
    });
  }
});

/**
 * DELETE to remove user from the databse
 * endpoints => /inventory/remove_user/:id
 */
app.delete("/inventory/remove_user/:id", async (req,res)=>{
   try {
        const {id} = req.params
        const [ result] = await pool.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        )
        if(result.affectedRows===0){
            res.status(400).json({
                message: "User not found"
            })
        }
        res.status(201).json({
            message: "User remove from database successfully"
        })
   } catch (error) {
        res.status(400).json({
            error: error.message
        })
   }
})

/**
 * GET to login in our website
 * endpoints => /inventory/login
 */
app.post("/inventory/login", async (req,res) => {
    try {
        const {email,password_hash} = req.body
        const [result] = await pool.query(
            'SELECT * FROM users WHERE email=?',
            [email]
        )
        if(result.length===0){
            return res.status(400).json({
                message: "User not found"
            })
        }
        let user = result[0]
        const ismatch = await bcrypt.compare(
            password_hash,
            user.password_hash,
        )
        if(!ismatch){
            return res.status(400).json({
                message: "Incorrect Password"
            })
        }
        const token = generatetoken(user.id, user.email)
        await pool.query(
            'UPDATE users SET token = ? WHERE id = ?',
            [token, user.id]
        );

        res.status(200).json({
            message:"login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email:user.email
            }
        })
    } catch (error) {
        console.log(error.response?.data);
  console.log(error.response?.status);
        res.status(400).json({
            success: false,
            error: error.message
        })        
    }
})

/**
 * POST for logging out 
 * endpoints => /inventory/logout
 * Important paramters Authorization Bearer token in header of postman
 */
app.post('/inventory/logout', authenticate, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader.split(' ')[1];

        await pool.query(
            'INSERT INTO token_blacklist (token) VALUES (?)',
            [token]
        );

        await pool.query(
            'UPDATE users SET token = NULL WHERE id = ?',
            [req.user.id]
        );
        res.status(200).json({
            message: 'Logged out successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


/**
 * POST this method is used to send the otp on the user email
 * endpoints => /inventory/send-otp
 */
app.post("/inventory/send-otp", async (req, res) => {
    try {
        const { name, email, password_hash } = req.body;

        const [existing] = await pool.query(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);
        // Store temporarily (use Redis/database)
        otpStore[email] = {
            otp,
            name,
            password_hash,
            expires: '5m'
        };

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Email Verification OTP",
            text: `Your OTP is ${otp}`
        });

        res.status(200).json({
            message: "OTP sent successfully"
        });

    } catch (error) {
    console.error(error);

    res.status(500).json({
        error: error.message
    });
}
});

/**
 * POST this method is used to verify the otp which is send on the user email
 * endpoints => /inventory/verify-otp
 */
app.post("/inventory/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        const data = otpStore[email];

        if (!data) {
            return res.status(400).json({
                message: "OTP not found"
            });
        }

        if (Date.now() > data.expires) {
            delete otpStore[email];
            return res.status(400).json({
                message: "OTP expired"
            });
        }

        if (parseInt(otp) !== data.otp) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        const hashedPassword = await bcrypt.hash(
            data.password_hash,
            10
        );

        const [result] = await pool.query(
            "INSERT INTO users (name,email,password_hash) VALUES (?,?,?)",
            [data.name, email, hashedPassword]
        );

        delete otpStore[email];

        res.status(201).json({
            message: "Signup successful",
            userId: result.insertId
        });

    } catch (error) {
        console.error("VERIFY OTP ERROR:", error);

        res.status(500).json({
            error: error.message
        });
    }
});


/**
 * POST this method is used to add the product for the logged in user
 * endpoints => /inventory/add-product
 */
app.post("/inventory/add-products",authenticate,upload.single("image"),addProduct);

/**
 * GET this method is used to get all the products of the logged in users
 * endpoints => /inventory/get-product
 */
app.get("/inventory/get-products", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products WHERE user_id = ?",
      [req.user.id]
    );

    res.status(200).json({
      products: rows,
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

const path = require("path");

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

module.exports = app